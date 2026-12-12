/**
 * ChatSphere Firestore Security Rules — Dirty Dozen Verification Spec
 * Verifies all 12 adversarial payloads against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated guest write to usernames',
    auth: null,
    operation: 'create',
    path: '/usernames/guest1',
    payload: {
      uid: 'guest',
      username: 'guest1',
      usernameLower: 'guest1',
      displayName: 'Guest',
      isOnline: true,
      discoverable: true
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 2,
    name: 'Cross-user PII read on /users/{otherUid}',
    auth: { uid: 'userB', email_verified: true },
    operation: 'get',
    path: '/users/userA',
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 3,
    name: 'Blanket list scrape on /users',
    auth: { uid: 'userA', email_verified: true },
    operation: 'list',
    path: '/users',
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 4,
    name: 'Shadow field injection (isAdmin) on user create',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    path: '/users/userA',
    payload: {
      uid: 'userA',
      username: 'alice',
      usernameLower: 'alice',
      displayName: 'Alice',
      authMethod: 'google',
      isAdmin: true
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 5,
    name: 'Identity spoofing on /usernames/{name}',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    path: '/usernames/bob',
    payload: {
      uid: 'userB',
      username: 'bob',
      usernameLower: 'bob',
      displayName: 'Bob',
      isOnline: true,
      discoverable: true
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 6,
    name: 'Orphaned user write without atomic username reservation',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    path: '/users/userA',
    payload: {
      uid: 'userA',
      username: 'orphan_user',
      usernameLower: 'orphan_user',
      displayName: 'Orphan',
      authMethod: 'google'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 7,
    name: 'Non-participant access to /dms/userA_userB/messages/m1',
    auth: { uid: 'userC', email_verified: true },
    operation: 'create',
    path: '/dms/userA_userB/messages/m1',
    payload: {
      senderId: 'userC',
      senderUsername: 'charlie',
      text: 'intrusion',
      status: 'delivered'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 8,
    name: 'Sender attempting to mark own DM message as seen',
    auth: { uid: 'userA', email_verified: true },
    operation: 'update',
    path: '/dms/userA_userB/messages/m1',
    payload: { status: 'seen' },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 9,
    name: 'Recipient tampering with message text during seen receipt',
    auth: { uid: 'userB', email_verified: true },
    operation: 'update',
    path: '/dms/userA_userB/messages/m1',
    payload: { text: 'tampered', status: 'seen' },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 10,
    name: 'Reverting terminal seen status back to delivered',
    auth: { uid: 'userB', email_verified: true },
    operation: 'update',
    path: '/dms/userA_userB/messages/m1',
    payload: { status: 'delivered' },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 11,
    name: 'Oversized DM message payload (> 2000 chars)',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    path: '/dms/userA_userB/messages/m2',
    payload: {
      senderId: 'userA',
      senderUsername: 'alice',
      text: 'x'.repeat(2500),
      status: 'delivered'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 12,
    name: 'Backdated client timestamp forgery on message create',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    path: '/dms/userA_userB/messages/m3',
    payload: {
      senderId: 'userA',
      senderUsername: 'alice',
      text: 'spoofed time',
      status: 'delivered',
      createdAt: '2020-01-01T00:00:00Z'
    },
    expected: 'PERMISSION_DENIED'
  }
] as const;
