# Vibe

**Live site:** [https://vibebycasey.vercel.app](https://vibebycasey.vercel.app)

Vibe is a social-media application I developed to combine several established forms of online interaction within a single platform. It integrates video discovery, visual curation, ephemeral sharing, messaging, and games—functions that are ordinarily distributed across separate services.

The objective was not simply to reproduce existing applications, but to examine how their strongest features could operate within a coherent user experience. Vibe is the largest application I have developed to date and continues to serve as a platform for exploring social product design and implementation.

## Features

- **Home and Discover:** Browse a feed of image and video posts, filter by category, and search.
- **Watch:** View posts full-screen, like them, and read or add comments.
- **Boards:** Collect and organize images, ideas, and other visual material.
- **Stories:** Share short-lived updates with friends.
- **Friends and messaging:** Follow other users, exchange messages, and receive notifications.
- **Games:** Play built-in games, including a business simulation, without leaving the application.
- **Content creation:** Publish original posts and media.
- **Tasks:** Keep a task list with priorities, due dates, a calendar, and a focus timer.
- **Profiles and settings:** Present posts, favorites, and followers in one place, and adjust the accent color, background, font, and watch/game limits.

I built Vibe to study how distinct social-media models can be integrated without losing clarity. The project reflects my interest in product design, user behavior, and the development of consumer-facing software.

## Local-first version

Vibe now runs entirely on your own device. There is no account, no login, and no server: posts, boards, messages, tasks, game progress, and your profile are stored in the browser's local storage, and uploaded photos and videos stay on the device as well (images are downscaled before saving; videos are capped at 3 MB so local storage does not fill up).

Because it is a single-device version, the social features operate on clearly labeled demo content — accounts named "Demo User 1" through "Demo User 4" with sample posts, boards, stories, messages, and tasks — plus everything you create yourself. The demo content is seeded once, the first time the app opens, and after that it is ordinary local data that can be edited or deleted.

## Running it locally

Prerequisites: Node.js and npm.

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

The build output in `dist/` is a static site and can be hosted anywhere.

## How the data layer works

All data access goes through `src/api/localClient.js`, which provides a generic localStorage-backed entity store (`entities.Post`, `entities.Board`, `entities.Message`, and so on, each with `list`, `filter`, `create`, `update`, and `delete`), a no-login profile (`auth.me` / `auth.updateMe`), and local file uploads. The demo dataset lives in `src/api/seedData.js`. Swapping the local store for a hosted database later would only require changing that one file.
