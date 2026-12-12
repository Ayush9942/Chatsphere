<p align="center">
  <img src="logo.png" alt="ChatSphere Logo" width="180">
</p>

<h1 align="center">ChatSphere</h1>

<p align="center">
  Real-time multi-user room chat and private direct messaging with optional accounts and zero-trace guest mode.
</p>

<p align="center">
  <a href="https://chatsphere.pages.dev/"><strong>Live Website — chatsphere.pages.dev</strong></a>
</p>

---

## Overview

**ChatSphere** is a fast, modern web messaging application built with a frosted-glass Material 3 monochrome UI (dark and light themes), combining **Cloudflare Workers + Durable Objects** WebSockets for instant multi-user rooms with **Firebase Auth & Cloud Firestore** for optional accounts, user profiles, direct messages, online presence, and private room archives.

You can use ChatSphere two ways:
- **Zero-Trace Guest Mode** — Create or join a room instantly with a temporary showing name. No guest data is saved to local storage or the database, and your guest identity is wiped the moment you leave.
- **Optional Signed-In Workspace** — Sign in with **Google (Gmail)** or a **unique username & password** to unlock 1-to-1 Direct Messages, username search, customizable profiles, online status, and private saved room history.

---

## Key Features

### Multi-User Rooms (Up to 20 People)
- **Create & Join Rooms**: Generate a random room code, copy it with one click, or enter an existing room code (case-insensitive).
- **Direct Shareable Room Links**: Click **Share Link** when creating a room or inside an active room to share a `/?room=<CODE>` invite URL via the native share sheet or clipboard.
  - Signed-in visitors who open an invite link enter the room automatically.
  - Visitors who aren't signed in are asked for their showing name and dropped directly into the room (with an option to sign in instead).
- **Profile Pictures & Clickable Profiles in Chat**: Every room message displays the sender's profile picture next to their bubble, and room participant lists show live avatars and online badges. Clicking any avatar, sender name, or participant opens their profile card (photo, visible name, `@username`, online status, bio, clickable social link, and a **Send Direct Message** button for registered users).
- **Live Receipts & Controls**: Single/double tick delivery and seen indicators, real-time join/leave notifications, reconnect support, and local view clearing.
- **Saved Room History (Signed-In Only)**: Signed-in users automatically archive their room messages privately to their account and can reopen saved rooms from the sidebar.

### Direct Messages & Dedicated Search
- **Split-Pane Workspace for Signed-In Users**:
  - **Tablets & Desktop (`>= 768px`)**: Left sidebar lists your Direct Messages on top and Rooms directly underneath, while clicking any conversation opens it in the right pane without losing your list.
  - **Mobile (`< 768px`)**: Opening a DM or room switches to a clean full-screen conversation view with a back button.
- **Dedicated Search View**: Clicking **Search `@username...`** opens a focused search overlay showing only the search bar and live results—confined to the left sidebar on tablets/desktop and full screen on mobile.
- **1-to-1 Real-Time DMs**: Instant Firestore-synced direct messages with live **Online / Last seen** presence and delivered/seen single and double ticks.

### Profiles & Unified Settings
- **Public Profile Cards**: Click any user's avatar or handle anywhere (DMs, search results, or rooms) to inspect their profile photo, visible name, `@username`, presence, bio, and social link, or jump straight into a DM.
- **Unified Settings Modal** (for signed-in users):
  - **Profile**: Upload a profile photo (automatically resized/compressed) or paste an `https://` image URL, change your unique `@username` atomically, set an optional visible name, add a bio (up to 160 characters), and attach an optional social link.
  - **Preferences & Account**: Switch between Dark and Light frosted-glass themes, toggle whether you are **Discoverable in search**, view account details, and sign out.

---

## Architecture

ChatSphere is a lightweight, zero-bundler static frontend paired with two serverless backends:

```text
Browser (Cloudflare Pages — chatsphere.pages.dev)
   │
   ├── WebSocket Relay ──► Cloudflare Worker ──► Durable Object (1 per Room Code, up to 20 users)
   │
   └── Firebase SDK (ESM) ─► Firebase Auth & Cloud Firestore (Users, Public Usernames, DMs, Saved Rooms)
```

### Project Structure

| File | Description |
| --- | --- |
| `index.html` | Application layout (Guest landing & room chat, Signed-In split-pane workspace, Search overlay, Settings, Profile Viewer, Auth, and Invite Join dialogs) |
| `style.css` | Material 3 monochrome frosted-glass styling, dark/light themes, and responsive mobile/tablet/desktop layouts |
| `script.js` | Frontend state, room WebSocket client, share-link handling, profile caching, DM/search flows, and UI event handlers |
| `firebase-client.js` | Firebase v11.4.0 ESM wrapper for Auth, Firestore DMs, presence, username search, profiles, and saved room archives |
| `firebase-config.json` | Public Firebase web app configuration |
| `firestore.rules` | Firestore security rules enforcing owner-only archives, participant-only DMs, and strict field validation |
| `server.js` | Lightweight Express static server for local development on port `3000` |

---

## Local Development

### Prerequisites
- Node.js 18+ (or Bun)

### Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

- `npm run dev` / `npm start` — Starts the local Express server on port `3000`.
- `npm run build` — Verifies JavaScript syntax across `server.js`, `firebase-client.js`, and `script.js`.
- `npm run lint` — Runs syntax checks and validates `firestore.rules` with `@firebase/eslint-plugin-security-rules`.

---

## Deployment Notes

- **Frontend**: Static files (`index.html`, `style.css`, `script.js`, `firebase-client.js`, `firebase-config.json`, `logo.png`) deploy directly to Cloudflare Pages (`chatsphere.pages.dev`).
- **Firebase Console**: Ensure your deployed domain is added under **Authentication → Settings → Authorized domains**, and publish the rules from `firestore.rules` under **Firestore Database → Rules**.
- **WebSocket Server**: Rooms connect to the separate Cloudflare Workers + Durable Objects server configured in `script.js` (`SERVER_URL`).
