// Local data layer for Vibe. No server and no account: every entity
// (posts, boards, messages, games, ...) is stored in this browser's
// localStorage on this device, and Casey is always signed in as herself.
//
// The interface mirrors what the pages already call —
// entities.<Name>.list / filter / create / update / delete, auth.me /
// updateMe, and integrations.Core.UploadFile — so swapping this file for
// a hosted database later would not require touching the pages.
//
// This is a single-device version: social features operate on the demo
// seed data (see seedData.js) plus Casey's own actions. Nothing leaves
// the device.

import { buildSeed, DEFAULT_PROFILE, CASEY_EMAIL } from "./seedData.js";

const SEED_VERSION_KEY = "vibe_seed_version";
const SEED_VERSION = "1";
const PROFILE_KEY = "vibe_profile";
const entityKey = (name) => `vibe_entity_${name}`;

// --- storage helpers -------------------------------------------------------

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error(
      "This device's local storage is full, so that could not be saved. " +
        "Deleting a large uploaded post or video should free up space."
    );
  }
}

// Seed demo data exactly once. The versioned key means Casey's edits and
// deletions are never overwritten by a later visit.
let seeded = false;
function ensureSeeded() {
  if (seeded) return;
  seeded = true;
  try {
    if (localStorage.getItem(SEED_VERSION_KEY) === SEED_VERSION) return;
    const seed = buildSeed();
    for (const [name, records] of Object.entries(seed)) {
      if (localStorage.getItem(entityKey(name)) === null) {
        writeJSON(entityKey(name), records);
      }
    }
    if (localStorage.getItem(PROFILE_KEY) === null) {
      writeJSON(PROFILE_KEY, DEFAULT_PROFILE);
    }
    localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
  } catch {
    // Seeding is best-effort: the app still works with empty collections.
  }
}

function readRecords(name) {
  ensureSeeded();
  const records = readJSON(entityKey(name), []);
  return Array.isArray(records) ? records : [];
}

function writeRecords(name, records) {
  writeJSON(entityKey(name), records);
}

// --- profile ---------------------------------------------------------------

function readProfile() {
  ensureSeeded();
  return { ...DEFAULT_PROFILE, ...readJSON(PROFILE_KEY, {}) };
}

function writeProfile(profile) {
  writeJSON(PROFILE_KEY, profile);
  // Keep Casey's row in the User entity in step with her profile, so
  // Friends/Messages show the same name, username, and avatar.
  const users = readRecords("User");
  const index = users.findIndex((u) => u.email === profile.email);
  if (index >= 0) {
    users[index] = {
      ...users[index],
      full_name: profile.full_name,
      username: profile.username,
      bio: profile.bio,
      avatar: profile.avatar,
      updated_date: new Date().toISOString(),
    };
    writeRecords("User", users);
  }
}

// --- filtering & sorting ---------------------------------------------------

function matchesValue(actual, expected) {
  if (expected && typeof expected === "object" && !Array.isArray(expected)) {
    return Object.entries(expected).every(([operator, operand]) => {
      switch (operator) {
        case "$ne":
          return actual !== operand;
        case "$eq":
          return actual === operand;
        case "$gt":
          return actual > operand;
        case "$gte":
          return actual >= operand;
        case "$lt":
          return actual < operand;
        case "$lte":
          return actual <= operand;
        case "$in":
          return Array.isArray(operand) && operand.includes(actual);
        case "$nin":
          return Array.isArray(operand) && !operand.includes(actual);
        case "$exists":
          return operand ? actual !== undefined : actual === undefined;
        case "$regex": {
          try {
            const flags = expected.$options || "";
            return new RegExp(operand, flags).test(String(actual ?? ""));
          } catch {
            return String(actual ?? "")
              .toLowerCase()
              .includes(String(operand).toLowerCase());
          }
        }
        case "$options":
          return true;
        default:
          return actual === expected;
      }
    });
  }
  if (Array.isArray(actual)) return actual.includes(expected);
  return actual === expected;
}

function matchesCriteria(record, criteria) {
  return Object.entries(criteria || {}).every(([key, expected]) => {
    if (key === "$or") {
      return (
        Array.isArray(expected) &&
        expected.some((sub) => matchesCriteria(record, sub))
      );
    }
    if (key === "$and") {
      return (
        Array.isArray(expected) &&
        expected.every((sub) => matchesCriteria(record, sub))
      );
    }
    return matchesValue(record[key], expected);
  });
}

function sortRecords(records, sort) {
  if (!sort) return records;
  const fields = String(sort)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part.startsWith("-")
        ? { field: part.slice(1), direction: -1 }
        : { field: part, direction: 1 }
    );
  return [...records].sort((a, b) => {
    for (const { field, direction } of fields) {
      const av = a[field];
      const bv = b[field];
      if (av === bv) continue;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return (av - bv) * direction;
      }
      return String(av).localeCompare(String(bv)) * direction;
    }
    return 0;
  });
}

// --- generic entity store --------------------------------------------------

// Local change listeners, so subscribe() behaves like a realtime feed
// within this device: writes notify subscribers of that entity.
const listeners = new Map();
function notify(name, event) {
  for (const callback of listeners.get(name) || []) {
    try {
      callback(event);
    } catch {
      // A broken listener should not break the write that triggered it.
    }
  }
}

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function makeEntity(name) {
  return {
    async list(sort, limit = 500) {
      return sortRecords(readRecords(name), sort).slice(0, limit);
    },
    async filter(criteria = {}, sort, limit = 500) {
      const matched = readRecords(name).filter((record) =>
        matchesCriteria(record, criteria)
      );
      return sortRecords(matched, sort).slice(0, limit);
    },
    async get(id) {
      return readRecords(name).find((record) => record.id === id) || null;
    },
    async create(data = {}) {
      const now = new Date().toISOString();
      const record = {
        id: newId(),
        ...data,
        created_by: data.created_by || readProfile().email || CASEY_EMAIL,
        created_date: data.created_date || now,
        updated_date: now,
      };
      const records = readRecords(name);
      records.push(record);
      writeRecords(name, records);
      notify(name, { type: "create", record });
      return record;
    },
    async bulkCreate(items = []) {
      const created = [];
      for (const item of items) {
        created.push(await this.create(item));
      }
      return created;
    },
    async update(id, data = {}) {
      const records = readRecords(name);
      const index = records.findIndex((record) => record.id === id);
      if (index === -1) return null;
      records[index] = {
        ...records[index],
        ...data,
        id: records[index].id,
        updated_date: new Date().toISOString(),
      };
      writeRecords(name, records);
      notify(name, { type: "update", record: records[index] });
      return records[index];
    },
    async delete(id) {
      writeRecords(
        name,
        readRecords(name).filter((record) => record.id !== id)
      );
      notify(name, { type: "delete", record: { id } });
      return { id };
    },
    subscribe(callback) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(callback);
      return () => listeners.get(name)?.delete(callback);
    },
  };
}

const entityCache = new Map();
// Any entity name works, including ones added later: Post, Board,
// Comment, Like, Favorite, Follow, Friendship, Message, GroupChat,
// GroupMessage, Call, GameSession, Notification, Repost, Task, User, ...
const entities = new Proxy(
  {},
  {
    get(_target, name) {
      if (typeof name !== "string") return undefined;
      if (!entityCache.has(name)) entityCache.set(name, makeEntity(name));
      return entityCache.get(name);
    },
  }
);

// --- file uploads ----------------------------------------------------------

// Uploads stay on the device as data URLs. Images are downscaled first
// so a phone photo does not fill localStorage; videos are size-capped
// with a clear error instead of a stuck spinner.
const MAX_VIDEO_BYTES = 3 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1280;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("That file could not be read."));
    reader.readAsDataURL(file);
  });
}

async function downscaleImage(file) {
  const dataUrl = await readAsDataUrl(file);
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  }).catch(() => null);
  if (!image) return dataUrl;
  const scale = Math.min(
    1,
    MAX_IMAGE_EDGE / Math.max(image.width, image.height)
  );
  if (scale === 1 && file.size < 600 * 1024) return dataUrl;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

async function uploadFile({ file } = {}) {
  if (!file) throw new Error("No file was selected.");
  if (file.type?.startsWith("image/") && file.type !== "image/gif") {
    return { file_url: await downscaleImage(file) };
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error(
      "That file is too large to keep on this device (over 3 MB). " +
        "Try a shorter video or a smaller file."
    );
  }
  return { file_url: await readAsDataUrl(file) };
}

// --- client ----------------------------------------------------------------

export const localClient = {
  entities,
  auth: {
    async me() {
      return readProfile();
    },
    async updateMe(data = {}) {
      const profile = { ...readProfile(), ...data };
      writeProfile(profile);
      return profile;
    },
    async isAuthenticated() {
      return true;
    },
    // There is no account to sign out of in the local version.
    logout() {},
    redirectToLogin() {},
  },
  integrations: {
    Core: {
      UploadFile: uploadFile,
      // Not used by any page today. Kept as honest local fallbacks so a
      // future caller gets a clear answer instead of a crash or a hang:
      // there is no AI service connected to this local version.
      async InvokeLLM() {
        return {
          response:
            "AI features are not connected in this local version of Vibe.",
        };
      },
      async GenerateImage() {
        return {
          url:
            "data:image/svg+xml;utf8," +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">' +
                '<rect width="600" height="600" fill="#EDEAE3"/>' +
                '<text x="300" y="310" font-family="sans-serif" font-size="28" ' +
                'fill="#78716c" text-anchor="middle">image generation unavailable</text></svg>'
            ),
        };
      },
    },
  },
};
