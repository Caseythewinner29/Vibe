// Demo seed data for the local-first version of Vibe.
//
// This runs once, the first time the app opens on a device, so the feed,
// boards, stories, friends, messages, and tasks have something in them
// instead of looking broken. Everything here is clearly labeled demo
// content: the other accounts are literally called "Demo User 1" through
// "Demo User 4", and post artwork is a small locally generated placeholder
// (muted background + emoji), so nothing depends on an external service.
//
// After seeding, all of this is ordinary local data: it can be liked,
// commented on, edited, or deleted, and it is never re-seeded over
// Casey's own changes (see the versioned seed key in localClient.js).

export const CASEY_EMAIL = "casey@vibe.local";

const demoEmail = (n) => `demo${n}@example.com`;

// Small inline SVG placeholder: flat muted background, a soft circle, and
// one large emoji. A few hundred bytes each, so localStorage stays tiny.
function placeholder(emoji, background, circle) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">` +
    `<rect width="600" height="750" fill="${background}"/>` +
    `<circle cx="300" cy="340" r="150" fill="${circle}"/>` +
    `<text x="300" y="395" font-size="150" text-anchor="middle">${emoji}</text>` +
    `<text x="300" y="660" font-family="sans-serif" font-size="30" fill="#a1a1aa" text-anchor="middle">demo post</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function buildSeed() {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600_000).toISOString();
  const daysAgo = (d) => hoursAgo(d * 24);
  const daysFromNow = (d) => new Date(now + d * 86400_000).toISOString();
  const dateOnly = (d) => daysFromNow(d).split("T")[0];

  const record = (id, created, fields) => ({
    id,
    created_date: created,
    updated_date: created,
    ...fields,
  });

  const demoUser = (n) =>
    record(`seed-user-demo${n}`, daysAgo(30), {
      email: demoEmail(n),
      full_name: `Demo User ${n}`,
      username: `demo_user_${n}`,
      bio: "Demo account included with the local version of Vibe.",
      avatar: "",
      role: "user",
      created_by: demoEmail(n),
    });

  const User = [
    record("seed-user-casey", daysAgo(30), {
      email: CASEY_EMAIL,
      full_name: "Casey Goldstein",
      username: "casey",
      bio: "Building Vibe and sharing what I make.",
      avatar: "",
      role: "user",
      created_by: CASEY_EMAIL,
    }),
    demoUser(1),
    demoUser(2),
    demoUser(3),
    demoUser(4),
  ];

  const post = (id, created, author, fields) => {
    const media = placeholder(fields.emoji, fields.background, fields.circle);
    const { emoji, background, circle, ...rest } = fields;
    return record(id, created, {
      type: "image",
      description: "",
      media_url: media,
      thumbnail_url: media,
      duration: null,
      views: 0,
      likes: 0,
      category: "other",
      tags: [],
      expires_at: null,
      author_name:
        author === CASEY_EMAIL
          ? "Casey Goldstein"
          : `Demo User ${author.match(/demo(\d)/)[1]}`,
      author_avatar: "",
      is_featured: false,
      created_by: author,
      ...rest,
    });
  };

  const Post = [
    post("seed-post-1", hoursAgo(5), demoEmail(1), {
      title: "Demo post: sketchbook page",
      description: "A placeholder post so the feed has something to show.",
      category: "art",
      tags: ["demo", "art"],
      views: 312,
      likes: 24,
      emoji: "🎨",
      background: "#E8E3D5",
      circle: "#D8CFBB",
    }),
    post("seed-post-2", hoursAgo(9), demoEmail(2), {
      title: "Demo post: noodle night",
      description: "Sample food post from a demo account.",
      category: "food",
      tags: ["demo", "food"],
      views: 508,
      likes: 41,
      emoji: "🍜",
      background: "#EFE6DA",
      circle: "#E2D2BE",
    }),
    post("seed-post-3", daysAgo(1), CASEY_EMAIL, {
      title: "Demo post: building in public",
      description: "First post from Casey on the local version of Vibe.",
      category: "tech",
      tags: ["demo", "tech"],
      views: 204,
      likes: 18,
      emoji: "💻",
      background: "#E3E8DD",
      circle: "#C2D2E6",
    }),
    post("seed-post-4", daysAgo(1), demoEmail(3), {
      title: "Demo post: weekend trail",
      description: "Sample travel post from a demo account.",
      category: "travel",
      tags: ["demo", "travel"],
      views: 427,
      likes: 33,
      emoji: "🧭",
      background: "#E6E9E2",
      circle: "#D2D9CB",
    }),
    post("seed-post-5", daysAgo(2), demoEmail(1), {
      title: "Demo post: plant shelf update",
      description: "Sample lifestyle post from a demo account.",
      category: "lifestyle",
      tags: ["demo", "lifestyle"],
      views: 156,
      likes: 12,
      emoji: "🌿",
      background: "#E9EDE0",
      circle: "#D5DCC4",
    }),
    post("seed-post-6", daysAgo(2), demoEmail(4), {
      type: "video",
      title: "Demo video: practice session",
      description: "Sample video post. Real videos you upload play here.",
      category: "music",
      tags: ["demo", "music"],
      views: 891,
      likes: 57,
      duration: 42,
      emoji: "🎵",
      background: "#EAE4DC",
      circle: "#DACFC2",
    }),
    post("seed-post-7", daysAgo(3), demoEmail(2), {
      title: "Demo post: color studies",
      description: "Sample art post from a demo account.",
      category: "art",
      tags: ["demo", "art"],
      views: 366,
      likes: 29,
      emoji: "🖼️",
      background: "#EDE8E0",
      circle: "#DED4C6",
    }),
    post("seed-post-8", daysAgo(3), CASEY_EMAIL, {
      title: "Demo post: study setup",
      description: "A sample post on Casey's own profile.",
      category: "education",
      tags: ["demo", "education"],
      views: 178,
      likes: 15,
      emoji: "📚",
      background: "#E4E7E1",
      circle: "#CED5CB",
    }),
    post("seed-post-9", daysAgo(4), demoEmail(3), {
      type: "video",
      title: "Demo video: high score run",
      description: "Sample gaming video post from a demo account.",
      category: "gaming",
      tags: ["demo", "gaming"],
      views: 1024,
      likes: 64,
      duration: 65,
      emoji: "🎮",
      background: "#E8E6DF",
      circle: "#D6D2C6",
    }),
    post("seed-post-10", daysAgo(5), demoEmail(4), {
      title: "Demo post: thrift find",
      description: "Sample fashion post from a demo account.",
      category: "fashion",
      tags: ["demo", "fashion"],
      views: 289,
      likes: 21,
      emoji: "🧣",
      background: "#F0E9E2",
      circle: "#E3D5C8",
    }),
    // Stories. Demo stories get a longer expiry than real ones (which
    // disappear after 24 hours) so the demo does not vanish overnight.
    post("seed-story-1", hoursAgo(2), demoEmail(1), {
      type: "story",
      title: "Demo story: morning",
      category: "lifestyle",
      expires_at: daysFromNow(6),
      emoji: "🌅",
      background: "#EFE7D8",
      circle: "#E4D6BC",
    }),
    post("seed-story-2", hoursAgo(1), demoEmail(1), {
      type: "story",
      title: "Demo story: coffee break",
      category: "lifestyle",
      expires_at: daysFromNow(6),
      emoji: "☕",
      background: "#EDE6DD",
      circle: "#DCCDBE",
    }),
    post("seed-story-3", hoursAgo(3), demoEmail(2), {
      type: "story",
      title: "Demo story: evening walk",
      category: "travel",
      expires_at: daysFromNow(5),
      emoji: "🌆",
      background: "#E7E8E2",
      circle: "#D3D6CC",
    }),
    post("seed-story-4", hoursAgo(0.5), CASEY_EMAIL, {
      type: "story",
      title: "Demo story: hello from Casey",
      category: "lifestyle",
      expires_at: daysFromNow(7),
      emoji: "✨",
      background: "#E9EDE4",
      circle: "#CDDCEC",
    }),
  ];

  const Board = [
    record("seed-board-1", daysAgo(6), {
      name: "Ideas to Try",
      description: "Demo board with a few saved pins.",
      cover_image: "",
      is_private: false,
      post_ids: ["seed-post-1", "seed-post-5", "seed-post-7"],
      followers_count: 0,
      created_by: CASEY_EMAIL,
    }),
    record("seed-board-2", daysAgo(5), {
      name: "Watch Later",
      description: "Demo board for videos to come back to.",
      cover_image: "",
      is_private: true,
      post_ids: ["seed-post-6", "seed-post-9"],
      followers_count: 0,
      created_by: CASEY_EMAIL,
    }),
    record("seed-board-3", daysAgo(4), {
      name: "Favorites",
      description: "Demo board with favorite demo posts.",
      cover_image: "",
      is_private: false,
      post_ids: ["seed-post-2", "seed-post-4"],
      followers_count: 0,
      created_by: CASEY_EMAIL,
    }),
  ];

  const Friendship = [
    record("seed-friendship-1", daysAgo(20), {
      user_email: CASEY_EMAIL,
      friend_email: demoEmail(1),
      status: "accepted",
      created_by: CASEY_EMAIL,
    }),
    record("seed-friendship-2", daysAgo(18), {
      user_email: demoEmail(2),
      friend_email: CASEY_EMAIL,
      status: "accepted",
      created_by: demoEmail(2),
    }),
    record("seed-friendship-3", hoursAgo(6), {
      user_email: demoEmail(3),
      friend_email: CASEY_EMAIL,
      status: "pending",
      created_by: demoEmail(3),
    }),
  ];

  const Follow = [
    record("seed-follow-1", daysAgo(20), {
      follower_email: demoEmail(1),
      following_email: CASEY_EMAIL,
      created_by: demoEmail(1),
    }),
    record("seed-follow-2", daysAgo(18), {
      follower_email: demoEmail(2),
      following_email: CASEY_EMAIL,
      created_by: demoEmail(2),
    }),
    record("seed-follow-3", daysAgo(10), {
      follower_email: demoEmail(4),
      following_email: CASEY_EMAIL,
      created_by: demoEmail(4),
    }),
    record("seed-follow-4", daysAgo(20), {
      follower_email: CASEY_EMAIL,
      following_email: demoEmail(1),
      created_by: CASEY_EMAIL,
    }),
    record("seed-follow-5", daysAgo(18), {
      follower_email: CASEY_EMAIL,
      following_email: demoEmail(2),
      created_by: CASEY_EMAIL,
    }),
  ];

  const Message = [
    record("seed-message-1", daysAgo(2), {
      from_email: demoEmail(1),
      to_email: CASEY_EMAIL,
      content: "Hi! This is a demo conversation in the local version of Vibe.",
      image_url: null,
      read: true,
      created_by: demoEmail(1),
    }),
    record("seed-message-2", daysAgo(2), {
      from_email: CASEY_EMAIL,
      to_email: demoEmail(1),
      content: "Hi! Messages here stay on this device.",
      image_url: null,
      read: true,
      created_by: CASEY_EMAIL,
    }),
    record("seed-message-3", daysAgo(1), {
      from_email: demoEmail(1),
      to_email: CASEY_EMAIL,
      content: "Try sending a photo or a game invite from the buttons below.",
      image_url: null,
      read: true,
      created_by: demoEmail(1),
    }),
    record("seed-message-4", hoursAgo(23), {
      from_email: CASEY_EMAIL,
      to_email: demoEmail(1),
      content: "Will do — testing it out now.",
      image_url: null,
      read: true,
      created_by: CASEY_EMAIL,
    }),
    record("seed-message-5", daysAgo(3), {
      from_email: demoEmail(2),
      to_email: CASEY_EMAIL,
      content: "Demo message: your board ideas look great.",
      image_url: null,
      read: true,
      created_by: demoEmail(2),
    }),
    record("seed-message-6", daysAgo(3), {
      from_email: CASEY_EMAIL,
      to_email: demoEmail(2),
      content: "Thanks! This is a sample thread.",
      image_url: null,
      read: true,
      created_by: CASEY_EMAIL,
    }),
  ];

  const GroupChat = [
    record("seed-group-1", daysAgo(7), {
      name: "Demo Group",
      avatar: "",
      member_emails: [CASEY_EMAIL, demoEmail(1), demoEmail(2)],
      created_by: CASEY_EMAIL,
    }),
  ];

  const Comment = [
    record("seed-comment-1", hoursAgo(4), {
      post_id: "seed-post-1",
      content: "Demo comment: love the colors.",
      author_name: "Demo User 2",
      author_avatar: "",
      created_by: demoEmail(2),
    }),
    record("seed-comment-2", hoursAgo(3), {
      post_id: "seed-post-1",
      content: "Thanks for checking it out!",
      author_name: "Casey Goldstein",
      author_avatar: "",
      created_by: CASEY_EMAIL,
    }),
    record("seed-comment-3", daysAgo(1), {
      post_id: "seed-post-6",
      content: "Demo comment: nice practice session.",
      author_name: "Demo User 3",
      author_avatar: "",
      created_by: demoEmail(3),
    }),
  ];

  const Like = [
    record("seed-like-1", hoursAgo(8), {
      post_id: "seed-post-2",
      user_email: CASEY_EMAIL,
      created_by: CASEY_EMAIL,
    }),
    record("seed-like-2", daysAgo(1), {
      post_id: "seed-post-6",
      user_email: CASEY_EMAIL,
      created_by: CASEY_EMAIL,
    }),
  ];

  const Favorite = [
    record("seed-favorite-1", daysAgo(1), {
      post_id: "seed-post-4",
      user_email: CASEY_EMAIL,
      created_by: CASEY_EMAIL,
    }),
  ];

  const Notification = [
    record("seed-notification-1", hoursAgo(1), {
      user_email: CASEY_EMAIL,
      type: "message",
      title: "Welcome to Vibe",
      content:
        "This local version keeps everything on your device. Demo content is included so you can explore.",
      read: false,
      action_url: "/Home",
      from_user_email: demoEmail(1),
      created_by: demoEmail(1),
    }),
    record("seed-notification-2", hoursAgo(6), {
      user_email: CASEY_EMAIL,
      type: "friend_request",
      title: "New friend request",
      content: "Demo User 3 wants to be your friend",
      read: false,
      action_url: "/Friends",
      from_user_email: demoEmail(3),
      created_by: demoEmail(3),
    }),
    record("seed-notification-3", daysAgo(1), {
      user_email: CASEY_EMAIL,
      type: "like",
      title: "New like",
      content: "Demo User 1 liked your post",
      read: true,
      action_url: "/Profile",
      from_user_email: demoEmail(1),
      created_by: demoEmail(1),
    }),
  ];

  const Task = [
    record("seed-task-1", daysAgo(1), {
      title: "Explore the local version of Vibe",
      description: "Demo task: look around the feed, boards, and games.",
      priority: "medium",
      status: "todo",
      due_date: dateOnly(1),
      completed: false,
      created_by: CASEY_EMAIL,
    }),
    record("seed-task-2", daysAgo(1), {
      title: "Create your first post",
      description: "Demo task: use the Create tab to publish a photo or video.",
      priority: "high",
      status: "todo",
      due_date: dateOnly(2),
      completed: false,
      created_by: CASEY_EMAIL,
    }),
    record("seed-task-3", daysAgo(2), {
      title: "Organize a board",
      description: "Demo task, already done.",
      priority: "low",
      status: "done",
      due_date: dateOnly(-1),
      completed: true,
      created_by: CASEY_EMAIL,
    }),
  ];

  // One outgoing game invite in the Demo User 1 thread, so the invite UI
  // is visible without leaving Casey stuck waiting on a demo player's turn.
  const GameSession = [
    record("seed-game-session-1", hoursAgo(20), {
      game_type: "tictactoe",
      player1_email: CASEY_EMAIL,
      player2_email: demoEmail(1),
      status: "waiting",
      game_state: {},
      winner_email: null,
      current_turn: CASEY_EMAIL,
      created_by: CASEY_EMAIL,
    }),
  ];

  return {
    User,
    Post,
    Board,
    Friendship,
    Follow,
    Message,
    GroupChat,
    Comment,
    Like,
    Favorite,
    Notification,
    Task,
    GameSession,
    GroupMessage: [],
    Call: [],
    Repost: [],
  };
}

export const DEFAULT_PROFILE = {
  id: "seed-user-casey",
  email: CASEY_EMAIL,
  full_name: "Casey Goldstein",
  username: "casey",
  bio: "Building Vibe and sharing what I make.",
  avatar: "",
  role: "user",
  theme_color: "violet",
  bg_color: "dark",
  font_style: "default",
  video_watch_limit: 10,
  videos_watched_today: 0,
  last_watch_date: "",
  games_play_limit: 5,
  games_played_today: 0,
  last_game_date: "",
  kc_business: null,
};
