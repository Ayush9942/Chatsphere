# ChatSphere Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` holds private email/auth metadata and is strictly owner-only (`get`, `create`, `update`, `delete`). No `list` access exists on `/users`.
2. **Atomic Username Reservation**: Creating `/users/{userId}` MUST atomically create `/usernames/{usernameLower}` (and vice versa) via `existsAfter` so no account exists without a reserved username and no orphaned username locks exist.
3. **Public Non-PII Username Directory**: `/usernames/{usernameLower}` holds ONLY non-PII fields (`uid`, `username`, `usernameLower`, `displayName`, `isOnline`, `discoverable`, `lastSeen`, `createdAt`). Single-document `get` is permitted so guests can verify their temporary name does not collide with any registered account; `list` requires authentication and `resource.data.discoverable == true`.
4. **DM Participant Isolation (Master Gate)**: `/dms/{dmId}` is strictly limited to `participants.size() == 2` with `participantA != participantB`. Every operation on `/dms/{dmId}/messages/{messageId}` verifies membership against the parent `/dms/{dmId}` document via `get()`.
5. **Receipt Integrity & Terminal State Locking**: In `/dms/{dmId}/messages/{messageId}`, new messages start with `status == 'delivered'`. ONLY the recipient (`request.auth.uid != existing().senderId`) may update `status` to `'seen'` with `seenAt == request.time`. Once `status == 'seen'`, the message is terminally locked against further updates.
6. **Guest Zero-Persistence**: Guests are unauthenticated and cannot write to any Firestore collection.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Guest attempts to `create` `/usernames/guest1` -> DENIED.
2. **PII Cross-Read**: User B attempts `get` on `/users/userA` -> DENIED.
3. **Users Collection Scrape**: User A attempts `list` on `/users` -> DENIED.
4. **Shadow Field Injection (Ghost Field)**: User A creates `/users/userA` with extra field `isAdmin: true` -> DENIED (`hasOnly`).
5. **Identity Spoofing on Username**: User A tries to create `/usernames/bob` with `uid: "userB"` -> DENIED.
6. **Orphaned Account Write (Atomicity Bypass)**: User A creates `/users/userA` without atomically creating `/usernames/{usernameLower}` -> DENIED (`existsAfter`).
7. **DM Participant Forgery**: User C tries to `get` or `create` a message in `/dms/userA_userB/messages/m1` -> DENIED (Master Gate).
8. **Sender Self-Seen Forgery**: User A tries to update their own sent DM message from `delivered` to `seen` -> DENIED (`request.auth.uid != existing().senderId`).
9. **DM Text Tampering via Update**: Recipient User B tries to modify `text` while marking a DM message as `seen` -> DENIED (`affectedKeys().hasOnly(['status', 'seenAt'])`).
10. **Terminal State Reversal**: User B tries to revert a `'seen'` DM message back to `'delivered'` -> DENIED (`existing().status == 'delivered'`).
11. **Oversized Payload / Denial of Wallet**: User A tries to send a 5000-character DM message (`> 2000`) or invalid path ID (`../../evil`) -> DENIED (`size()` + `isValidId`).
12. **Client Timestamp Forgery**: User A creates a DM message with a backdated client timestamp instead of `request.time` -> DENIED (`incoming().createdAt == request.time`).
