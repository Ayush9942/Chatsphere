# ChatSphere — Agent & Project Guide

Concise reference for maintaining, extending, and verifying the **ChatSphere** web application cleanly without breaking existing flows or visual standards.

---

## 1. Architecture Overview

- **Frontend Stack**: Plain static HTML5, CSS3, and ES Module JavaScript (`index.html`, `style.css`, `script.js`, `firebase-client.js`) — no bundler required. Deployed statically (e.g., `chatsphere.pages.dev`) and served locally in dev via `server.js` (Express on port `3000`).
- **Real-Time Rooms Backend**: External Cloudflare Workers WebSocket relay (`wss://chatsphere-server.ayushranjan1492008.workers.dev/room/<CODE>`), supporting up to 20 participants per room, live participant lists, and single/double tick delivery/seen receipts.
- **Firebase Project (Manual)**: Uses the user's own Firebase project **`chatspherewebapp`** configured in `/firebase-config.json` and loaded via Firebase v11.4.0 CDN ESM in `/firebase-client.js`.
  - **CRITICAL**: Do **not** run automated AI Studio Firebase provisioning/deployment RPCs (`ProvisionFirebase` / `DeployRules`) — those target an older abandoned project. Update `/firestore.rules` locally and remind the user to publish changes in the `chatspherewebapp` Firebase Console when rules change.

---

## 2. File Map

| File | Responsibility |
| --- | --- |
| `index.html` | Single-page markup containing Guest Landing (`#connectionScreen`), Guest Room Chat (`#chatScreen`), Signed-In Split-Pane Workspace (`#workspaceScreen` + `#wsSearchOverlay`), Auth Modal (`#authOverlay`), Unified Settings Modal (`#settingsOverlay`), Public User Profile Viewer (`#userProfileOverlay`), Room Info Sheet (`#roomInfoOverlay`), and Invite Join Name Modal (`#inviteJoinOverlay`). |
| `style.css` | Full Material 3 dark monochrome frosted-glass design system, light theme overrides (`html.light`), responsive split-pane/mobile breakpoints, chat bubbles, room message avatars, and overlay transitions. |
| `script.js` | Application state, theme management, auth & profile workflows, DM real-time subscriptions, public profile cache (`publicProfileCache`), WebSocket room client, room invite links (`?room=CODE`), dedicated Search popup, and UI event wiring. |
| `firebase-client.js` | Firebase v11.4.0 ESM client: Auth (Google popup + synthetic username/password `@users.chatsphere.app`), atomic profile creation & username renaming, optional profile fields (`photoUrl`, `bio`, `socialLink`), search/discoverability, live presence, 1-to-1 DMs, and owner-only saved room archives. |
| `firebase-config.json` | Public client Firebase config for `chatspherewebapp`. |
| `firebase-blueprint.json` | Schema documentation for Firestore collections. |
| `firestore.rules` | Firestore security rules (validated via ESLint `@firebase/eslint-plugin-security-rules`). |
| `server.js` | Minimal Express static server listening on port `3000`. |
| `logo.png` | Brand emblem (always render uncropped with `object-fit: contain`). |

---

## 3. Core Product Flows & Invariants

### Guest Mode vs. Signed-In Workspace
- **Guests** use `#connectionScreen` (landing + create/join room) and `#chatScreen` (room chat). Guest identities live in memory only (`activeGuestUsername`) and are wiped immediately on leave — **zero guest data is persisted** to `localStorage` or Firestore.
- **Signed-In Users** see `#workspaceScreen` (`.ws-shell`):
  - **Tablet & Desktop (`>= 768px`)**: Split-pane layout (`356px` / `312px` left sidebar + fluid right conversation pane). Left sidebar shows Direct Messages (with Search trigger) on top and Rooms (Create, Join, Saved Rooms) below.
  - **Mobile (`< 768px`)**: Shows only the sidebar list by default; when a DM or room opens (`.ws-shell.mobile-chat-open`), hides the sidebar and shows **only** the open chat with `#wsBackBtn`.

### Dedicated Search Popup (`#wsSearchOverlay`)
- Triggered by `#wsOpenSearchBtn` inside `.ws-sidebar`.
- Positioned `position: absolute; inset: 0;` inside `.ws-sidebar` (`position: relative; overflow: hidden;`):
  - Covers **only the left sidebar** on tablet/desktop (right chat remains visible).
  - Covers **full screen** on mobile.
- Supports debounced live search (280 ms), Enter/Search button submit, clear (`×`), and Escape/Back close.
- Automatically closes and blurs the input whenever a DM is opened.

### Rooms, Avatars & Invite Links
- **Share Link**: Available on created rooms (`#shareRoomLink`, `#wsShareRoomLink`) and inside active rooms (`#wsShareRoomBtn`, `#railShareRoom`, `#sheetShareRoom`). Uses `navigator.share` when available with clipboard fallback for `/?room=<CODE>`.
- **Opening an Invite Link (`?room=<CODE>`)**:
  - Signed-in users auto-join the room immediately.
  - Guests see `#inviteJoinOverlay` asking for their temporary showing name (2–24 chars, checked against registered accounts) and enter immediately on submit (or can click **Sign In** to join with their account).
- **Room Message Avatars & Clickable Profiles**:
  - Every room message passes `showAvatar: true` and displays a clickable circular avatar next to the bubble (fetched & cached via `publicProfileCache` for registered members, initial badge for guests).
  - Clicking any avatar, sender label, or participant row opens `#userProfileOverlay` (full profile photo, visible name, `@username`, online/last seen status, bio, clickable social link, and **Send Direct Message** for registered users; clean temporary guest info card for guests).

### Unified Settings Modal (`#settingsOverlay`)
- All signed-in user controls live inside `#settingsOverlay` (opened via `#openSettingsBtn`):
  - **Profile tab**: Optional profile photo (upload compressed `< 16 KB` JPEG data URL or `https://` URL), unique username (atomic rename), optional visible name, optional bio (`<= 160` chars), optional social link.
  - **Preferences & Account tab**: Dark/Light appearance switcher, Discoverable in search toggle (`setUserDiscoverable`), account summary, and Sign Out.

---

## 4. UI & UX Guardrails

1. **Pure Dark Monochrome Glass**: Default dark canvas (`#09090b`), frosted neutral smoked glass surfaces, high-contrast platinum/white primary buttons. **No green tints or accents** anywhere in the UI.
2. **Uncropped Logo**: Keep `logo.png` framed with `object-fit: contain`.
3. **Keyboard Discipline**: Never auto-focus `#wsMessageInput` or `#messageInput` when opening a DM or Room — the on-screen keyboard should only appear when the user explicitly taps **Write a message...**.
4. **Scrolling**: Keep full-page scrolling intact on the guest landing screen; lock viewport overflow only inside active full-height chat/workspace shells.
5. **Safe DOM Rendering**: Always use `textContent` for user-generated strings (messages, usernames, bios, room codes) and validate external URLs with `isValidSocialLink` / `isValidPhotoUrl`.

---

## 5. Firestore Collections Summary

- `/users/{uid}` — Private account doc (`uid`, `username`, `usernameLower`, `displayName`, `authMethod`, `createdAt`, `updatedAt`, plus optional `photoUrl`, `bio`, `socialLink`). Always omit empty optional profile fields on create for rules compatibility.
- `/usernames/{usernameLower}` — Public non-PII registry (`uid`, `username`, `usernameLower`, `displayName`, `discoverable`, `isOnline`, `lastSeen`, `createdAt`, plus optional `photoUrl`, `bio`, `socialLink`). Single-doc `get` allowed for signed-in users and guests; `list` requires auth + `discoverable == true`.
- `/dms/{dmId}` & `/dms/{dmId}/messages/{messageId}` — 1-to-1 direct conversations (participants-only access, delivered/seen status).
- `/users/{uid}/savedRooms/{roomCode}` & `.../messages/{messageId}` — Owner-only private room archive for signed-in users.

---

## 6. Verification Checklist

Run after every code change:
- **Build check**: `npm run build` (`node --check server.js && node --check firebase-client.js && node --check script.js`)
- **Lint check**: `npm run lint` (syntax checks + `eslint firestore.rules`)
- **DOM ID integrity**: Confirm every `document.getElementById(...)` in `script.js` exists in `index.html` and every named import in `script.js` is exported by `firebase-client.js`.
