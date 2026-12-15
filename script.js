import {
    initFirebase,
    subscribeAuth,
    getUserProfile,
    getUsernameEntry,
    isUsernameTakenByAccount,
    isValidUsernameFormat,
    isValidPhotoUrl,
    isValidSocialLink,
    normalizeOptionalSocialLink,
    normalizeUsername,
    suggestUsernameFromUser,
    registerUserProfileAtomic,
    updateUserProfile,
    signInWithGooglePopup,
    signInWithUsernamePassword,
    signUpWithUsernamePassword,
    logOutUser,
    setUserOnlineStatus,
    setUserDiscoverable,
    searchRegisteredUsers,
    subscribeUserPresence,
    ensureDirectConversation,
    subscribeDmInbox,
    subscribeDmMessages,
    sendDirectMessage,
    markDmMessagesAsSeen,
    subscribeDmThread,
    editDirectMessage,
    deleteDirectMessageForMe,
    deleteDirectMessageForEveryone,
    pinDirectMessage,
    clearAllDmMessagesForMe,
    deleteAllDmMessagesForEveryone,
    createPermanentGroup,
    getGroupById,
    subscribeMyGroups,
    listPublicGroups,
    subscribeGroupDoc,
    subscribeGroupMessages,
    sendGroupMessage,
    editGroupMessage,
    deleteGroupMessageForMe,
    deleteGroupMessageForEveryone,
    pinGroupMessage,
    markGroupMessagesAsSeen,
    joinGroupDirectly,
    requestToJoinGroup,
    getMyJoinRequest,
    subscribeGroupJoinRequests,
    approveGroupJoinRequest,
    declineGroupJoinRequest,
    updateGroupSettings,
    setGroupAdminRole,
    kickGroupMember,
    banGroupMember,
    unbanGroupMember,
    leavePermanentGroup,
    deletePermanentGroup,
    archiveRoomMessage,
    loadSavedRooms,
    loadSavedRoomMessages,
    firebaseProjectId,
    GROUP_ID_REGEX,
    MAX_BIO_LENGTH,
    MAX_PHOTO_URL_LENGTH
} from './firebase-client.js';

// =========================
// ELEMENTS
// =========================

const connectionScreen = document.getElementById("connectionScreen");
const workspaceScreen = document.getElementById("workspaceScreen");
const chatScreen = document.getElementById("chatScreen");

// Signed-in Split-Pane Workspace Elements
const wsSelfProfileBtn = document.getElementById("wsSelfProfileBtn");
const wsSelfAvatar = document.getElementById("wsSelfAvatar");
const wsSelfHandle = document.getElementById("wsSelfHandle");
const openSettingsBtn = document.getElementById("openSettingsBtn");
const wsOpenSearchBtn = document.getElementById("wsOpenSearchBtn");
const wsSearchOverlay = document.getElementById("wsSearchOverlay");
const wsSearchBackBtn = document.getElementById("wsSearchBackBtn");
const wsSearchClearBtn = document.getElementById("wsSearchClearBtn");
const wsDmSearchInput = document.getElementById("wsDmSearchInput");
const wsDmSearchBtn = document.getElementById("wsDmSearchBtn");
const wsDmSearchResults = document.getElementById("wsDmSearchResults");
const wsDmInboxList = document.getElementById("wsDmInboxList");
const wsGroupsList = document.getElementById("wsGroupsList");
const wsCreateGroupFab = document.getElementById("wsCreateGroupFab");
const wsCreateRoom = document.getElementById("wsCreateRoom");
const wsRoomContainer = document.getElementById("wsRoomContainer");
const wsGeneratedCode = document.getElementById("wsGeneratedCode");
const wsCopyCode = document.getElementById("wsCopyCode");
const wsCopyCodeLabel = document.getElementById("wsCopyCodeLabel");
const wsShareRoomLink = document.getElementById("wsShareRoomLink");
const wsShareRoomLinkLabel = document.getElementById("wsShareRoomLinkLabel");
const wsEnterRoom = document.getElementById("wsEnterRoom");
const wsRoomCode = document.getElementById("wsRoomCode");
const wsJoinRoom = document.getElementById("wsJoinRoom");
const wsJoinError = document.getElementById("wsJoinError");
const wsSavedRoomsBlock = document.getElementById("wsSavedRoomsBlock");
const wsSavedRoomsList = document.getElementById("wsSavedRoomsList");

const wsEmptyState = document.getElementById("wsEmptyState");
const wsChatView = document.getElementById("wsChatView");
const wsBackBtn = document.getElementById("wsBackBtn");
const wsPeerHeaderBtn = document.getElementById("wsPeerHeaderBtn");
const wsChatAvatar = document.getElementById("wsChatAvatar");
const wsChatPeerName = document.getElementById("wsChatPeerName");
const wsChatPeerStatus = document.getElementById("wsChatPeerStatus");
const wsGroupHeaderBtn = document.getElementById("wsGroupHeaderBtn");
const wsGroupAvatar = document.getElementById("wsGroupAvatar");
const wsGroupHeading = document.getElementById("wsGroupHeading");
const wsGroupSubtitle = document.getElementById("wsGroupSubtitle");
const wsGroupReqBadge = document.getElementById("wsGroupReqBadge");
const wsRoomHeaderInfo = document.getElementById("wsRoomHeaderInfo");
const wsRoomHeading = document.getElementById("wsRoomHeading");
const wsRoomStatus = document.getElementById("wsRoomStatus");
const wsClearDmBtn = document.getElementById("wsClearDmBtn");
const wsShareGroupBtn = document.getElementById("wsShareGroupBtn");
const wsShareRoomBtn = document.getElementById("wsShareRoomBtn");
const wsCopyRoomCodeBtn = document.getElementById("wsCopyRoomCodeBtn");
const wsChatInfoBtn = document.getElementById("wsChatInfoBtn");
const wsPinnedBar = document.getElementById("wsPinnedBar");
const wsPinnedJumpBtn = document.getElementById("wsPinnedJumpBtn");
const wsPinnedText = document.getElementById("wsPinnedText");
const wsUnpinBtn = document.getElementById("wsUnpinBtn");
const wsMessages = document.getElementById("wsMessages");
const wsEditBanner = document.getElementById("wsEditBanner");
const wsEditPreview = document.getElementById("wsEditPreview");
const wsCancelEditBtn = document.getElementById("wsCancelEditBtn");
const wsMessageInput = document.getElementById("wsMessageInput");
const wsSendMessage = document.getElementById("wsSendMessage");

// Topbar Auth & Profile
const openAuthModalBtn = document.getElementById("openAuthModal");
const topbarUserArea = document.getElementById("topbarUserArea");
const openProfileBtn = document.getElementById("openProfileBtn");
const topbarAvatar = document.getElementById("topbarAvatar");
const topbarDisplayName = document.getElementById("topbarDisplayName");
const topbarUsername = document.getElementById("topbarUsername");
const signOutBtn = document.getElementById("signOutBtn");

// Tabs
const tabRooms = document.getElementById("tabRooms");
const tabDms = document.getElementById("tabDms");
const roomsPanel = document.getElementById("roomsPanel");
const dmsPanel = document.getElementById("dmsPanel");

// Room Controls
const guestIdentityBlock = document.getElementById("guestIdentityBlock");
const guestUsernameInput = document.getElementById("guestUsername");
const guestUsernameError = document.getElementById("guestUsernameError");
const signedInRoomNote = document.getElementById("signedInRoomNote");
const roomBannerAvatar = document.getElementById("roomBannerAvatar");
const signedInRoomHandle = document.getElementById("signedInRoomHandle");
const roomEditProfileBtn = document.getElementById("roomEditProfileBtn");

const createRoom = document.getElementById("createRoom");
const joinRoom = document.getElementById("joinRoom");
const enterRoom = document.getElementById("enterRoom");
const backButton = document.getElementById("backButton");

const roomCode = document.getElementById("roomCode");
const roomContainer = document.getElementById("roomContainer");
const generatedCode = document.getElementById("generatedCode");
const copyCode = document.getElementById("copyCode");
const copyCodeLabel = document.getElementById("copyCodeLabel");
const shareRoomLink = document.getElementById("shareRoomLink");
const shareRoomLinkLabel = document.getElementById("shareRoomLinkLabel");
const joinError = document.getElementById("joinError");

// Saved Rooms (Signed-In)
const savedRoomsBlock = document.getElementById("savedRoomsBlock");
const savedRoomsList = document.getElementById("savedRoomsList");

// DM Controls
const dmGuestPrompt = document.getElementById("dmGuestPrompt");
const dmSignInCta = document.getElementById("dmSignInCta");
const dmAuthContent = document.getElementById("dmAuthContent");
const dmSearchInput = document.getElementById("dmSearchInput");
const dmSearchBtn = document.getElementById("dmSearchBtn");
const dmSearchResults = document.getElementById("dmSearchResults");
const dmInboxList = document.getElementById("dmInboxList");

// Chat Elements
const messageInput = document.getElementById("messageInput");
const sendMessage = document.getElementById("sendMessage");
const messages = document.getElementById("messages");
const guestPinnedBar = document.getElementById("guestPinnedBar");
const guestPinnedJumpBtn = document.getElementById("guestPinnedJumpBtn");
const guestPinnedText = document.getElementById("guestPinnedText");
const guestUnpinBtn = document.getElementById("guestUnpinBtn");
const guestEditBanner = document.getElementById("guestEditBanner");
const guestEditPreview = document.getElementById("guestEditPreview");
const guestCancelEditBtn = document.getElementById("guestCancelEditBtn");
const connectionStatus = document.getElementById("connectionStatus");
const chatHeaderAvatar = document.getElementById("chatHeaderAvatar");
const chatRoomHeading = document.getElementById("chatRoomHeading");
const roomInfoButton = document.getElementById("roomInfoButton");

// Desktop Rail Elements
const railRoomMode = document.getElementById("railRoomMode");
const railDmMode = document.getElementById("railDmMode");
const railRoomCode = document.getElementById("railRoomCode");
const railShareRoom = document.getElementById("railShareRoom");
const railCopyCode = document.getElementById("railCopyCode");
const railCapacityText = document.getElementById("railCapacityText");
const railConnectionStatus = document.getElementById("railConnectionStatus");
const sessionMessageCount = document.getElementById("sessionMessageCount");
const railParticipantsList = document.getElementById("railParticipantsList");
const railRoomBannedBlock = document.getElementById("railRoomBannedBlock");
const railRoomBannedList = document.getElementById("railRoomBannedList");
const railDmAvatar = document.getElementById("railDmAvatar");
const railDmUsername = document.getElementById("railDmUsername");
const railDmDisplayName = document.getElementById("railDmDisplayName");
const railDmBio = document.getElementById("railDmBio");
const railDmSocialLink = document.getElementById("railDmSocialLink");
const railDmSocialLabel = document.getElementById("railDmSocialLabel");
const railDmPresence = document.getElementById("railDmPresence");
const railReconnectBtn = document.getElementById("railReconnectBtn");
const railClearChat = document.getElementById("railClearChat");
const railLeaveBtn = document.getElementById("railLeaveBtn");
const railLeaveLabel = document.getElementById("railLeaveLabel");

// Room / Chat Info Sheet Elements
const roomInfoOverlay = document.getElementById("roomInfoOverlay");
const sheetTitle = document.getElementById("sheetTitle");
const closeRoomInfo = document.getElementById("closeRoomInfo");
const sheetDmProfileBlock = document.getElementById("sheetDmProfileBlock");
const sheetDmAvatar = document.getElementById("sheetDmAvatar");
const sheetDmDisplayName = document.getElementById("sheetDmDisplayName");
const sheetDmUsername = document.getElementById("sheetDmUsername");
const sheetDmBio = document.getElementById("sheetDmBio");
const sheetDmSocialLink = document.getElementById("sheetDmSocialLink");
const sheetDmSocialLabel = document.getElementById("sheetDmSocialLabel");
const sheetRoomCodeBlock = document.getElementById("sheetRoomCodeBlock");
const sheetRoomCode = document.getElementById("sheetRoomCode");
const sheetShareRoom = document.getElementById("sheetShareRoom");
const sheetCopyCode = document.getElementById("sheetCopyCode");
const sheetConnectionStatus = document.getElementById("sheetConnectionStatus");
const sheetCapacityRow = document.getElementById("sheetCapacityRow");
const sheetCapacityValue = document.getElementById("sheetCapacityValue");
const sheetMessageCount = document.getElementById("sheetMessageCount");
const sheetParticipantsBlock = document.getElementById("sheetParticipantsBlock");
const sheetParticipantsList = document.getElementById("sheetParticipantsList");
const sheetRoomBannedBlock = document.getElementById("sheetRoomBannedBlock");
const sheetRoomBannedList = document.getElementById("sheetRoomBannedList");
const sheetReconnectBtn = document.getElementById("sheetReconnectBtn");
const sheetClearChat = document.getElementById("sheetClearChat");
const sheetLeaveRoom = document.getElementById("sheetLeaveRoom");
const sheetLeaveLabel = document.getElementById("sheetLeaveLabel");

// Unified Settings Modal Elements (Signed-in Users)
const settingsOverlay = document.getElementById("settingsOverlay");
const closeSettingsModal = document.getElementById("closeSettingsModal");
const settingsTabProfile = document.getElementById("settingsTabProfile");
const settingsTabPreferences = document.getElementById("settingsTabPreferences");
const settingsProfilePanel = document.getElementById("settingsProfilePanel");
const settingsPreferencesPanel = document.getElementById("settingsPreferencesPanel");
const settingsThemeDark = document.getElementById("settingsThemeDark");
const settingsThemeLight = document.getElementById("settingsThemeLight");
const settingsDiscoverableToggle = document.getElementById("settingsDiscoverableToggle");
const settingsAccountMeta = document.getElementById("settingsAccountMeta");
const settingsSignOutBtn = document.getElementById("settingsSignOutBtn");

const profileForm = document.getElementById("profileForm");
const profileAvatarPreview = document.getElementById("profileAvatarPreview");
const profilePhotoFile = document.getElementById("profilePhotoFile");
const uploadProfilePhotoBtn = document.getElementById("uploadProfilePhotoBtn");
const removeProfilePhotoBtn = document.getElementById("removeProfilePhotoBtn");
const profilePhotoUrl = document.getElementById("profilePhotoUrl");
const profileUsername = document.getElementById("profileUsername");
const profilePasswordLoginNote = document.getElementById("profilePasswordLoginNote");
const profileDisplayName = document.getElementById("profileDisplayName");
const profileBio = document.getElementById("profileBio");
const profileBioCount = document.getElementById("profileBioCount");
const profileSocialLink = document.getElementById("profileSocialLink");
const profileFormError = document.getElementById("profileFormError");
const cancelProfileBtn = document.getElementById("cancelProfileBtn");
const saveProfileBtn = document.getElementById("saveProfileBtn");

// Public User Profile Viewer Modal Elements
const userProfileOverlay = document.getElementById("userProfileOverlay");
const closeUserProfile = document.getElementById("closeUserProfile");
const viewerAvatar = document.getElementById("viewerAvatar");
const viewerDisplayName = document.getElementById("viewerDisplayName");
const viewerUsername = document.getElementById("viewerUsername");
const viewerPresence = document.getElementById("viewerPresence");
const viewerBio = document.getElementById("viewerBio");
const viewerSocialBlock = document.getElementById("viewerSocialBlock");
const viewerSocialLink = document.getElementById("viewerSocialLink");
const viewerSocialLabel = document.getElementById("viewerSocialLabel");
const viewerMessageBtn = document.getElementById("viewerMessageBtn");
const viewerEditSelfBtn = document.getElementById("viewerEditSelfBtn");

// Auth Modal Elements
const authOverlay = document.getElementById("authOverlay");
const authModalTitle = document.getElementById("authModalTitle");
const closeAuthModal = document.getElementById("closeAuthModal");
const authMainStep = document.getElementById("authMainStep");
const usernameSetupStep = document.getElementById("usernameSetupStep");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const authModeSignIn = document.getElementById("authModeSignIn");
const authModeSignUp = document.getElementById("authModeSignUp");
const usernamePasswordForm = document.getElementById("usernamePasswordForm");
const authUsername = document.getElementById("authUsername");
const authDisplayNameField = document.getElementById("authDisplayNameField");
const authDisplayName = document.getElementById("authDisplayName");
const authPassword = document.getElementById("authPassword");
const authFormError = document.getElementById("authFormError");
const authConsoleHelp = document.getElementById("authConsoleHelp");
const authSubmitLabel = document.getElementById("authSubmitLabel");
const usernameSetupForm = document.getElementById("usernameSetupForm");
const setupUsernameInput = document.getElementById("setupUsernameInput");
const setupDisplayNameInput = document.getElementById("setupDisplayNameInput");
const setupUsernameError = document.getElementById("setupUsernameError");

// Room Invite Join Modal Elements (Guests opening a shared room link)
const inviteJoinOverlay = document.getElementById("inviteJoinOverlay");
const closeInviteJoin = document.getElementById("closeInviteJoin");
const inviteRoomBadge = document.getElementById("inviteRoomBadge");
const inviteJoinForm = document.getElementById("inviteJoinForm");
const inviteGuestName = document.getElementById("inviteGuestName");
const inviteJoinError = document.getElementById("inviteJoinError");
const inviteJoinSubmit = document.getElementById("inviteJoinSubmit");
const inviteSignInBtn = document.getElementById("inviteSignInBtn");

// Message Actions, Clear DM, and Permanent Group Modals
const messageActionOverlay = document.getElementById("messageActionOverlay");
const closeMessageAction = document.getElementById("closeMessageAction");
const msgActionPreview = document.getElementById("msgActionPreview");
const msgActionEditBtn = document.getElementById("msgActionEditBtn");
const msgActionPinBtn = document.getElementById("msgActionPinBtn");
const msgActionPinLabel = document.getElementById("msgActionPinLabel");
const msgActionSeenByBtn = document.getElementById("msgActionSeenByBtn");
const msgActionSeenByLabel = document.getElementById("msgActionSeenByLabel");
const msgActionSeenByCount = document.getElementById("msgActionSeenByCount");
const msgActionDeleteMeBtn = document.getElementById("msgActionDeleteMeBtn");
const msgActionDeleteAllBtn = document.getElementById("msgActionDeleteAllBtn");

const messageSeenOverlay = document.getElementById("messageSeenOverlay");
const closeMessageSeen = document.getElementById("closeMessageSeen");
const msgSeenPreview = document.getElementById("msgSeenPreview");
const msgSeenSubtitle = document.getElementById("msgSeenSubtitle");
const msgSeenList = document.getElementById("msgSeenList");

const clearDmOverlay = document.getElementById("clearDmOverlay");
const closeClearDm = document.getElementById("closeClearDm");
const clearDmSubtitle = document.getElementById("clearDmSubtitle");
const clearDmForMeBtn = document.getElementById("clearDmForMeBtn");
const clearDmForEveryoneBtn = document.getElementById("clearDmForEveryoneBtn");
const clearDmCancelBtn = document.getElementById("clearDmCancelBtn");

const createGroupOverlay = document.getElementById("createGroupOverlay");
const closeCreateGroup = document.getElementById("closeCreateGroup");
const groupTabCreate = document.getElementById("groupTabCreate");
const groupTabExplore = document.getElementById("groupTabExplore");
const groupCreatePanel = document.getElementById("groupCreatePanel");
const groupExplorePanel = document.getElementById("groupExplorePanel");
const createGroupForm = document.getElementById("createGroupForm");
const groupNameInput = document.getElementById("groupNameInput");
const groupDescInput = document.getElementById("groupDescInput");
const groupVisPublic = document.getElementById("groupVisPublic");
const groupVisPrivate = document.getElementById("groupVisPrivate");
const groupVisHint = document.getElementById("groupVisHint");
const groupApprovalToggle = document.getElementById("groupApprovalToggle");
const createGroupError = document.getElementById("createGroupError");
const createGroupSubmit = document.getElementById("createGroupSubmit");
const refreshPublicGroupsBtn = document.getElementById("refreshPublicGroupsBtn");
const publicGroupsList = document.getElementById("publicGroupsList");

const groupInfoOverlay = document.getElementById("groupInfoOverlay");
const closeGroupInfo = document.getElementById("closeGroupInfo");
const groupInfoAvatar = document.getElementById("groupInfoAvatar");
const groupInfoName = document.getElementById("groupInfoName");
const groupInfoVisibilityBadge = document.getElementById("groupInfoVisibilityBadge");
const groupInfoCode = document.getElementById("groupInfoCode");
const groupInfoDesc = document.getElementById("groupInfoDesc");
const groupInfoShareLinkBtn = document.getElementById("groupInfoShareLinkBtn");
const groupOwnerSettingsCard = document.getElementById("groupOwnerSettingsCard");
const groupEditVisPublic = document.getElementById("groupEditVisPublic");
const groupEditVisPrivate = document.getElementById("groupEditVisPrivate");
const groupEditApprovalToggle = document.getElementById("groupEditApprovalToggle");
const groupRequestsBlock = document.getElementById("groupRequestsBlock");
const groupRequestsCount = document.getElementById("groupRequestsCount");
const groupRequestsList = document.getElementById("groupRequestsList");
const groupMembersCount = document.getElementById("groupMembersCount");
const groupMembersList = document.getElementById("groupMembersList");
const groupBannedBlock = document.getElementById("groupBannedBlock");
const groupBannedList = document.getElementById("groupBannedList");
const groupLeaveBtn = document.getElementById("groupLeaveBtn");
const groupDeleteBtn = document.getElementById("groupDeleteBtn");

const groupInviteOverlay = document.getElementById("groupInviteOverlay");
const closeGroupInvite = document.getElementById("closeGroupInvite");
const groupInviteAvatar = document.getElementById("groupInviteAvatar");
const groupInviteName = document.getElementById("groupInviteName");
const groupInviteMeta = document.getElementById("groupInviteMeta");
const groupInviteDesc = document.getElementById("groupInviteDesc");
const groupInviteStatus = document.getElementById("groupInviteStatus");
const groupInviteError = document.getElementById("groupInviteError");
const groupInviteActionBtn = document.getElementById("groupInviteActionBtn");
const groupInviteSignInBtn = document.getElementById("groupInviteSignInBtn");

// Theme toggles & snackbar
const themeToggles = document.querySelectorAll(".theme-toggle");
const snackbar = document.getElementById("snackbar");


// =========================
// CONSTANTS & APP STATE
// =========================

const SERVER_URL = "wss://chatsphere-server.ayushranjan1492008.workers.dev";
const THEME_STORAGE_KEY = "chatsphere-theme-v2";
const MAX_ROOM_USERS = 20;
const ROOM_CTRL_PREFIX = "@@CS_CTRL@@";

let firebaseReady = false;
let authReady = false;
let currentAuthUser = null;
let currentUserProfile = null; // { uid, username, usernameLower, displayName, photoUrl, bio, socialLink, authMethod }
let authMode = "signin"; // "signin" | "signup"
let draftProfilePhotoUrl = "";
let isCompletingSignUp = false;

// Ephemeral in-memory guest identity ONLY (never stored in localStorage or Firestore; wiped on leave)
let activeGuestUsername = null;

// Active chat mode state
let chatMode = null; // "room" | "dm" | "group" | null

// Room state & moderation
let socket = null;
let currentRoom = null;
let roomCreatedByMeCode = null;
let roomParticipants = []; // [{ username, isGuest }]
let roomMaxUsers = MAX_ROOM_USERS;
let intentionalClose = false;
let roomMessageElements = new Map(); // id -> { row, tickEl, bubbleEl, metaEl, editedEl }
let roomMessagesStore = new Map(); // id -> { id, text, senderUsername, isSelf, isEdited, row, bubbleEl, metaEl, editedEl }
let pendingRoomSeenIds = new Set();
let roomOwnerName = null;
let roomAdmins = new Set(); // lowercase usernames
let roomBannedUsers = new Set(); // lowercase usernames
let roomPinnedMessage = null; // { id, text, senderUsername, pinnedBy } | null

// DM state
let activeDm = null; // { id, otherUid, otherUsername, otherDisplayName }
let activeDmDoc = null;
let dmInboxUnsubscribe = null;
let dmThreadUnsubscribe = null;
let dmMessagesUnsubscribe = null;
let dmPeerPresenceUnsubscribe = null;
let dmInboxPresenceMap = new Map(); // usernameLower -> { unsub, data }
let latestDmThreads = [];
let latestDmMessages = [];
let markingSeenIds = new Set();
let pendingDmSeen = { dmId: null, ids: new Set(), updateThreadPreview: false };

// Permanent Group state
let myGroupsList = [];
let myGroupsUnsubscribe = null;
let activeGroup = null;
let groupDocUnsubscribe = null;
let groupMessagesUnsubscribe = null;
let groupRequestsUnsubscribe = null;
let activeGroupRequests = [];
let latestGroupMessages = [];
let markingGroupSeenIds = new Set();
let pendingGroupSeen = { groupId: null, ids: new Set() };
let draftGroupVisibility = "public";
let draftGroupRequireApproval = false;
let activeInviteGroup = null;
let pendingDeleteGroupConfirm = false;

// Message actions & editing state
let editingMessage = null; // { mode: "dm"|"group"|"room", id, text } | null
let selectedActionMessage = null; // { mode, id, text, senderUsername, senderId, isSelf } | null
let activeSeenViewerMessage = null; // { mode: "group"|"room", id, text } | null

let messageCount = 0;
let snackbarTimer = null;
let viewerCurrentEntry = null;
let currentUserDiscoverable = true;

// Lightweight public profile cache for room avatars & instant profile cards
const PUBLIC_PROFILE_CACHE_TTL_MS = 60_000;
const publicProfileCache = new Map(); // usernameLower -> { entry, fetchedAt }
const publicProfileInflight = new Map(); // usernameLower -> Promise<entry|null>

function getCachedPublicProfileSync(username) {
    const clean = normalizeUsername(username).replace(/^@/, "");
    if (!clean) return null;
    const key = clean.toLowerCase();

    if (currentUserProfile && currentUserProfile.usernameLower === key) {
        return { ...currentUserProfile, isOnline: true };
    }

    const dmPresence = dmInboxPresenceMap.get(key);
    if (dmPresence && dmPresence.data) {
        return dmPresence.data;
    }

    const cached = publicProfileCache.get(key);
    if (cached) {
        return cached.entry;
    }
    return null;
}

function updateCachedPublicProfile(entry) {
    if (!entry || !entry.username) return;
    const key = String(entry.usernameLower || entry.username).toLowerCase();
    publicProfileCache.set(key, { entry, fetchedAt: Date.now() });
    syncVisibleRoomAvatarsForUser(key, entry);
}

function syncVisibleRoomAvatarsForUser(usernameLower, entry) {
    if (!usernameLower || !entry) return;
    const displayName = entry.displayName || entry.username;
    const avatarNodes = document.querySelectorAll(`[data-profile-avatar="${CSS.escape(usernameLower)}"]`);
    avatarNodes.forEach((node) => {
        renderAvatar(node, { photoUrl: entry.photoUrl || "", name: displayName });
    });

    const senderNodes = document.querySelectorAll(`[data-profile-sender="${CSS.escape(usernameLower)}"]`);
    senderNodes.forEach((node) => {
        node.textContent = displayName && displayName !== entry.username
            ? `${displayName} · @${entry.username}`
            : `@${entry.username}`;
    });
}

async function fetchCachedPublicProfile(username, forceFresh = false) {
    const clean = normalizeUsername(username).replace(/^@/, "");
    if (!clean || !isValidUsernameFormat(clean)) return null;
    const key = clean.toLowerCase();

    if (!forceFresh && currentUserProfile && currentUserProfile.usernameLower === key) {
        return { ...currentUserProfile, isOnline: true };
    }

    const existing = publicProfileCache.get(key);
    if (!forceFresh && existing && (Date.now() - existing.fetchedAt) < PUBLIC_PROFILE_CACHE_TTL_MS) {
        return existing.entry;
    }

    if (!firebaseReady) return existing ? existing.entry : null;

    if (!forceFresh && publicProfileInflight.has(key)) {
        return publicProfileInflight.get(key);
    }

    const promise = getUsernameEntry(clean)
        .then((entry) => {
            publicProfileCache.set(key, { entry: entry || null, fetchedAt: Date.now() });
            if (entry) {
                syncVisibleRoomAvatarsForUser(key, entry);
            }
            return entry || null;
        })
        .catch((err) => {
            console.warn("Could not load public profile for", clean, err);
            return existing ? existing.entry : null;
        })
        .finally(() => {
            publicProfileInflight.delete(key);
        });

    publicProfileInflight.set(key, promise);
    return promise;
}

function extractInviteRoomCodeFromUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const raw = (params.get("room") || "").trim().toUpperCase();
        return /^[A-Z0-9_-]{2,12}$/.test(raw) ? raw : null;
    } catch (_err) {
        return null;
    }
}

function extractInviteGroupIdFromUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const raw = (params.get("group") || "").trim();
        return GROUP_ID_REGEX.test(raw) ? raw : null;
    } catch (_err) {
        return null;
    }
}

function clearInviteParamFromUrl() {
    try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("room")) {
            url.searchParams.delete("room");
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        }
    } catch (_err) {
        // Ignore history restrictions in sandboxed contexts
    }
}

function clearGroupInviteParamFromUrl() {
    try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("group")) {
            url.searchParams.delete("group");
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        }
    } catch (_err) {
        // Ignore history restrictions in sandboxed contexts
    }
}

let pendingInviteRoomCode = extractInviteRoomCodeFromUrl();
let pendingInviteGroupId = extractInviteGroupIdFromUrl();

function isSignedInWorkspace() {
    return Boolean(currentUserProfile);
}

function getActiveMessagesContainer() {
    return isSignedInWorkspace() ? wsMessages : messages;
}

function getActiveComposerInput() {
    return isSignedInWorkspace() ? wsMessageInput : messageInput;
}


// =========================
// THEME (PURE DARK DEFAULT)
// =========================

function applyTheme(theme) {
    const isLight = theme === "light";
    document.documentElement.classList.toggle("light", isLight);
    themeToggles.forEach((btn) => {
        btn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    });
    if (settingsThemeDark && settingsThemeLight) {
        settingsThemeDark.classList.toggle("active", !isLight);
        settingsThemeDark.setAttribute("aria-pressed", String(!isLight));
        settingsThemeLight.classList.toggle("active", isLight);
        settingsThemeLight.setAttribute("aria-pressed", String(isLight));
    }
}

function initTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    applyTheme(saved === "light" ? "light" : "dark");
}

themeToggles.forEach((btn) => {
    btn.addEventListener("click", () => {
        const nextTheme = document.documentElement.classList.contains("light") ? "dark" : "light";
        applyTheme(nextTheme);
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    });
});

initTheme();


// =========================
// UI UTILITIES & TICK SVGs
// =========================

function showSnackbar(text) {
    if (!snackbar) return;
    snackbar.textContent = text;
    snackbar.classList.add("visible");
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(() => {
        snackbar.classList.remove("visible");
    }, 2800);
}

function formatTime(dateInput) {
    const date = dateInput && typeof dateInput.toDate === "function"
        ? dateInput.toDate()
        : (dateInput instanceof Date ? dateInput : new Date());
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getAvatarInitial(name) {
    const cleaned = String(name || "").replace(/^@/, "").trim();
    const match = cleaned.match(/[a-zA-Z0-9]/);
    return match ? match[0].toUpperCase() : "?";
}

function renderAvatar(container, { photoUrl, name } = {}) {
    if (!container) return;
    container.textContent = "";
    const initial = getAvatarInitial(name);
    const cleanUrl = String(photoUrl || "").trim();

    if (cleanUrl && isValidPhotoUrl(cleanUrl)) {
        const img = document.createElement("img");
        img.className = "avatar-img";
        img.src = cleanUrl;
        img.alt = "";
        img.referrerPolicy = "no-referrer";
        img.addEventListener("error", () => {
            container.textContent = initial;
        });
        container.appendChild(img);
    } else {
        container.textContent = initial;
    }
}

function formatSocialLinkLabel(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        const host = parsed.hostname.replace(/^www\./, "");
        const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");
        return `${host}${path}`;
    } catch (_err) {
        return rawUrl;
    }
}

function applySafeSocialLink(anchorEl, labelEl, rawUrl) {
    if (!anchorEl || !labelEl) return;
    const clean = String(rawUrl || "").trim();
    if (clean && isValidSocialLink(clean)) {
        anchorEl.href = clean;
        labelEl.textContent = formatSocialLinkLabel(clean);
        anchorEl.classList.remove("hidden");
    } else {
        anchorEl.removeAttribute("href");
        labelEl.textContent = "";
        anchorEl.classList.add("hidden");
    }
}

function compressImageFileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type || !file.type.startsWith("image/")) {
            reject(new Error("Please choose a valid image file (PNG, JPG, or WebP)."));
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            reject(new Error("Image is too large. Please choose a file under 10 MB."));
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            try {
                const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
                const sx = Math.max(0, ((img.naturalWidth || img.width) - side) / 2);
                const sy = Math.max(0, ((img.naturalHeight || img.height) - side) / 2);

                const attempts = [
                    { size: 96, quality: 0.72 },
                    { size: 96, quality: 0.56 },
                    { size: 72, quality: 0.52 }
                ];

                for (const { size, quality } of attempts) {
                    const canvas = document.createElement("canvas");
                    canvas.width = size;
                    canvas.height = size;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) continue;
                    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
                    const dataUrl = canvas.toDataURL("image/jpeg", quality);
                    if (dataUrl.length <= MAX_PHOTO_URL_LENGTH && isValidPhotoUrl(dataUrl)) {
                        resolve(dataUrl);
                        return;
                    }
                }
                reject(new Error("Could not compress photo under 16 KB. Try a simpler image or paste an https:// URL."));
            } catch (_err) {
                reject(new Error("Could not process that image."));
            }
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Could not read that image file."));
        };
        img.src = objectUrl;
    });
}

function createTickSvg(status) {
    const wrapper = document.createElement("span");
    wrapper.className = "tick-icon";
    wrapper.dataset.status = status;
    wrapper.setAttribute("aria-label", status === "seen" ? "Seen" : "Delivered");
    wrapper.title = status === "seen" ? "Seen" : "Delivered";

    if (status === "seen") {
        wrapper.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L7 17l-5-5"></path><path d="M22 10l-7.5 7.5L13 16"></path></svg>`;
    } else {
        wrapper.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"></path></svg>`;
    }
    return wrapper;
}

function updateTickElement(tickEl, status) {
    if (!tickEl) return;
    tickEl.dataset.status = status;
    tickEl.setAttribute("aria-label", status === "seen" ? "Seen" : "Delivered");
    tickEl.title = status === "seen" ? "Seen" : "Delivered";
    if (status === "seen") {
        tickEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L7 17l-5-5"></path><path d="M22 10l-7.5 7.5L13 16"></path></svg>`;
    } else {
        tickEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"></path></svg>`;
    }
}

function generateMessageId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }
    return `m_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function updateMessageCountDisplay() {
    if (sessionMessageCount) {
        sessionMessageCount.textContent =
            messageCount === 1 ? "1 message this session" : `${messageCount} messages this session`;
    }
    if (sheetMessageCount) {
        sheetMessageCount.textContent = String(messageCount);
    }
}

async function copyTextToClipboard(text, feedbackEl, customSnackbarText = null) {
    try {
        await navigator.clipboard.writeText(text);
        showSnackbar(customSnackbarText || `Room code ${text} copied`);
        if (feedbackEl) {
            const original = feedbackEl.textContent;
            feedbackEl.textContent = "Copied";
            setTimeout(() => {
                feedbackEl.textContent = original;
            }, 1500);
        }
    } catch (error) {
        console.error("Failed to copy:", error);
        showSnackbar("Could not copy to clipboard");
    }
}

function buildRoomShareUrl(code) {
    const cleanCode = String(code || "").trim().toUpperCase();
    const url = new URL(window.location.pathname || "/", window.location.origin);
    url.searchParams.set("room", cleanCode);
    return url.toString();
}

async function shareRoomInvite(code, feedbackEl = null) {
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) {
        showSnackbar("Generate a room code first");
        return;
    }
    const shareUrl = buildRoomShareUrl(cleanCode);

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
            await navigator.share({
                title: `Join ChatSphere Room ${cleanCode}`,
                text: `Join my ChatSphere room (${cleanCode})`,
                url: shareUrl
            });
            return;
        } catch (err) {
            if (err && err.name === "AbortError") {
                return;
            }
        }
    }

    await copyTextToClipboard(shareUrl, feedbackEl, "Room invite link copied");
}

function appendSystemMessage(text) {
    const container = getActiveMessagesContainer();
    if (!container) return;
    const el = document.createElement("div");
    el.className = "system-message";
    el.textContent = text;
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
}

function appendChatBubble({
    id,
    text,
    direction,
    senderLabel,
    senderUsername = null,
    isGuestSender = false,
    showAvatar = false,
    timeDate,
    tickStatus,
    isEdited = false,
    messageMeta = null
}) {
    const container = getActiveMessagesContainer();
    if (!container) return { row: null, tickEl: null, bubbleEl: null, metaEl: null, editedEl: null };

    const row = document.createElement("div");
    row.className = showAvatar ? `message-row ${direction} has-avatar` : `message-row ${direction}`;
    if (id) row.dataset.messageId = id;

    const cleanUsername = senderUsername ? String(senderUsername).replace(/^@/, "").trim() : "";
    const usernameLower = cleanUsername ? cleanUsername.toLowerCase() : "";
    const isRegisteredSender = Boolean(cleanUsername && !isGuestSender && isValidUsernameFormat(cleanUsername));
    const cachedProfile = isRegisteredSender ? getCachedPublicProfileSync(cleanUsername) : null;

    const openSenderProfile = () => {
        if (!cleanUsername) return;
        if (isRegisteredSender) {
            openUserProfileViewer(cachedProfile || cleanUsername);
        } else {
            openUserProfileViewer({
                username: cleanUsername,
                displayName: cleanUsername,
                isGuest: true,
                isOnline: true
            });
        }
    };

    if (showAvatar && cleanUsername) {
        const avatarBtn = document.createElement("button");
        avatarBtn.type = "button";
        avatarBtn.className = "message-avatar-btn";
        avatarBtn.title = isRegisteredSender
            ? `View @${cleanUsername}'s profile`
            : `View ${cleanUsername}'s info`;
        avatarBtn.setAttribute("aria-label", avatarBtn.title);
        avatarBtn.addEventListener("click", openSenderProfile);

        const avatarEl = document.createElement("span");
        avatarEl.className = "avatar avatar-sm";
        avatarEl.setAttribute("aria-hidden", "true");
        if (isRegisteredSender) {
            avatarEl.dataset.profileAvatar = usernameLower;
        }
        renderAvatar(avatarEl, {
            photoUrl: cachedProfile ? cachedProfile.photoUrl : "",
            name: (cachedProfile && cachedProfile.displayName) || cleanUsername
        });

        avatarBtn.appendChild(avatarEl);
        row.appendChild(avatarBtn);
    }

    const bodyEl = showAvatar ? document.createElement("div") : row;
    if (showAvatar) {
        bodyEl.className = "message-body";
    }

    if (senderLabel) {
        if (cleanUsername) {
            const senderBtn = document.createElement("button");
            senderBtn.type = "button";
            senderBtn.className = "message-sender clickable";
            if (isRegisteredSender) {
                senderBtn.dataset.profileSender = usernameLower;
                senderBtn.textContent = (cachedProfile && cachedProfile.displayName && cachedProfile.displayName !== cleanUsername)
                    ? `${cachedProfile.displayName} · @${cleanUsername}`
                    : senderLabel;
            } else {
                senderBtn.textContent = senderLabel;
            }
            senderBtn.title = isRegisteredSender
                ? `View @${cleanUsername}'s profile`
                : `View ${cleanUsername}'s info`;
            senderBtn.addEventListener("click", openSenderProfile);
            bodyEl.appendChild(senderBtn);
        } else {
            const senderEl = document.createElement("span");
            senderEl.className = "message-sender";
            senderEl.textContent = senderLabel;
            bodyEl.appendChild(senderEl);
        }
    }

    const bubble = document.createElement("div");
    bubble.className = `message ${direction}`;
    bubble.textContent = text;

    if (messageMeta && messageMeta.id) {
        const bubbleWrap = document.createElement("div");
        bubbleWrap.className = "message-bubble-wrap";
        bubbleWrap.appendChild(bubble);

        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "msg-more-btn";
        moreBtn.setAttribute("aria-label", "Message options");
        moreBtn.title = "Message options";
        moreBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="12" r="2"></circle><circle cx="19" cy="12" r="2"></circle></svg>`;

        const getFreshMeta = () => ({
            ...messageMeta,
            text: bubble.textContent || messageMeta.text
        });

        moreBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            openMessageActionMenu(getFreshMeta());
        });
        bubble.addEventListener("contextmenu", (event) => {
            event.preventDefault();
            openMessageActionMenu(getFreshMeta());
        });

        bubbleWrap.appendChild(moreBtn);
        bodyEl.appendChild(bubbleWrap);
    } else {
        bodyEl.appendChild(bubble);
    }

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = formatTime(timeDate);
    meta.appendChild(time);

    let editedEl = null;
    if (isEdited) {
        editedEl = document.createElement("span");
        editedEl.className = "message-edited-tag";
        editedEl.textContent = "edited";
        meta.appendChild(editedEl);
    }

    let tickEl = null;
    if (direction === "sent" && tickStatus) {
        tickEl = createTickSvg(tickStatus);
        meta.appendChild(tickEl);
    }

    bodyEl.appendChild(meta);
    if (showAvatar) {
        row.appendChild(bodyEl);
    }
    container.appendChild(row);

    // Fetch public profile photo & display name asynchronously for registered senders
    if (showAvatar && isRegisteredSender) {
        fetchCachedPublicProfile(cleanUsername);
    }

    messageCount += 1;
    updateMessageCountDisplay();
    container.scrollTop = container.scrollHeight;

    return { row, tickEl, bubbleEl: bubble, metaEl: meta, editedEl };
}


// =========================
// TABS (ROOMS / DIRECT MESSAGES)
// =========================

function setActiveHomeTab(tabName) {
    const isRooms = tabName === "rooms";
    tabRooms.classList.toggle("active", isRooms);
    tabRooms.setAttribute("aria-selected", String(isRooms));
    tabDms.classList.toggle("active", !isRooms);
    tabDms.setAttribute("aria-selected", String(!isRooms));

    roomsPanel.classList.toggle("hidden", !isRooms);
    dmsPanel.classList.toggle("hidden", isRooms);
}

tabRooms.addEventListener("click", () => setActiveHomeTab("rooms"));
tabDms.addEventListener("click", () => setActiveHomeTab("dms"));


// =========================
// AUTH MODAL & ACCOUNT FLOWS
// =========================

function clearAuthErrors() {
    authFormError.textContent = "";
    authConsoleHelp.textContent = "";
    authConsoleHelp.classList.add("hidden");
    setupUsernameError.textContent = "";
}

function openAuthModal(step = "main") {
    clearAuthErrors();
    const isSetup = step === "setup";
    authMainStep.classList.toggle("hidden", isSetup);
    usernameSetupStep.classList.toggle("hidden", !isSetup);
    authModalTitle.textContent = isSetup ? "Choose your username" : "Sign in to ChatSphere";

    authOverlay.classList.add("open");
    authOverlay.setAttribute("aria-hidden", "false");

    if (isSetup) {
        setupUsernameInput.focus();
    }
}

function closeAuthModalDialog() {
    // If a Google user just signed in without finishing username setup, sign them out cleanly so no half-account remains
    if (currentAuthUser && !currentUserProfile && !usernameSetupStep.classList.contains("hidden")) {
        logOutUser(null).catch(() => {});
    }
    authOverlay.classList.remove("open");
    authOverlay.setAttribute("aria-hidden", "true");

    if (!currentUserProfile && !currentAuthUser && pendingInviteRoomCode && chatMode !== "room") {
        openInviteJoinModal(pendingInviteRoomCode);
    }
}

function setAuthFormMode(mode) {
    authMode = mode;
    const isSignUp = mode === "signup";
    authModeSignIn.classList.toggle("active", !isSignUp);
    authModeSignIn.setAttribute("aria-selected", String(!isSignUp));
    authModeSignUp.classList.toggle("active", isSignUp);
    authModeSignUp.setAttribute("aria-selected", String(isSignUp));

    authDisplayNameField.classList.toggle("hidden", !isSignUp);
    authPassword.setAttribute("autocomplete", isSignUp ? "new-password" : "current-password");
    authSubmitLabel.textContent = isSignUp ? "Create Account" : "Sign in with Username";
    clearAuthErrors();
}

openAuthModalBtn.addEventListener("click", () => openAuthModal("main"));
dmSignInCta.addEventListener("click", () => openAuthModal("main"));
closeAuthModal.addEventListener("click", closeAuthModalDialog);

authOverlay.addEventListener("click", (event) => {
    if (event.target === authOverlay) {
        closeAuthModalDialog();
    }
});

authModeSignIn.addEventListener("click", () => setAuthFormMode("signin"));
authModeSignUp.addEventListener("click", () => setAuthFormMode("signup"));

googleSignInBtn.addEventListener("click", async () => {
    if (!firebaseReady) {
        showSnackbar("Connecting to authentication service...");
        return;
    }
    clearAuthErrors();
    googleSignInBtn.disabled = true;
    try {
        const result = await signInWithGooglePopup();
        const existingProfile = await getUserProfile(result.user.uid);
        if (existingProfile) {
            currentUserProfile = existingProfile;
            await onSignedInProfileReady(existingProfile);
            closeAuthModalDialog();
            showSnackbar(`Signed in as @${existingProfile.username}`);
        } else {
            setupUsernameInput.value = suggestUsernameFromUser(result.user);
            setupDisplayNameInput.value = (result.user.displayName || "").slice(0, 40);
            openAuthModal("setup");
        }
    } catch (error) {
        const code = error && error.code ? error.code : "";
        if (code === "auth/unauthorized-domain") {
            const host = window.location.hostname;
            authFormError.textContent = `Domain "${host}" is not authorized for Google Sign-In yet.`;
            const settingsUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/settings`;
            authConsoleHelp.textContent = "";
            authConsoleHelp.append(
                "Add ",
                Object.assign(document.createElement("strong"), { textContent: host }),
                " under Authorized domains in ",
                Object.assign(document.createElement("a"), {
                    href: settingsUrl,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    textContent: "Firebase Console → Authentication → Settings"
                }),
                "."
            );
            authConsoleHelp.classList.remove("hidden");
        } else if (code !== "auth/popup-closed-by-user") {
            authFormError.textContent = formatAuthErrorMessage(error);
        }
    } finally {
        googleSignInBtn.disabled = false;
    }
});

usernamePasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!firebaseReady) return;
    clearAuthErrors();

    const usernameVal = normalizeUsername(authUsername.value);
    const passwordVal = authPassword.value;
    const displayNameVal = authDisplayName.value.trim();

    if (!isValidUsernameFormat(usernameVal)) {
        authFormError.textContent = "Username must be 3–20 characters (letters, numbers, underscores).";
        authUsername.focus();
        return;
    }
    if (!passwordVal || passwordVal.length < 6) {
        authFormError.textContent = "Password must be at least 6 characters.";
        authPassword.focus();
        return;
    }

    const submitBtn = document.getElementById("authSubmitBtn");
    submitBtn.disabled = true;

    try {
        if (authMode === "signup") {
            isCompletingSignUp = true;
            try {
                const { profile } = await signUpWithUsernamePassword(usernameVal, passwordVal, displayNameVal);
                currentUserProfile = profile;
                await onSignedInProfileReady(profile);
                authOverlay.classList.remove("open");
                authOverlay.setAttribute("aria-hidden", "true");
                usernamePasswordForm.reset();
                showSnackbar(`Account created: @${profile.username}`);
            } finally {
                isCompletingSignUp = false;
            }
        } else {
            const cred = await signInWithUsernamePassword(usernameVal, passwordVal);
            const profile = await getUserProfile(cred.user.uid);
            if (profile) {
                currentUserProfile = profile;
                await onSignedInProfileReady(profile);
                authOverlay.classList.remove("open");
                authOverlay.setAttribute("aria-hidden", "true");
                usernamePasswordForm.reset();
                showSnackbar(`Welcome back, @${profile.username}`);
            } else {
                setupUsernameInput.value = usernameVal;
                setupDisplayNameInput.value = usernameVal;
                openAuthModal("setup");
            }
        }
    } catch (error) {
        const code = error && error.code ? error.code : "";
        if (code === "auth/operation-not-allowed") {
            authFormError.textContent = "Username & password sign-in needs Email/Password enabled in Firebase Console.";
            const consoleUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/providers`;
            authConsoleHelp.innerHTML = `Enable <strong>Email/Password</strong> in <a href="${consoleUrl}" target="_blank" rel="noopener noreferrer">Firebase Console → Authentication → Sign-in method</a>, or use <strong>Continue with Google</strong> right now.`;
            authConsoleHelp.classList.remove("hidden");
        } else {
            authFormError.textContent = formatAuthErrorMessage(error);
        }
    } finally {
        submitBtn.disabled = false;
    }
});

usernameSetupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentAuthUser) return;
    setupUsernameError.textContent = "";

    const chosenUsername = normalizeUsername(setupUsernameInput.value);
    const chosenDisplay = setupDisplayNameInput.value.trim() || chosenUsername;

    if (!isValidUsernameFormat(chosenUsername)) {
        setupUsernameError.textContent = "Use 3–20 characters: letters, numbers, or underscores only.";
        setupUsernameInput.focus();
        return;
    }

    const submitBtn = document.getElementById("setupUsernameSubmit");
    submitBtn.disabled = true;

    try {
        const isPasswordProvider = currentAuthUser.providerData.some((p) => p.providerId === "password");
        const initialGooglePhoto =
            currentAuthUser.photoURL && currentAuthUser.photoURL.startsWith("https://")
                ? currentAuthUser.photoURL
                : "";
        const profile = await registerUserProfileAtomic({
            uid: currentAuthUser.uid,
            username: chosenUsername,
            displayName: chosenDisplay,
            email: currentAuthUser.email || "",
            authMethod: isPasswordProvider ? "password" : "google",
            photoUrl: initialGooglePhoto
        });
        currentUserProfile = profile;
        await onSignedInProfileReady(profile);
        authOverlay.classList.remove("open");
        authOverlay.setAttribute("aria-hidden", "true");
        showSnackbar(`Username @${profile.username} reserved`);
    } catch (error) {
        setupUsernameError.textContent = formatAuthErrorMessage(error);
    } finally {
        submitBtn.disabled = false;
    }
});

async function performSignOut() {
    closeSettingsModalDialog();
    closeUserProfileViewer();
    const prevLower = currentUserProfile ? currentUserProfile.usernameLower : null;
    if (chatMode) {
        leaveChat();
    }
    try {
        await logOutUser(prevLower);
        showSnackbar("Signed out");
    } catch (error) {
        console.error("Sign out error:", error);
        showSnackbar("Could not sign out");
    }
}

if (signOutBtn) signOutBtn.addEventListener("click", performSignOut);
if (settingsSignOutBtn) settingsSignOutBtn.addEventListener("click", performSignOut);

function formatAuthErrorMessage(error) {
    const code = error && error.code ? error.code : "";
    switch (code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "Invalid username or password.";
        case "auth/email-already-in-use":
            return "That username is already registered. Try signing in instead.";
        case "auth/weak-password":
            return "Password must be at least 6 characters.";
        case "auth/popup-blocked":
            return "Popup was blocked by your browser. Please allow popups and try again.";
        default: {
            const msg = error instanceof Error ? error.message : String(error || "");
            if (msg.includes("Missing or insufficient permissions")) {
                return "Database permission denied. Publish firestore.rules in your Firebase Console → Firestore → Rules.";
            }
            return msg || "Authentication failed.";
        }
    }
}


// =========================
// UNIFIED SETTINGS MODAL (PROFILE, APPEARANCE, PRIVACY, ACCOUNT)
// =========================

function setSettingsTab(tab) {
    const isProfile = tab === "profile";
    if (settingsTabProfile) {
        settingsTabProfile.classList.toggle("active", isProfile);
        settingsTabProfile.setAttribute("aria-selected", String(isProfile));
    }
    if (settingsTabPreferences) {
        settingsTabPreferences.classList.toggle("active", !isProfile);
        settingsTabPreferences.setAttribute("aria-selected", String(!isProfile));
    }
    if (settingsProfilePanel) settingsProfilePanel.classList.toggle("hidden", !isProfile);
    if (settingsPreferencesPanel) settingsPreferencesPanel.classList.toggle("hidden", isProfile);
}

function updateProfilePreviewUI() {
    const previewName = profileDisplayName.value.trim() || profileUsername.value.trim() || (currentUserProfile ? currentUserProfile.username : "User");
    renderAvatar(profileAvatarPreview, {
        photoUrl: draftProfilePhotoUrl,
        name: previewName
    });
    removeProfilePhotoBtn.classList.toggle("hidden", !draftProfilePhotoUrl);
}

function updateBioCounter() {
    const len = profileBio.value.length;
    profileBioCount.textContent = `${len} / ${MAX_BIO_LENGTH}`;
}

function updateDiscoverableSwitchUI(isDiscoverable) {
    currentUserDiscoverable = Boolean(isDiscoverable);
    if (settingsDiscoverableToggle) {
        settingsDiscoverableToggle.setAttribute("aria-checked", String(currentUserDiscoverable));
    }
}

async function openSettingsModal(initialTab = "profile") {
    if (!currentUserProfile || !settingsOverlay) return;
    profileFormError.textContent = "";
    setSettingsTab(initialTab);

    draftProfilePhotoUrl = currentUserProfile.photoUrl || "";
    profilePhotoUrl.value = draftProfilePhotoUrl.startsWith("https://") ? draftProfilePhotoUrl : "";
    profilePhotoFile.value = "";
    profileUsername.value = currentUserProfile.username || "";
    profileDisplayName.value = currentUserProfile.displayName || "";
    profileBio.value = currentUserProfile.bio || "";
    profileSocialLink.value = currentUserProfile.socialLink || "";

    if (currentUserProfile.authMethod === "password" && currentAuthUser && currentAuthUser.email) {
        const loginHandle = currentAuthUser.email.split("@")[0];
        profilePasswordLoginNote.textContent = `Changing your username updates your public @handle everywhere. When signing in with your password, continue entering @${loginHandle}.`;
        profilePasswordLoginNote.classList.remove("hidden");
    } else {
        profilePasswordLoginNote.textContent = "";
        profilePasswordLoginNote.classList.add("hidden");
    }

    if (settingsAccountMeta) {
        const providerLabel = currentUserProfile.authMethod === "password" ? "Username & Password" : "Google Account";
        settingsAccountMeta.textContent = `Signed in as @${currentUserProfile.username} · ${providerLabel}`;
    }

    updateProfilePreviewUI();
    updateBioCounter();
    updateDiscoverableSwitchUI(currentUserDiscoverable);

    settingsOverlay.classList.add("open");
    settingsOverlay.setAttribute("aria-hidden", "false");

    // Sync live discoverable flag from public registry
    getUsernameEntry(currentUserProfile.usernameLower)
        .then((entry) => {
            if (entry && typeof entry.discoverable === "boolean") {
                updateDiscoverableSwitchUI(entry.discoverable);
            }
        })
        .catch(() => {});
}

function closeSettingsModalDialog() {
    if (!settingsOverlay) return;
    settingsOverlay.classList.remove("open");
    settingsOverlay.setAttribute("aria-hidden", "true");
}

if (openSettingsBtn) openSettingsBtn.addEventListener("click", () => openSettingsModal("profile"));
if (openProfileBtn) openProfileBtn.addEventListener("click", () => openSettingsModal("profile"));
if (roomEditProfileBtn) roomEditProfileBtn.addEventListener("click", () => openSettingsModal("profile"));
if (closeSettingsModal) closeSettingsModal.addEventListener("click", closeSettingsModalDialog);
if (cancelProfileBtn) cancelProfileBtn.addEventListener("click", closeSettingsModalDialog);
if (settingsTabProfile) settingsTabProfile.addEventListener("click", () => setSettingsTab("profile"));
if (settingsTabPreferences) settingsTabPreferences.addEventListener("click", () => setSettingsTab("preferences"));

if (settingsOverlay) {
    settingsOverlay.addEventListener("click", (event) => {
        if (event.target === settingsOverlay) {
            closeSettingsModalDialog();
        }
    });
}

if (settingsThemeDark) {
    settingsThemeDark.addEventListener("click", () => {
        applyTheme("dark");
        localStorage.setItem(THEME_STORAGE_KEY, "dark");
    });
}

if (settingsThemeLight) {
    settingsThemeLight.addEventListener("click", () => {
        applyTheme("light");
        localStorage.setItem(THEME_STORAGE_KEY, "light");
    });
}

if (settingsDiscoverableToggle) {
    settingsDiscoverableToggle.addEventListener("click", async () => {
        if (!currentUserProfile || !firebaseReady) return;
        const nextVal = !currentUserDiscoverable;
        settingsDiscoverableToggle.disabled = true;
        updateDiscoverableSwitchUI(nextVal);
        try {
            await setUserDiscoverable(currentUserProfile.usernameLower, nextVal);
            showSnackbar(nextVal ? "Discoverable in username search" : "Hidden from username search");
        } catch (err) {
            updateDiscoverableSwitchUI(!nextVal);
            console.error("Failed updating discoverable preference:", err);
            showSnackbar("Could not update privacy setting");
        } finally {
            settingsDiscoverableToggle.disabled = false;
        }
    });
}

if (uploadProfilePhotoBtn && profilePhotoFile) {
    uploadProfilePhotoBtn.addEventListener("click", () => {
        profilePhotoFile.click();
    });

    profilePhotoFile.addEventListener("change", async () => {
        const file = profilePhotoFile.files && profilePhotoFile.files[0];
        if (!file) return;
        profileFormError.textContent = "";
        uploadProfilePhotoBtn.disabled = true;
        try {
            const compressed = await compressImageFileToDataUrl(file);
            draftProfilePhotoUrl = compressed;
            profilePhotoUrl.value = "";
            updateProfilePreviewUI();
        } catch (err) {
            profileFormError.textContent = err instanceof Error ? err.message : "Could not process image.";
        } finally {
            uploadProfilePhotoBtn.disabled = false;
            profilePhotoFile.value = "";
        }
    });
}

if (removeProfilePhotoBtn) {
    removeProfilePhotoBtn.addEventListener("click", () => {
        draftProfilePhotoUrl = "";
        profilePhotoUrl.value = "";
        profilePhotoFile.value = "";
        profileFormError.textContent = "";
        updateProfilePreviewUI();
    });
}

if (profilePhotoUrl) {
    profilePhotoUrl.addEventListener("input", () => {
        draftProfilePhotoUrl = profilePhotoUrl.value.trim();
        profileFormError.textContent = "";
        updateProfilePreviewUI();
    });
}

if (profileDisplayName) profileDisplayName.addEventListener("input", updateProfilePreviewUI);
if (profileUsername) profileUsername.addEventListener("input", updateProfilePreviewUI);
if (profileBio) profileBio.addEventListener("input", updateBioCounter);

if (profileForm) {
    profileForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!currentUserProfile || !firebaseReady) return;
        profileFormError.textContent = "";

        const nextUsername = normalizeUsername(profileUsername.value);
        const nextDisplayName = profileDisplayName.value.trim();
        const nextPhotoUrl = draftProfilePhotoUrl.trim();
        const nextBio = profileBio.value.trim();
        const normalizedSocial = normalizeOptionalSocialLink(profileSocialLink.value);

        if (!isValidUsernameFormat(nextUsername)) {
            profileFormError.textContent = "Username must be 3–20 characters (letters, numbers, or underscores).";
            profileUsername.focus();
            return;
        }
        if (nextPhotoUrl && !isValidPhotoUrl(nextPhotoUrl)) {
            profileFormError.textContent = "Profile photo URL must start with https:// (or upload an image).";
            profilePhotoUrl.focus();
            return;
        }
        if (normalizedSocial && !isValidSocialLink(normalizedSocial)) {
            profileFormError.textContent = "Social link must be a valid https:// or http:// URL.";
            profileSocialLink.focus();
            return;
        }

        saveProfileBtn.disabled = true;
        const previousUsername = currentUserProfile.username;

        try {
            const updated = await updateUserProfile({
                currentProfile: currentUserProfile,
                newUsername: nextUsername,
                displayName: nextDisplayName || nextUsername,
                photoUrl: nextPhotoUrl,
                bio: nextBio,
                socialLink: normalizedSocial,
                dmThreads: latestDmThreads
            });

            currentUserProfile = updated;
            updateCachedPublicProfile({ ...updated, isOnline: true });
            renderAuthStateUI();
            renderDmInbox();
            closeSettingsModalDialog();

            if (updated.username !== previousUsername) {
                showSnackbar(`Profile updated · now @${updated.username}`);
            } else {
                showSnackbar("Profile updated");
            }
        } catch (error) {
            profileFormError.textContent = formatAuthErrorMessage(error);
        } finally {
            saveProfileBtn.disabled = false;
        }
    });
}


// =========================
// PUBLIC USER PROFILE VIEWER MODAL
// =========================

function renderViewerContent(entry) {
    if (!entry) return;
    const isGuest = Boolean(entry.isGuest);
    const username = entry.username || "user";
    const displayName = entry.displayName || username;
    const isSelf = Boolean(!isGuest && currentUserProfile && entry.uid && entry.uid === currentUserProfile.uid);
    const isOnline = Boolean(entry.isOnline);

    renderAvatar(viewerAvatar, {
        photoUrl: isGuest ? "" : (entry.photoUrl || ""),
        name: displayName
    });
    viewerDisplayName.textContent = displayName;
    viewerUsername.textContent = isGuest ? "Temporary guest" : `@${username}`;

    if (viewerPresence) {
        const dot = viewerPresence.querySelector(".status-dot");
        const textEl = viewerPresence.querySelector(".status-text");
        if (dot) dot.className = `status-dot ${isOnline ? "connected" : "disconnected"}`;
        if (textEl) {
            if (isGuest) textEl.textContent = isOnline ? "Active in room" : "Guest";
            else if (isOnline) textEl.textContent = "Online";
            else if (entry.lastSeen) textEl.textContent = `Last seen ${formatTime(entry.lastSeen)}`;
            else textEl.textContent = "Offline";
        }
    }

    const cleanBio = isGuest ? "" : String(entry.bio || "").trim();
    if (isGuest) {
        viewerBio.textContent = "Temporary guest user — not signed in to a ChatSphere account.";
        viewerBio.classList.add("is-empty");
    } else if (cleanBio) {
        viewerBio.textContent = cleanBio;
        viewerBio.classList.remove("is-empty");
    } else {
        viewerBio.textContent = "No bio added yet.";
        viewerBio.classList.add("is-empty");
    }

    const cleanSocial = isGuest ? "" : String(entry.socialLink || "").trim();
    if (cleanSocial && isValidSocialLink(cleanSocial)) {
        applySafeSocialLink(viewerSocialLink, viewerSocialLabel, cleanSocial);
        viewerSocialBlock.classList.remove("hidden");
    } else {
        applySafeSocialLink(viewerSocialLink, viewerSocialLabel, "");
        viewerSocialBlock.classList.add("hidden");
    }

    const alreadyInDmWithUser = Boolean(
        chatMode === "dm" && activeDm && entry.uid && activeDm.otherUid === entry.uid
    );
    const canMessage = Boolean(!isGuest && currentUserProfile && entry.uid && !isSelf && !alreadyInDmWithUser);
    viewerMessageBtn.classList.toggle("hidden", !canMessage);
    viewerEditSelfBtn.classList.toggle("hidden", !isSelf);
}

async function openUserProfileViewer(target) {
    if (!userProfileOverlay || !target) return;

    let initial;
    if (typeof target === "string") {
        const clean = target.replace(/^@/, "");
        const cached = getCachedPublicProfileSync(clean);
        initial = cached ? { ...cached } : { username: clean, displayName: clean };
    } else {
        initial = { ...target };
        if (!initial.isGuest && initial.username && !initial.uid) {
            const cached = getCachedPublicProfileSync(initial.username);
            if (cached) {
                initial = { ...cached, ...initial, photoUrl: initial.photoUrl || cached.photoUrl, bio: initial.bio || cached.bio, socialLink: initial.socialLink || cached.socialLink, uid: cached.uid };
            }
        }
    }

    if (!initial.username) return;
    viewerCurrentEntry = initial;
    renderViewerContent(initial);

    userProfileOverlay.classList.add("open");
    userProfileOverlay.setAttribute("aria-hidden", "false");

    if (initial.isGuest || !firebaseReady || !isValidUsernameFormat(initial.username)) return;

    try {
        const fresh = await fetchCachedPublicProfile(initial.username, true);
        if (fresh && viewerCurrentEntry && viewerCurrentEntry.username && viewerCurrentEntry.username.toLowerCase() === initial.username.toLowerCase()) {
            viewerCurrentEntry = fresh;
            renderViewerContent(fresh);
        }
    } catch (err) {
        console.warn("Could not fetch user profile details:", err);
    }
}

function closeUserProfileViewer() {
    if (!userProfileOverlay) return;
    userProfileOverlay.classList.remove("open");
    userProfileOverlay.setAttribute("aria-hidden", "true");
    viewerCurrentEntry = null;
}

if (wsSelfProfileBtn) {
    wsSelfProfileBtn.addEventListener("click", () => {
        if (currentUserProfile) {
            openUserProfileViewer({
                ...currentUserProfile,
                isOnline: true
            });
        }
    });
}

if (closeUserProfile) closeUserProfile.addEventListener("click", closeUserProfileViewer);
if (userProfileOverlay) {
    userProfileOverlay.addEventListener("click", (event) => {
        if (event.target === userProfileOverlay) closeUserProfileViewer();
    });
}

if (viewerEditSelfBtn) {
    viewerEditSelfBtn.addEventListener("click", () => {
        closeUserProfileViewer();
        openSettingsModal("profile");
    });
}

if (viewerMessageBtn) {
    viewerMessageBtn.addEventListener("click", async () => {
        if (!currentUserProfile || !viewerCurrentEntry || !viewerCurrentEntry.uid) return;
        viewerMessageBtn.disabled = true;
        try {
            const targetEntry = viewerCurrentEntry;
            const dmDoc = await ensureDirectConversation(currentUserProfile, targetEntry);
            closeUserProfileViewer();
            openDirectMessageChat({
                dmId: dmDoc.id,
                otherUid: targetEntry.uid,
                otherUsername: targetEntry.username,
                otherDisplayName: targetEntry.displayName || targetEntry.username,
                otherPhotoUrl: targetEntry.photoUrl || "",
                otherBio: targetEntry.bio || "",
                otherSocialLink: targetEntry.socialLink || ""
            });
        } catch (err) {
            console.error("Failed opening DM from profile viewer:", err);
            showSnackbar("Could not open direct message");
        } finally {
            viewerMessageBtn.disabled = false;
        }
    });
}


// =========================
// AUTH STATE & WORKSPACE SWITCHING
// =========================

function syncWorkspaceRightPaneUI() {
    if (!workspaceScreen || !isSignedInWorkspace()) return;
    const hasActiveChat = chatMode === "dm" || chatMode === "room" || chatMode === "group";

    wsEmptyState.classList.toggle("hidden", hasActiveChat);
    wsChatView.classList.toggle("hidden", !hasActiveChat);
    workspaceScreen.classList.toggle("mobile-chat-open", hasActiveChat);

    if (hasActiveChat) {
        const isDm = chatMode === "dm";
        const isRoom = chatMode === "room";
        const isGroup = chatMode === "group";

        wsPeerHeaderBtn.classList.toggle("hidden", !isDm);
        if (wsGroupHeaderBtn) wsGroupHeaderBtn.classList.toggle("hidden", !isGroup);
        wsRoomHeaderInfo.classList.toggle("hidden", !isRoom);

        if (wsClearDmBtn) wsClearDmBtn.classList.toggle("hidden", !isDm);
        if (wsShareGroupBtn) wsShareGroupBtn.classList.toggle("hidden", !isGroup);
        if (wsShareRoomBtn) wsShareRoomBtn.classList.toggle("hidden", !isRoom);
        wsCopyRoomCodeBtn.classList.toggle("hidden", !isRoom);
    }
}

function renderAuthStateUI() {
    const signedIn = Boolean(currentUserProfile);

    // Toggle between Guest Landing/Chat vs Signed-In Split-Pane Workspace
    if (signedIn) {
        connectionScreen.classList.add("hidden");
        connectionScreen.style.display = "";
        chatScreen.style.display = "none";
        workspaceScreen.classList.remove("hidden");
        document.body.classList.add("workspace-active");
        document.body.classList.remove("chat-active");

        const displayLabel = currentUserProfile.displayName || currentUserProfile.username;
        if (wsSelfHandle) wsSelfHandle.textContent = `@${currentUserProfile.username}`;
        renderAvatar(wsSelfAvatar, {
            photoUrl: currentUserProfile.photoUrl,
            name: displayLabel
        });

        // Keep legacy home elements synced safely
        if (topbarDisplayName) topbarDisplayName.textContent = displayLabel;
        if (topbarUsername) topbarUsername.textContent = `@${currentUserProfile.username}`;
        if (signedInRoomHandle) signedInRoomHandle.textContent = `@${currentUserProfile.username}`;
        renderAvatar(topbarAvatar, { photoUrl: currentUserProfile.photoUrl, name: displayLabel });
        renderAvatar(roomBannerAvatar, { photoUrl: currentUserProfile.photoUrl, name: displayLabel });

        syncWorkspaceRightPaneUI();
    } else {
        workspaceScreen.classList.add("hidden");
        workspaceScreen.classList.remove("mobile-chat-open");
        document.body.classList.remove("workspace-active");

        if (chatMode !== "room") {
            connectionScreen.classList.remove("hidden");
            connectionScreen.style.display = "block";
            chatScreen.style.display = "none";
        }

        openAuthModalBtn.classList.remove("hidden");
        topbarUserArea.classList.add("hidden");
        guestIdentityBlock.classList.remove("hidden");
        signedInRoomNote.classList.add("hidden");
        dmGuestPrompt.classList.remove("hidden");
        dmAuthContent.classList.add("hidden");

        savedRoomsBlock.classList.add("hidden");
        savedRoomsList.innerHTML = "";
        if (wsSavedRoomsBlock) wsSavedRoomsBlock.classList.add("hidden");
        if (wsSavedRoomsList) wsSavedRoomsList.innerHTML = "";
        closeWsSearchOverlay();
        if (wsDmInboxList) {
            wsDmInboxList.innerHTML = '<p class="empty-hint">No direct messages yet. Tap Search above to find people and start chatting.</p>';
        }
        if (wsGroupsList) {
            wsGroupsList.innerHTML = '<p class="empty-hint">No groups yet. Tap the + button below to create or explore permanent groups.</p>';
        }
        dmSearchResults.innerHTML = "";
        dmSearchResults.classList.add("hidden");
        dmInboxList.innerHTML = '<p class="empty-hint">No direct messages yet. Search a username above to begin.</p>';
    }
}

async function refreshSavedRoomsUI() {
    if (!currentUserProfile) return;
    try {
        const rooms = await loadSavedRooms(currentUserProfile.uid);
        const targets = [
            { block: wsSavedRoomsBlock, list: wsSavedRoomsList },
            { block: savedRoomsBlock, list: savedRoomsList }
        ];

        targets.forEach(({ block, list }) => {
            if (!block || !list) return;
            if (!rooms.length) {
                block.classList.add("hidden");
                list.innerHTML = "";
                return;
            }
            block.classList.remove("hidden");
            list.innerHTML = "";

            rooms.forEach((room) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "saved-room-row";

                const codeSpan = document.createElement("span");
                codeSpan.className = "saved-room-code";
                codeSpan.textContent = room.roomCode;

                const previewSpan = document.createElement("span");
                previewSpan.className = "saved-room-preview";
                previewSpan.textContent = room.lastMessageText || "Saved room";

                btn.appendChild(codeSpan);
                btn.appendChild(previewSpan);
                btn.addEventListener("click", () => {
                    openRoomChat(room.roomCode);
                });
                list.appendChild(btn);
            });
        });
    } catch (error) {
        console.error("Failed loading saved rooms:", error);
    }
}

function cleanupDmInboxSubscriptions() {
    if (dmInboxUnsubscribe) {
        dmInboxUnsubscribe();
        dmInboxUnsubscribe = null;
    }
    if (myGroupsUnsubscribe) {
        myGroupsUnsubscribe();
        myGroupsUnsubscribe = null;
    }
    dmInboxPresenceMap.forEach((entry) => entry.unsub());
    dmInboxPresenceMap.clear();
    latestDmThreads = [];
    myGroupsList = [];
}

async function onSignedInProfileReady(profile) {
    renderAuthStateUI();

    try {
        await setUserOnlineStatus(profile.usernameLower, true);
    } catch (err) {
        console.warn("Presence update failed:", err);
    }

    refreshSavedRoomsUI();

    cleanupDmInboxSubscriptions();
    dmInboxUnsubscribe = subscribeDmInbox(profile.uid, (threads) => {
        latestDmThreads = threads;
        syncInboxPresenceListeners(threads);
        renderDmInbox();
    });

    myGroupsUnsubscribe = subscribeMyGroups(profile.uid, (groups) => {
        myGroupsList = groups;
        renderGroupsSidebar();
    });

    if (pendingInviteRoomCode) {
        const invitedCode = pendingInviteRoomCode;
        pendingInviteRoomCode = null;
        closeInviteJoinModal(false);
        clearInviteParamFromUrl();
        await openRoomChat(invitedCode);
        showSnackbar(`Joined room ${invitedCode}`);
    } else if (pendingInviteGroupId) {
        const invitedGroupId = pendingInviteGroupId;
        await openGroupInviteModal(invitedGroupId);
    }
}

function syncInboxPresenceListeners(threads) {
    if (!currentUserProfile) return;
    const needed = new Set();

    threads.forEach((thread) => {
        const otherUsername = thread.participantA === currentUserProfile.uid ? thread.usernameB : thread.usernameA;
        if (otherUsername) needed.add(otherUsername.toLowerCase());
    });

    // Unsubscribe removed threads
    for (const [key, entry] of dmInboxPresenceMap.entries()) {
        if (!needed.has(key)) {
            entry.unsub();
            dmInboxPresenceMap.delete(key);
        }
    }

    // Subscribe new peers
    needed.forEach((usernameLower) => {
        if (dmInboxPresenceMap.has(usernameLower)) return;
        const entry = { data: null, unsub: () => {} };
        entry.unsub = subscribeUserPresence(usernameLower, (presenceData) => {
            entry.data = presenceData;
            renderDmInbox();
        });
        dmInboxPresenceMap.set(usernameLower, entry);
    });
}

function renderDmInbox() {
    if (!currentUserProfile) return;
    const container = wsDmInboxList || dmInboxList;
    if (!container) return;
    container.innerHTML = "";

    if (!latestDmThreads.length) {
        const empty = document.createElement("p");
        empty.className = "empty-hint";
        empty.textContent = "No direct messages yet. Search a username above to start chatting.";
        container.appendChild(empty);
        return;
    }

    latestDmThreads.forEach((thread) => {
        const isA = thread.participantA === currentUserProfile.uid;
        const otherUid = isA ? thread.participantB : thread.participantA;
        const otherUsername = isA ? thread.usernameB : thread.usernameA;
        const presenceEntry = dmInboxPresenceMap.get(otherUsername.toLowerCase());
        const peerData = presenceEntry ? presenceEntry.data : null;
        const isOnline = Boolean(peerData && peerData.isOnline);
        const displayName = (peerData && peerData.displayName) || otherUsername;
        const photoUrl = (peerData && peerData.photoUrl) || "";
        const bio = (peerData && peerData.bio) || "";
        const socialLink = (peerData && peerData.socialLink) || "";

        const rowBtn = document.createElement("button");
        rowBtn.type = "button";
        const isActive = chatMode === "dm" && activeDm && activeDm.id === thread.id;
        rowBtn.className = isActive ? "dm-thread-row active" : "dm-thread-row";

        const avatarEl = document.createElement("span");
        avatarEl.className = "avatar avatar-md";
        avatarEl.setAttribute("aria-hidden", "true");
        renderAvatar(avatarEl, { photoUrl, name: displayName });

        const info = document.createElement("div");
        info.className = "dm-row-info";

        const top = document.createElement("div");
        top.className = "dm-row-top";

        const dot = document.createElement("span");
        dot.className = `status-dot ${isOnline ? "connected" : "disconnected"}`;
        dot.setAttribute("aria-hidden", "true");

        const handle = document.createElement("span");
        handle.className = displayName !== otherUsername ? "dm-display-primary" : "dm-handle";
        handle.textContent = displayName !== otherUsername ? displayName : `@${otherUsername}`;

        const presenceText = document.createElement("span");
        presenceText.className = "dm-presence-label";
        presenceText.textContent = isOnline ? "Online" : "Offline";

        top.appendChild(dot);
        top.appendChild(handle);
        if (displayName !== otherUsername) {
            const subHandle = document.createElement("span");
            subHandle.className = "dm-handle-secondary";
            subHandle.textContent = `@${otherUsername}`;
            top.appendChild(subHandle);
        }
        top.appendChild(presenceText);

        const preview = document.createElement("div");
        preview.className = "dm-preview";

        if (thread.lastMessageSenderId === currentUserProfile.uid && thread.lastMessageStatus) {
            preview.appendChild(createTickSvg(thread.lastMessageStatus));
        }

        const previewText = document.createElement("span");
        previewText.className = "dm-preview-text";
        previewText.textContent = thread.lastMessageText || "Start chatting...";
        preview.appendChild(previewText);

        info.appendChild(top);
        info.appendChild(preview);

        const meta = document.createElement("div");
        meta.className = "dm-row-meta";
        const timeSpan = document.createElement("span");
        timeSpan.className = "dm-time";
        timeSpan.textContent = thread.lastMessageAt ? formatTime(thread.lastMessageAt) : "";
        meta.appendChild(timeSpan);

        rowBtn.appendChild(avatarEl);
        rowBtn.appendChild(info);
        rowBtn.appendChild(meta);

        rowBtn.addEventListener("click", () => {
            openDirectMessageChat({
                dmId: thread.id,
                otherUid,
                otherUsername,
                otherDisplayName: displayName,
                otherPhotoUrl: photoUrl,
                otherBio: bio,
                otherSocialLink: socialLink
            });
        });

        container.appendChild(rowBtn);
    });
}

// Keep online presence accurate on tab visibility and page close
document.addEventListener("visibilitychange", () => {
    if (currentUserProfile) {
        setUserOnlineStatus(currentUserProfile.usernameLower, document.visibilityState === "visible").catch(() => {});
    }
    if (document.visibilityState === "visible") {
        flushPendingRoomSeenReceipts();
        flushPendingDmSeenReceipts();
        flushPendingGroupSeenReceipts();
    }
});

window.addEventListener("pagehide", () => {
    if (currentUserProfile) {
        setUserOnlineStatus(currentUserProfile.usernameLower, false).catch(() => {});
    }
    if (socket && socket.readyState === WebSocket.OPEN) {
        intentionalClose = true;
        socket.close();
    }
});


// =========================
// DM USERNAME SEARCH (DEDICATED SEARCH POPUP)
// =========================

let wsSearchDebounceTimer = null;

function renderWsSearchIdleState() {
    if (!wsDmSearchResults) return;
    wsDmSearchResults.classList.remove("hidden");
    wsDmSearchResults.innerHTML = `
        <div class="ws-search-idle">
            <svg class="ws-search-idle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
            </svg>
            <p class="ws-search-idle-title">Find people on ChatSphere</p>
            <p class="ws-search-idle-desc">Search any registered @username to view their profile or start a direct message.</p>
        </div>
    `;
}

function syncWsSearchClearButton() {
    if (!wsSearchClearBtn || !wsDmSearchInput) return;
    wsSearchClearBtn.classList.toggle("hidden", !wsDmSearchInput.value.trim());
}

function openWsSearchOverlay() {
    if (!wsSearchOverlay) return;
    if (!currentUserProfile) {
        openAuthModal("main");
        return;
    }
    wsSearchOverlay.classList.add("open");
    wsSearchOverlay.setAttribute("aria-hidden", "false");
    syncWsSearchClearButton();
    if (wsDmSearchInput && !wsDmSearchInput.value.trim()) {
        renderWsSearchIdleState();
    }
    setTimeout(() => {
        if (wsDmSearchInput) wsDmSearchInput.focus();
    }, 60);
}

function closeWsSearchOverlay() {
    clearTimeout(wsSearchDebounceTimer);
    if (!wsSearchOverlay) return;
    wsSearchOverlay.classList.remove("open");
    wsSearchOverlay.setAttribute("aria-hidden", "true");
    if (wsDmSearchInput) {
        wsDmSearchInput.value = "";
        wsDmSearchInput.blur();
    }
    syncWsSearchClearButton();
    renderWsSearchIdleState();
}

async function runUsernameSearch(inputEl = wsDmSearchInput, resultsEl = wsDmSearchResults, btnEl = wsDmSearchBtn) {
    if (!currentUserProfile) {
        openAuthModal("main");
        return;
    }
    if (!inputEl || !resultsEl) return;
    const term = inputEl.value.trim();
    if (btnEl) btnEl.disabled = true;

    try {
        const users = await searchRegisteredUsers(term, currentUserProfile.uid);
        resultsEl.innerHTML = "";
        resultsEl.classList.remove("hidden");

        if (!users.length) {
            const empty = document.createElement("p");
            empty.className = "empty-hint";
            empty.textContent = term
                ? `No registered users found matching "${term}".`
                : "No other registered users yet.";
            resultsEl.appendChild(empty);
            return;
        }

        users.forEach((userEntry) => {
            const row = document.createElement("div");
            row.className = "dm-user-row";

            const identityBtn = document.createElement("button");
            identityBtn.type = "button";
            identityBtn.className = "dm-user-identity-btn";
            identityBtn.title = `View @${userEntry.username}'s profile`;
            identityBtn.addEventListener("click", () => {
                openUserProfileViewer(userEntry);
            });

            const avatarEl = document.createElement("span");
            avatarEl.className = "avatar avatar-md";
            avatarEl.setAttribute("aria-hidden", "true");
            renderAvatar(avatarEl, {
                photoUrl: userEntry.photoUrl || "",
                name: userEntry.displayName || userEntry.username
            });

            const info = document.createElement("div");
            info.className = "dm-row-info";

            const top = document.createElement("div");
            top.className = "dm-row-top";

            const dot = document.createElement("span");
            dot.className = `status-dot ${userEntry.isOnline ? "connected" : "disconnected"}`;
            dot.setAttribute("aria-hidden", "true");

            const displayText = userEntry.displayName || userEntry.username;
            const handle = document.createElement("span");
            handle.className = displayText !== userEntry.username ? "dm-display-primary" : "dm-handle";
            handle.textContent = displayText !== userEntry.username ? displayText : `@${userEntry.username}`;

            const statusLbl = document.createElement("span");
            statusLbl.className = "dm-presence-label";
            statusLbl.textContent = userEntry.isOnline ? "Online" : "Offline";

            top.appendChild(dot);
            top.appendChild(handle);
            if (displayText !== userEntry.username) {
                const subHandle = document.createElement("span");
                subHandle.className = "dm-handle-secondary";
                subHandle.textContent = `@${userEntry.username}`;
                top.appendChild(subHandle);
            }
            top.appendChild(statusLbl);

            const sub = document.createElement("span");
            sub.className = "dm-preview";
            sub.textContent = userEntry.bio || userEntry.displayName || `@${userEntry.username}`;

            info.appendChild(top);
            info.appendChild(sub);

            identityBtn.appendChild(avatarEl);
            identityBtn.appendChild(info);

            const actionBtn = document.createElement("button");
            actionBtn.type = "button";
            actionBtn.className = "m3-btn m3-btn-tonal-sm";
            actionBtn.textContent = "Message";
            actionBtn.addEventListener("click", async () => {
                actionBtn.disabled = true;
                try {
                    const dmDoc = await ensureDirectConversation(currentUserProfile, userEntry);
                    if (resultsEl === wsDmSearchResults) {
                        closeWsSearchOverlay();
                    } else {
                        resultsEl.classList.add("hidden");
                        inputEl.value = "";
                    }
                    openDirectMessageChat({
                        dmId: dmDoc.id,
                        otherUid: userEntry.uid,
                        otherUsername: userEntry.username,
                        otherDisplayName: userEntry.displayName || userEntry.username,
                        otherPhotoUrl: userEntry.photoUrl || "",
                        otherBio: userEntry.bio || "",
                        otherSocialLink: userEntry.socialLink || ""
                    });
                } catch (err) {
                    console.error("Failed opening DM:", err);
                    showSnackbar("Could not start direct message");
                } finally {
                    actionBtn.disabled = false;
                }
            });

            row.appendChild(identityBtn);
            row.appendChild(actionBtn);
            resultsEl.appendChild(row);
        });
    } catch (error) {
        console.error("Username search failed:", error);
        showSnackbar("Could not search usernames");
    } finally {
        if (btnEl) btnEl.disabled = false;
    }
}

if (wsOpenSearchBtn) {
    wsOpenSearchBtn.addEventListener("click", openWsSearchOverlay);
}
if (wsSearchBackBtn) {
    wsSearchBackBtn.addEventListener("click", closeWsSearchOverlay);
}
if (wsSearchClearBtn) {
    wsSearchClearBtn.addEventListener("click", () => {
        clearTimeout(wsSearchDebounceTimer);
        if (wsDmSearchInput) {
            wsDmSearchInput.value = "";
            wsDmSearchInput.focus();
        }
        syncWsSearchClearButton();
        renderWsSearchIdleState();
    });
}
if (wsDmSearchBtn) {
    wsDmSearchBtn.addEventListener("click", () => {
        clearTimeout(wsSearchDebounceTimer);
        runUsernameSearch(wsDmSearchInput, wsDmSearchResults, wsDmSearchBtn);
    });
}
if (wsDmSearchInput) {
    wsDmSearchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            clearTimeout(wsSearchDebounceTimer);
            runUsernameSearch(wsDmSearchInput, wsDmSearchResults, wsDmSearchBtn);
        }
    });
    wsDmSearchInput.addEventListener("input", () => {
        syncWsSearchClearButton();
        clearTimeout(wsSearchDebounceTimer);
        const term = wsDmSearchInput.value.trim();
        if (!term) {
            renderWsSearchIdleState();
            return;
        }
        wsSearchDebounceTimer = setTimeout(() => {
            if (wsSearchOverlay && wsSearchOverlay.classList.contains("open")) {
                runUsernameSearch(wsDmSearchInput, wsDmSearchResults, wsDmSearchBtn);
            }
        }, 280);
    });
}
if (dmSearchBtn) {
    dmSearchBtn.addEventListener("click", () => runUsernameSearch(dmSearchInput, dmSearchResults, dmSearchBtn));
}
if (dmSearchInput) {
    dmSearchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            runUsernameSearch(dmSearchInput, dmSearchResults, dmSearchBtn);
        }
    });
}


// =========================
// GUEST USERNAME VALIDATION & ROOM ENTRY
// =========================

function clearGuestError() {
    guestUsernameError.textContent = "";
    guestUsernameInput.classList.remove("has-error");
}

function showGuestError(msg) {
    guestUsernameError.textContent = msg;
    guestUsernameInput.classList.add("has-error");
    guestUsernameInput.focus();
}

function clearJoinError() {
    if (joinError) joinError.textContent = "";
    roomCode.classList.remove("has-error");
}

function showJoinError(message) {
    if (joinError) joinError.textContent = message;
    roomCode.classList.add("has-error");
    roomCode.focus();
}

guestUsernameInput.addEventListener("input", clearGuestError);
roomCode.addEventListener("input", clearJoinError);

async function resolveRoomIdentity() {
    // Signed-in user uses their verified registered username automatically
    if (currentUserProfile) {
        return {
            username: currentUserProfile.username,
            isGuest: false,
            uid: currentUserProfile.uid
        };
    }

    // Guest MUST pick a unique temporary username not owned by any registered account
    const chosen = normalizeUsername(guestUsernameInput.value);
    if (!isValidUsernameFormat(chosen)) {
        showGuestError("Choose a guest username (3–20 letters, numbers, or underscores).");
        return null;
    }

    if (firebaseReady) {
        try {
            const reservedByAccount = await isUsernameTakenByAccount(chosen);
            if (reservedByAccount) {
                showGuestError(`@${chosen} belongs to a registered account. Pick a different guest username.`);
                return null;
            }
        } catch (error) {
            console.warn("Could not verify guest username against registry:", error);
        }
    }

    clearGuestError();
    activeGuestUsername = chosen;
    return {
        username: chosen,
        isGuest: true,
        uid: null
    };
}

function generateRandomRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

createRoom.addEventListener("click", () => {
    const code = generateRandomRoomCode();
    roomCreatedByMeCode = code;
    generatedCode.textContent = code;
    roomContainer.classList.add("visible");
    clearJoinError();
});

copyCode.addEventListener("click", () => {
    const code = generatedCode.textContent.trim();
    if (!code) return;
    copyTextToClipboard(code, copyCodeLabel);
});

if (shareRoomLink) {
    shareRoomLink.addEventListener("click", () => {
        const code = generatedCode.textContent.trim();
        shareRoomInvite(code, shareRoomLinkLabel);
    });
}

if (railShareRoom) {
    railShareRoom.addEventListener("click", () => {
        if (currentRoom) shareRoomInvite(currentRoom);
    });
}

if (railCopyCode) {
    railCopyCode.addEventListener("click", () => {
        if (currentRoom) copyTextToClipboard(currentRoom);
    });
}

if (sheetShareRoom) {
    sheetShareRoom.addEventListener("click", () => {
        if (currentRoom) shareRoomInvite(currentRoom, sheetShareRoom.querySelector("span"));
    });
}

if (sheetCopyCode) {
    sheetCopyCode.addEventListener("click", () => {
        if (currentRoom) copyTextToClipboard(currentRoom, sheetCopyCode.querySelector("span"));
    });
}

if (wsShareRoomBtn) {
    wsShareRoomBtn.addEventListener("click", () => {
        if (currentRoom) shareRoomInvite(currentRoom);
    });
}

if (wsCopyRoomCodeBtn) {
    wsCopyRoomCodeBtn.addEventListener("click", () => {
        if (currentRoom) copyTextToClipboard(currentRoom);
    });
}

enterRoom.addEventListener("click", async () => {
    const code = generatedCode.textContent.trim().toUpperCase();
    if (!code) {
        showSnackbar("Generate a room code first");
        return;
    }
    await openRoomChat(code);
});

async function handleJoinRoomFrom(inputEl, errorEl) {
    const code = inputEl.value.trim().toUpperCase();
    if (!code) {
        if (errorEl) errorEl.textContent = "Please enter a room code to join.";
        inputEl.classList.add("has-error");
        inputEl.focus();
        return;
    }
    if (!/^[A-Z0-9_-]{2,12}$/.test(code)) {
        if (errorEl) errorEl.textContent = "Room codes use 2–12 letters or numbers.";
        inputEl.classList.add("has-error");
        inputEl.focus();
        return;
    }
    if (errorEl) errorEl.textContent = "";
    inputEl.classList.remove("has-error");
    await openRoomChat(code);
}

joinRoom.addEventListener("click", () => handleJoinRoomFrom(roomCode, joinError));
roomCode.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleJoinRoomFrom(roomCode, joinError);
    }
});

// Workspace Sidebar Room Controls (Signed-In)
if (wsCreateRoom) {
    wsCreateRoom.addEventListener("click", () => {
        const code = generateRandomRoomCode();
        roomCreatedByMeCode = code;
        wsGeneratedCode.textContent = code;
        wsRoomContainer.classList.add("visible");
        if (wsJoinError) wsJoinError.textContent = "";
        if (wsRoomCode) wsRoomCode.classList.remove("has-error");
    });
}

if (wsCopyCode) {
    wsCopyCode.addEventListener("click", () => {
        const code = wsGeneratedCode.textContent.trim();
        if (code) copyTextToClipboard(code, wsCopyCodeLabel);
    });
}

if (wsShareRoomLink) {
    wsShareRoomLink.addEventListener("click", () => {
        const code = wsGeneratedCode.textContent.trim();
        shareRoomInvite(code, wsShareRoomLinkLabel);
    });
}

if (wsEnterRoom) {
    wsEnterRoom.addEventListener("click", async () => {
        const code = wsGeneratedCode.textContent.trim().toUpperCase();
        if (!code) {
            showSnackbar("Generate a room code first");
            return;
        }
        await openRoomChat(code);
    });
}

if (wsJoinRoom && wsRoomCode) {
    wsJoinRoom.addEventListener("click", () => handleJoinRoomFrom(wsRoomCode, wsJoinError));
    wsRoomCode.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            handleJoinRoomFrom(wsRoomCode, wsJoinError);
        }
    });
    wsRoomCode.addEventListener("input", () => {
        if (wsJoinError) wsJoinError.textContent = "";
        wsRoomCode.classList.remove("has-error");
    });
}


// =========================
// ROOM INVITE LINK — GUEST SHOWING NAME MODAL
// =========================

function openInviteJoinModal(code) {
    if (!inviteJoinOverlay || !code) return;
    if (inviteRoomBadge) inviteRoomBadge.textContent = code;
    if (inviteJoinError) inviteJoinError.textContent = "";
    if (inviteGuestName) {
        inviteGuestName.classList.remove("has-error");
        inviteGuestName.value = "";
    }
    inviteJoinOverlay.classList.add("open");
    inviteJoinOverlay.setAttribute("aria-hidden", "false");
    setTimeout(() => {
        if (inviteGuestName) inviteGuestName.focus();
    }, 60);
}

function closeInviteJoinModal(clearPending = false) {
    if (!inviteJoinOverlay) return;
    inviteJoinOverlay.classList.remove("open");
    inviteJoinOverlay.setAttribute("aria-hidden", "true");
    if (clearPending) {
        pendingInviteRoomCode = null;
        clearInviteParamFromUrl();
    }
}

if (closeInviteJoin) {
    closeInviteJoin.addEventListener("click", () => closeInviteJoinModal(true));
}

if (inviteJoinOverlay) {
    inviteJoinOverlay.addEventListener("click", (event) => {
        if (event.target === inviteJoinOverlay) closeInviteJoinModal(true);
    });
}

if (inviteGuestName) {
    inviteGuestName.addEventListener("input", () => {
        if (inviteJoinError) inviteJoinError.textContent = "";
        inviteGuestName.classList.remove("has-error");
    });
}

if (inviteSignInBtn) {
    inviteSignInBtn.addEventListener("click", () => {
        closeInviteJoinModal(false);
        openAuthModal("main");
    });
}

if (inviteJoinForm) {
    inviteJoinForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const targetRoom = pendingInviteRoomCode;
        if (!targetRoom) {
            closeInviteJoinModal(true);
            return;
        }

        const rawName = String(inviteGuestName ? inviteGuestName.value : "").trim().replace(/\s+/g, " ");
        if (rawName.length < 2 || rawName.length > 24) {
            if (inviteJoinError) inviteJoinError.textContent = "Please enter a showing name (2–24 characters).";
            if (inviteGuestName) {
                inviteGuestName.classList.add("has-error");
                inviteGuestName.focus();
            }
            return;
        }

        if (inviteJoinSubmit) inviteJoinSubmit.disabled = true;
        try {
            if (firebaseReady && isValidUsernameFormat(rawName)) {
                try {
                    const reservedByAccount = await isUsernameTakenByAccount(rawName);
                    if (reservedByAccount) {
                        if (inviteJoinError) {
                            inviteJoinError.textContent = `@${rawName} belongs to a registered account. Pick another name or sign in.`;
                        }
                        if (inviteGuestName) {
                            inviteGuestName.classList.add("has-error");
                            inviteGuestName.focus();
                        }
                        return;
                    }
                } catch (err) {
                    console.warn("Could not verify guest invite name against registry:", err);
                }
            }

            activeGuestUsername = rawName;
            pendingInviteRoomCode = null;
            clearInviteParamFromUrl();
            closeInviteJoinModal(false);
            await openRoomChat(targetRoom, {
                username: rawName,
                isGuest: true,
                uid: null
            });
        } finally {
            if (inviteJoinSubmit) inviteJoinSubmit.disabled = false;
        }
    });
}


// =========================
// ROOM MODE (MULTI-USER UP TO 20 + TICKS)
// =========================

function renderParticipantsLists() {
    const count = Math.max(1, roomParticipants.length);
    const capacityStr = `${count} / ${roomMaxUsers}`;
    if (railCapacityText) railCapacityText.textContent = `${capacityStr} in room`;
    if (sheetCapacityValue) sheetCapacityValue.textContent = capacityStr;

    const myName = getMyRoomIdentityName();
    const myIsOwner = isRoomOwner(myName);
    const myCanMod = canModerateRoom(myName);

    const populate = (ulEl) => {
        if (!ulEl) return;
        ulEl.innerHTML = "";
        const list = roomParticipants.length
            ? roomParticipants
            : (myName ? [{ username: myName, isGuest: !currentUserProfile }] : []);

        list.forEach((p) => {
            const cleanUsername = String(p.username || "").replace(/^@/, "").trim();
            const isRegistered = Boolean(!p.isGuest && isValidUsernameFormat(cleanUsername));
            const usernameLower = cleanUsername.toLowerCase();
            const cachedProfile = isRegistered ? getCachedPublicProfileSync(cleanUsername) : null;
            const isMe = Boolean(myName && usernameLower === myName.toLowerCase());
            const targetIsOwner = isRoomOwner(cleanUsername);
            const targetIsAdmin = isRoomAdmin(cleanUsername);

            const canToggleAdmin = myIsOwner && !isMe && !targetIsOwner;
            const canKickOrBan = myCanMod && !isMe && !targetIsOwner && (myIsOwner || !targetIsAdmin);

            const li = document.createElement("li");
            li.className = (canToggleAdmin || canKickOrBan) ? "participant-item mod-item" : "participant-item";

            const topRow = document.createElement("div");
            topRow.className = "participant-top-row";

            const left = document.createElement("button");
            left.type = "button";
            left.className = "participant-id-btn";
            left.title = isRegistered ? `View @${cleanUsername}'s profile` : `View ${cleanUsername}'s info`;
            left.addEventListener("click", () => {
                closeSheet();
                if (isRegistered) {
                    openUserProfileViewer(cachedProfile || cleanUsername);
                } else {
                    openUserProfileViewer({
                        username: cleanUsername,
                        displayName: cleanUsername,
                        isGuest: true,
                        isOnline: true
                    });
                }
            });

            const avatarWrap = document.createElement("span");
            avatarWrap.className = "participant-avatar-wrap";
            avatarWrap.setAttribute("aria-hidden", "true");

            const avatarEl = document.createElement("span");
            avatarEl.className = "avatar avatar-xs";
            if (isRegistered) {
                avatarEl.dataset.profileAvatar = usernameLower;
            }
            renderAvatar(avatarEl, {
                photoUrl: cachedProfile ? cachedProfile.photoUrl : "",
                name: (cachedProfile && cachedProfile.displayName) || cleanUsername
            });

            const dot = document.createElement("span");
            dot.className = "status-dot connected participant-status-badge";
            avatarWrap.appendChild(avatarEl);
            avatarWrap.appendChild(dot);

            const name = document.createElement("span");
            name.className = "participant-label-text";
            if (isRegistered) {
                name.dataset.profileSender = usernameLower;
                name.textContent = (cachedProfile && cachedProfile.displayName && cachedProfile.displayName !== cleanUsername)
                    ? `${cachedProfile.displayName} · @${cleanUsername}`
                    : `@${cleanUsername}`;
            } else {
                name.textContent = cleanUsername;
            }

            left.appendChild(avatarWrap);
            left.appendChild(name);

            const role = document.createElement("span");
            if (targetIsOwner) {
                role.className = "role-tag role-tag-owner";
                role.textContent = isMe ? "Owner · You" : "Owner";
            } else if (targetIsAdmin) {
                role.className = "role-tag role-tag-admin";
                role.textContent = isMe ? "Admin · You" : "Admin";
            } else {
                role.className = "participant-role";
                if (isMe && p.isGuest) role.textContent = "You · Guest";
                else if (isMe) role.textContent = "You";
                else if (p.isGuest) role.textContent = "Guest";
                else role.textContent = "Member";
            }

            topRow.appendChild(left);
            topRow.appendChild(role);

            if (canToggleAdmin || canKickOrBan) {
                li.appendChild(topRow);
                const actionsRow = document.createElement("div");
                actionsRow.className = "mod-actions-row";

                if (canToggleAdmin) {
                    const adminBtn = document.createElement("button");
                    adminBtn.type = "button";
                    adminBtn.className = "mod-chip";
                    adminBtn.textContent = targetIsAdmin ? "Remove Admin" : "Make Admin";
                    adminBtn.addEventListener("click", () => {
                        const makeAdmin = !targetIsAdmin;
                        if (makeAdmin) roomAdmins.add(usernameLower);
                        else roomAdmins.delete(usernameLower);
                        sendRoomControlPacket({
                            action: "set-admin",
                            target: cleanUsername,
                            isAdmin: makeAdmin
                        });
                        appendSystemMessage(
                            makeAdmin
                                ? `${cleanUsername} is now a room admin`
                                : `${cleanUsername} is no longer a room admin`
                        );
                        renderParticipantsLists();
                        showSnackbar(makeAdmin ? `Promoted ${cleanUsername} to admin` : `Removed admin from ${cleanUsername}`);
                    });
                    actionsRow.appendChild(adminBtn);
                }

                if (canKickOrBan) {
                    const kickBtn = document.createElement("button");
                    kickBtn.type = "button";
                    kickBtn.className = "mod-chip";
                    kickBtn.textContent = "Kick";
                    kickBtn.addEventListener("click", () => {
                        sendRoomControlPacket({
                            action: "kick",
                            target: cleanUsername
                        });
                        appendSystemMessage(`${cleanUsername} was kicked from the room`);
                        showSnackbar(`Kicked ${cleanUsername}`);
                    });
                    actionsRow.appendChild(kickBtn);

                    const banBtn = document.createElement("button");
                    banBtn.type = "button";
                    banBtn.className = "mod-chip mod-chip-danger";
                    banBtn.textContent = "Ban";
                    banBtn.addEventListener("click", () => {
                        roomBannedUsers.add(usernameLower);
                        roomAdmins.delete(usernameLower);
                        sendRoomControlPacket({
                            action: "ban",
                            target: cleanUsername
                        });
                        appendSystemMessage(`${cleanUsername} was banned from the room`);
                        renderParticipantsLists();
                        showSnackbar(`Banned ${cleanUsername}`);
                    });
                    actionsRow.appendChild(banBtn);
                }

                li.appendChild(actionsRow);
            } else {
                li.appendChild(left);
                li.appendChild(role);
            }

            ulEl.appendChild(li);

            if (isRegistered) {
                fetchCachedPublicProfile(cleanUsername);
            }
        });
    };

    populate(railParticipantsList);
    populate(sheetParticipantsList);
    renderRoomBannedLists();
}

function updateRoomConnectionUI(state) {
    const labels = {
        connecting: "Connecting",
        connected: `Connected · ${Math.max(1, roomParticipants.length)}/${roomMaxUsers}`,
        disconnected: "Disconnected"
    };
    const label = labels[state] || "Disconnected";

    const statusTargets = [connectionStatus, wsRoomStatus];
    statusTargets.forEach((el) => {
        if (!el) return;
        el.dataset.state = state;
        const dot = el.querySelector(".status-dot");
        const textEl = el.querySelector(".status-label");
        if (dot) dot.className = `status-dot ${state}`;
        if (textEl) textEl.textContent = label;
    });

    if (railConnectionStatus) {
        const dot = railConnectionStatus.querySelector(".status-dot");
        const textEl = railConnectionStatus.querySelector(".status-text");
        if (dot) dot.className = `status-dot ${state}`;
        if (textEl) textEl.textContent = state === "connected" ? "Connected" : label;
    }

    if (sheetConnectionStatus) {
        sheetConnectionStatus.textContent = state === "connected" ? "Connected" : label;
    }

    const showReconnect = state === "disconnected";
    if (railReconnectBtn) railReconnectBtn.classList.toggle("hidden", !showReconnect);
    if (sheetReconnectBtn) sheetReconnectBtn.classList.toggle("hidden", !showReconnect);
}

function flushPendingRoomSeenReceipts() {
    if (
        chatMode !== "room" ||
        !socket ||
        socket.readyState !== WebSocket.OPEN ||
        document.visibilityState !== "visible" ||
        pendingRoomSeenIds.size === 0
    ) {
        return;
    }
    const ids = Array.from(pendingRoomSeenIds);
    pendingRoomSeenIds.clear();
    socket.send(JSON.stringify({ type: "seen", messageIds: ids }));
    sendRoomControlPacket({
        action: "seen-receipt",
        messageIds: ids,
        seenAt: Date.now()
    });
}

async function openRoomChat(roomCodeValue, explicitIdentity = null) {
    const identity = explicitIdentity || await resolveRoomIdentity();
    if (!identity) return;

    cleanupActiveDmListeners();
    cleanupActiveGroupListeners();
    cancelEditingMessage();

    chatMode = "room";
    currentRoom = roomCodeValue;
    roomMaxUsers = MAX_ROOM_USERS;
    roomParticipants = [{ username: identity.username, isGuest: identity.isGuest }];
    roomMessageElements.clear();
    roomMessagesStore.clear();
    pendingRoomSeenIds.clear();
    roomAdmins.clear();
    roomBannedUsers.clear();
    roomPinnedMessage = null;
    roomOwnerName = (roomCreatedByMeCode && roomCreatedByMeCode === roomCodeValue)
        ? identity.username
        : null;

    if (isSignedInWorkspace()) {
        syncWorkspaceRightPaneUI();
        renderDmInbox();
        renderGroupsSidebar();
        if (wsRoomHeading) wsRoomHeading.textContent = `Room ${roomCodeValue}`;
    } else {
        connectionScreen.classList.add("hidden");
        connectionScreen.style.display = "none";
        chatScreen.style.display = "flex";
        document.body.classList.add("chat-active");
        window.scrollTo(0, 0);
    }

    // Switch rail & sheet into Room Mode
    chatHeaderAvatar.classList.add("hidden");
    railRoomMode.classList.remove("hidden");
    railDmMode.classList.add("hidden");
    railClearChat.classList.remove("hidden");
    railLeaveLabel.textContent = "Leave room";

    sheetTitle.textContent = "Room details";
    sheetDmProfileBlock.classList.add("hidden");
    sheetRoomCodeBlock.classList.remove("hidden");
    sheetCapacityRow.classList.remove("hidden");
    sheetParticipantsBlock.classList.remove("hidden");
    sheetClearChat.classList.remove("hidden");
    sheetLeaveLabel.textContent = "Leave room";

    chatRoomHeading.textContent = `Room ${roomCodeValue}`;
    railRoomCode.textContent = roomCodeValue;
    sheetRoomCode.textContent = roomCodeValue;

    const activeMsgs = getActiveMessagesContainer();
    if (activeMsgs) activeMsgs.innerHTML = "";
    messageCount = 0;
    updateMessageCountDisplay();
    renderActivePinnedBar();

    // Load previously archived room messages ONLY for signed-in users (guests hold zero data)
    if (!identity.isGuest && currentUserProfile) {
        try {
            const archived = await loadSavedRoomMessages(currentUserProfile.uid, roomCodeValue);
            if (archived.length) {
                appendSystemMessage(`Restored ${archived.length} saved messages from your account`);
                archived.forEach((m) => {
                    appendChatBubble({
                        text: m.text,
                        direction: m.isSelf ? "sent" : "received",
                        senderLabel: m.isSelf ? null : (m.isGuest ? `${m.senderUsername} · Guest` : `@${m.senderUsername}`),
                        senderUsername: m.isSelf ? currentUserProfile.username : m.senderUsername,
                        isGuestSender: Boolean(m.isGuest),
                        showAvatar: true,
                        timeDate: m.createdAt,
                        tickStatus: m.isSelf ? "delivered" : null
                    });
                });
            }
        } catch (err) {
            console.warn("Could not load archived room messages:", err);
        }
    }

    appendSystemMessage(
        identity.isGuest
            ? `Joined room ${roomCodeValue} as ${identity.username} (Guest · temporary)`
            : `Joined room ${roomCodeValue} as @${identity.username}`
    );

    renderParticipantsLists();
    updateRoomConnectionUI("connecting");
    connectToRoomSocket(roomCodeValue, identity);
}

function connectToRoomSocket(roomCodeValue, identity) {
    if (socket) {
        intentionalClose = true;
        socket.close();
        socket = null;
    }

    intentionalClose = false;
    socket = new WebSocket(`${SERVER_URL}/room/${roomCodeValue}`);

    socket.onopen = () => {
        updateRoomConnectionUI("connected");
        // Send join handshake for upgraded 20-user backend (ignored gracefully by legacy backend)
        socket.send(JSON.stringify({
            type: "join",
            username: identity.username,
            isGuest: identity.isGuest,
            uid: identity.uid || undefined
        }));
    };

    socket.onmessage = (event) => {
        let data;
        try {
            data = JSON.parse(event.data);
        } catch (err) {
            console.error("Invalid WebSocket payload:", err);
            return;
        }

        if (data.type === "connected") {
            if (typeof data.maxUsers === "number") roomMaxUsers = data.maxUsers;
            if (Array.isArray(data.participants)) {
                roomParticipants = data.participants;
                if (!roomOwnerName && roomParticipants.length > 0 && roomParticipants[0].username) {
                    roomOwnerName = roomParticipants[0].username;
                }
            }
            renderParticipantsLists();
            renderActivePinnedBar();
            updateRoomConnectionUI("connected");
            return;
        }

        if (data.type === "room-full") {
            const cap = data.maxUsers || MAX_ROOM_USERS;
            showSnackbar(`Room is full (maximum ${cap} people)`);
            leaveChat();
            return;
        }

        if (data.type === "username-taken") {
            showSnackbar("That username is already active in this room. Choose another.");
            leaveChat();
            return;
        }

        if (data.type === "peer-joined") {
            if (Array.isArray(data.participants)) {
                roomParticipants = data.participants;
                if (!roomOwnerName && roomParticipants.length > 0 && roomParticipants[0].username) {
                    roomOwnerName = roomParticipants[0].username;
                }
            }
            renderParticipantsLists();
            updateRoomConnectionUI("connected");
            if (data.username) {
                const joinedLower = String(data.username).toLowerCase();
                const myName = getMyRoomIdentityName();
                if (canModerateRoom(myName) && roomBannedUsers.has(joinedLower)) {
                    sendRoomControlPacket({ action: "ban", target: data.username });
                    return;
                }
                appendSystemMessage(`${data.username} joined the room`);
                if (isRoomOwner(myName) || isRoomAdmin(myName)) {
                    broadcastRoomModState();
                }
            }
            return;
        }

        if (data.type === "peer-left") {
            if (Array.isArray(data.participants)) {
                roomParticipants = data.participants;
            }
            renderParticipantsLists();
            updateRoomConnectionUI("connected");
            appendSystemMessage(
                data.username ? `${data.username} left the room` : "A participant left the room"
            );
            return;
        }

        if (data.type === "delivered" && data.id) {
            const entry = roomMessageElements.get(data.id);
            if (entry && entry.tickEl && entry.tickEl.dataset.status !== "seen") {
                updateTickElement(entry.tickEl, "delivered");
            }
            return;
        }

        if (data.type === "seen" && Array.isArray(data.messageIds)) {
            data.messageIds.forEach((msgId) => {
                const entry = roomMessageElements.get(msgId);
                if (entry && entry.tickEl) {
                    updateTickElement(entry.tickEl, "seen");
                }
            });
            return;
        }

        if (data.type === "message" && typeof data.text === "string") {
            const senderName = data.sender || "Participant";

            // Intercept room moderation & message-action control packets (never rendered or archived)
            if (data.text.startsWith(ROOM_CTRL_PREFIX)) {
                try {
                    const ctrl = JSON.parse(data.text.slice(ROOM_CTRL_PREFIX.length));
                    handleRoomControlPacket(ctrl, senderName, Boolean(data.isGuest));
                } catch (err) {
                    console.warn("Malformed room control packet:", err);
                }
                return;
            }

            const senderLabel = data.isGuest ? `${senderName} · Guest` : (data.sender ? `@${senderName}` : "Participant");
            const msgId = data.id || generateMessageId();
            const messageMeta = {
                mode: "room",
                id: msgId,
                text: data.text,
                senderUsername: senderName,
                senderId: null,
                isSelf: false
            };

            const rendered = appendChatBubble({
                id: msgId,
                text: data.text,
                direction: "received",
                senderLabel,
                senderUsername: data.sender || null,
                isGuestSender: Boolean(data.isGuest),
                showAvatar: true,
                timeDate: data.timestamp ? new Date(data.timestamp) : new Date(),
                messageMeta
            });
            roomMessagesStore.set(msgId, {
                id: msgId,
                text: data.text,
                senderUsername: senderName,
                isSelf: false,
                isEdited: false,
                seenBy: new Map(),
                ...rendered
            });

            // Send seen receipt (ticks + who/when receipt) when visible
            if (msgId) {
                if (document.visibilityState === "visible" && socket && socket.readyState === WebSocket.OPEN) {
                    if (data.id) {
                        socket.send(JSON.stringify({ type: "seen", messageIds: [data.id] }));
                    }
                    sendRoomControlPacket({
                        action: "seen-receipt",
                        messageIds: [msgId],
                        seenAt: Date.now()
                    });
                } else {
                    pendingRoomSeenIds.add(msgId);
                }
            }

            // Persist for signed-in users ONLY; guests store zero data
            if (currentUserProfile && currentRoom) {
                archiveRoomMessage(currentUserProfile.uid, currentRoom, {
                    senderUsername: senderName,
                    isSelf: false,
                    isGuest: Boolean(data.isGuest),
                    text: data.text
                }).catch((err) => console.warn("Could not archive incoming room message:", err));
            }
        }
    };

    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
        updateRoomConnectionUI("disconnected");
        if (!intentionalClose && chatMode === "room" && currentRoom) {
            appendSystemMessage("Disconnected from room");
        }
    };
}


// =========================
// DIRECT MESSAGE MODE (FIRESTORE REAL-TIME + PRESENCE + TICKS)
// =========================

function cleanupActiveDmListeners() {
    if (dmThreadUnsubscribe) {
        dmThreadUnsubscribe();
        dmThreadUnsubscribe = null;
    }
    if (dmMessagesUnsubscribe) {
        dmMessagesUnsubscribe();
        dmMessagesUnsubscribe = null;
    }
    if (dmPeerPresenceUnsubscribe) {
        dmPeerPresenceUnsubscribe();
        dmPeerPresenceUnsubscribe = null;
    }
    activeDm = null;
    activeDmDoc = null;
    latestDmMessages = [];
    markingSeenIds.clear();
    pendingDmSeen = { dmId: null, ids: new Set(), updateThreadPreview: false };
}

function flushPendingDmSeenReceipts() {
    if (
        chatMode !== "dm" ||
        !activeDm ||
        document.visibilityState !== "visible" ||
        pendingDmSeen.dmId !== activeDm.id ||
        pendingDmSeen.ids.size === 0
    ) {
        return;
    }
    const ids = Array.from(pendingDmSeen.ids);
    const updatePreview = pendingDmSeen.updateThreadPreview;
    pendingDmSeen.ids.clear();
    pendingDmSeen.updateThreadPreview = false;
    ids.forEach((id) => markingSeenIds.add(id));
    markDmMessagesAsSeen(activeDm.id, ids, updatePreview).catch((err) => {
        ids.forEach((id) => markingSeenIds.delete(id));
        console.warn("Failed flushing DM seen receipts:", err);
    });
}

function updateDmPresenceUI(presenceData) {
    const isOnline = Boolean(presenceData && presenceData.isOnline);
    const state = isOnline ? "connected" : "disconnected";
    let label = "Offline";
    if (isOnline) {
        label = "Online";
    } else if (presenceData && presenceData.lastSeen) {
        label = `Last seen ${formatTime(presenceData.lastSeen)}`;
    }

    [connectionStatus, wsChatPeerStatus].forEach((el) => {
        if (!el) return;
        el.dataset.state = state;
        const dot = el.querySelector(".status-dot");
        const textEl = el.querySelector(".status-label");
        if (dot) dot.className = `status-dot ${state}`;
        if (textEl) textEl.textContent = label;
    });

    if (railDmPresence) {
        const dot = railDmPresence.querySelector(".status-dot");
        const textEl = railDmPresence.querySelector(".status-text");
        if (dot) dot.className = `status-dot ${state}`;
        if (textEl) textEl.textContent = label;
    }

    if (sheetConnectionStatus) {
        sheetConnectionStatus.textContent = label;
    }
}

function updateDmPeerProfileUI({ username, displayName, photoUrl = "", bio = "", socialLink = "" }) {
    const cleanName = displayName || username;
    const handleStr = `@${username}`;

    if (wsChatPeerName) {
        wsChatPeerName.textContent = cleanName !== username ? `${cleanName} · ${handleStr}` : handleStr;
    }
    renderAvatar(wsChatAvatar, { photoUrl, name: cleanName });

    chatRoomHeading.textContent = cleanName !== username ? cleanName : handleStr;
    renderAvatar(chatHeaderAvatar, { photoUrl, name: cleanName });

    railDmDisplayName.textContent = cleanName;
    railDmUsername.textContent = handleStr;
    renderAvatar(railDmAvatar, { photoUrl, name: cleanName });

    sheetTitle.textContent = cleanName;
    sheetDmDisplayName.textContent = cleanName;
    sheetDmUsername.textContent = handleStr;
    renderAvatar(sheetDmAvatar, { photoUrl, name: cleanName });

    const cleanBio = String(bio || "").trim();
    if (cleanBio) {
        railDmBio.textContent = cleanBio;
        railDmBio.classList.remove("hidden");
        sheetDmBio.textContent = cleanBio;
        sheetDmBio.classList.remove("hidden");
    } else {
        railDmBio.textContent = "";
        railDmBio.classList.add("hidden");
        sheetDmBio.textContent = "";
        sheetDmBio.classList.add("hidden");
    }

    applySafeSocialLink(railDmSocialLink, railDmSocialLabel, socialLink);
    applySafeSocialLink(sheetDmSocialLink, sheetDmSocialLabel, socialLink);
}

function toMillis(ts) {
    if (!ts) return 0;
    if (typeof ts.toMillis === "function") return ts.toMillis();
    if (typeof ts.toDate === "function") return ts.toDate().getTime();
    if (ts instanceof Date) return ts.getTime();
    return Number(ts) || 0;
}

function renderActiveDmMessages() {
    if (chatMode !== "dm" || !activeDm || !currentUserProfile) return;
    const container = getActiveMessagesContainer();
    if (container) container.innerHTML = "";
    messageCount = 0;

    const myUid = currentUserProfile.uid;
    let clearedCutoff = 0;
    if (activeDmDoc) {
        const isA = activeDmDoc.participantA === myUid;
        clearedCutoff = toMillis(isA ? activeDmDoc.clearedAtA : activeDmDoc.clearedAtB);
    }

    const visibleMessages = latestDmMessages.filter((msg) => {
        if (Array.isArray(msg.deletedFor) && msg.deletedFor.includes(myUid)) {
            return false;
        }
        if (clearedCutoff > 0) {
            const msgMs = toMillis(msg.createdAt);
            if (msgMs > 0 && msgMs <= clearedCutoff) {
                return false;
            }
        }
        return true;
    });

    if (!visibleMessages.length) {
        appendSystemMessage(`Direct message with @${activeDm.otherUsername}`);
    }

    const unreadFromPeer = [];

    visibleMessages.forEach((msg) => {
        const isMine = msg.senderId === myUid;
        appendChatBubble({
            id: msg.id,
            text: msg.text,
            direction: isMine ? "sent" : "received",
            senderLabel: null,
            timeDate: msg.createdAt,
            tickStatus: isMine ? (msg.status || "delivered") : null,
            isEdited: Boolean(msg.editedAt),
            messageMeta: {
                mode: "dm",
                id: msg.id,
                text: msg.text,
                senderUsername: msg.senderUsername || (isMine ? currentUserProfile.username : activeDm.otherUsername),
                senderId: msg.senderId,
                isSelf: isMine
            }
        });

        if (!isMine && msg.status === "delivered" && !markingSeenIds.has(msg.id)) {
            unreadFromPeer.push(msg.id);
        }
    });

    updateMessageCountDisplay();

    // Mark incoming delivered messages as seen (double tick) when conversation is open
    if (unreadFromPeer.length > 0) {
        const latestMsg = visibleMessages[visibleMessages.length - 1];
        const shouldUpdateThread = Boolean(
            latestMsg &&
            latestMsg.senderId !== myUid &&
            latestMsg.status === "delivered"
        );
        if (document.visibilityState === "visible") {
            unreadFromPeer.forEach((id) => markingSeenIds.add(id));
            markDmMessagesAsSeen(activeDm.id, unreadFromPeer, shouldUpdateThread).catch((err) => {
                unreadFromPeer.forEach((id) => markingSeenIds.delete(id));
                console.warn("Failed marking DM messages seen:", err);
            });
        } else {
            pendingDmSeen.dmId = activeDm.id;
            unreadFromPeer.forEach((id) => pendingDmSeen.ids.add(id));
            if (shouldUpdateThread) pendingDmSeen.updateThreadPreview = true;
        }
    }
}

function openDirectMessageChat({
    dmId,
    otherUid,
    otherUsername,
    otherDisplayName,
    otherPhotoUrl = "",
    otherBio = "",
    otherSocialLink = ""
}) {
    if (!currentUserProfile) {
        openAuthModal("main");
        return;
    }

    closeWsSearchOverlay();
    cancelEditingMessage();

    if (socket) {
        intentionalClose = true;
        socket.close();
        socket = null;
    }
    cleanupActiveDmListeners();
    cleanupActiveGroupListeners();

    chatMode = "dm";
    currentRoom = null;
    activeDm = {
        id: dmId,
        otherUid,
        otherUsername,
        otherDisplayName: otherDisplayName || otherUsername,
        peerData: {
            uid: otherUid,
            username: otherUsername,
            displayName: otherDisplayName || otherUsername,
            photoUrl: otherPhotoUrl,
            bio: otherBio,
            socialLink: otherSocialLink
        }
    };

    syncWorkspaceRightPaneUI();
    renderDmInbox();
    renderGroupsSidebar();
    renderActivePinnedBar();

    updateDmPeerProfileUI({
        username: otherUsername,
        displayName: otherDisplayName || otherUsername,
        photoUrl: otherPhotoUrl,
        bio: otherBio,
        socialLink: otherSocialLink
    });

    const activeMsgs = getActiveMessagesContainer();
    if (activeMsgs) activeMsgs.innerHTML = "";
    messageCount = 0;
    updateMessageCountDisplay();
    updateDmPresenceUI(null);

    // Subscribe to DM thread doc for live pinned message & clear-for-me timestamps
    dmThreadUnsubscribe = subscribeDmThread(dmId, (threadDoc) => {
        activeDmDoc = threadDoc;
        renderActivePinnedBar();
        renderActiveDmMessages();
    });

    // Subscribe to peer's live online status & public profile fields
    dmPeerPresenceUnsubscribe = subscribeUserPresence(otherUsername.toLowerCase(), (presenceData) => {
        if (presenceData) {
            if (activeDm && activeDm.id === dmId) {
                activeDm.peerData = presenceData;
            }
            updateDmPeerProfileUI({
                username: presenceData.username || otherUsername,
                displayName: presenceData.displayName || otherDisplayName || otherUsername,
                photoUrl: presenceData.photoUrl || "",
                bio: presenceData.bio || "",
                socialLink: presenceData.socialLink || ""
            });
        }
        updateDmPresenceUI(presenceData);
    });

    // Subscribe to DM messages in real time
    dmMessagesUnsubscribe = subscribeDmMessages(dmId, (msgList) => {
        latestDmMessages = msgList;
        renderActiveDmMessages();
    });
}

// Clickable DM Peer Header, Group Header, Clear DM, Share Group & Info Button in Workspace
if (wsPeerHeaderBtn) {
    wsPeerHeaderBtn.addEventListener("click", () => {
        if (chatMode === "dm" && activeDm) {
            openUserProfileViewer(activeDm.peerData || activeDm.otherUsername);
        }
    });
}

if (wsGroupHeaderBtn) {
    wsGroupHeaderBtn.addEventListener("click", () => {
        if (chatMode === "group" && activeGroup) {
            openGroupInfoModal();
        }
    });
}

if (wsClearDmBtn) {
    wsClearDmBtn.addEventListener("click", () => {
        if (chatMode === "dm" && activeDm) {
            openClearDmModal();
        }
    });
}

if (wsShareGroupBtn) {
    wsShareGroupBtn.addEventListener("click", () => {
        if (chatMode === "group" && activeGroup) {
            shareGroupInvite(activeGroup);
        }
    });
}

if (wsRoomHeaderInfo) {
    wsRoomHeaderInfo.addEventListener("click", () => {
        if (chatMode === "room") {
            openSheet();
        }
    });
}

if (wsChatInfoBtn) {
    wsChatInfoBtn.addEventListener("click", () => {
        if (chatMode === "dm" && activeDm) {
            openUserProfileViewer(activeDm.peerData || activeDm.otherUsername);
        } else if (chatMode === "group" && activeGroup) {
            openGroupInfoModal();
        } else if (chatMode === "room") {
            openSheet();
        }
    });
}


// =========================
// SEND OR EDIT MESSAGE (UNIFIED ROOM + DM + PERMANENT GROUP)
// =========================

async function send() {
    const inputEl = getActiveComposerInput();
    if (!inputEl) return;
    const text = inputEl.value.trim();
    if (!text) return;

    // Handle Edit Mode first
    if (editingMessage) {
        const target = { ...editingMessage };
        cancelEditingMessage();
        if (text === target.text) return;

        if (target.mode === "dm" && activeDm) {
            try {
                await editDirectMessage(activeDm.id, target.id, text);
                if (activeDmDoc && activeDmDoc.pinnedMessage && activeDmDoc.pinnedMessage.id === target.id) {
                    await pinDirectMessage(activeDm.id, {
                        ...activeDmDoc.pinnedMessage,
                        text
                    });
                }
                showSnackbar("Message edited");
            } catch (err) {
                console.error("Failed editing DM:", err);
                showSnackbar("Could not edit message");
            }
            return;
        }

        if (target.mode === "group" && activeGroup) {
            try {
                await editGroupMessage(activeGroup.id, target.id, text);
                if (activeGroup.pinnedMessage && activeGroup.pinnedMessage.id === target.id) {
                    await pinGroupMessage(activeGroup.id, {
                        ...activeGroup.pinnedMessage,
                        text
                    });
                }
                showSnackbar("Message edited");
            } catch (err) {
                console.error("Failed editing group message:", err);
                showSnackbar("Could not edit message");
            }
            return;
        }

        if (target.mode === "room") {
            const entry = roomMessagesStore.get(target.id);
            if (entry && entry.bubbleEl) {
                entry.text = text;
                entry.isEdited = true;
                entry.bubbleEl.textContent = text;
                if (!entry.editedEl && entry.metaEl) {
                    const tag = document.createElement("span");
                    tag.className = "message-edited-tag";
                    tag.textContent = "edited";
                    entry.metaEl.insertBefore(tag, entry.tickEl || null);
                    entry.editedEl = tag;
                }
            }
            if (roomPinnedMessage && roomPinnedMessage.id === target.id) {
                roomPinnedMessage = { ...roomPinnedMessage, text };
                renderActivePinnedBar();
            }
            sendRoomControlPacket({
                action: "edit",
                id: target.id,
                text
            });
            showSnackbar("Message edited");
            return;
        }
        return;
    }

    if (chatMode === "dm" && activeDm && currentUserProfile) {
        inputEl.value = "";
        inputEl.focus();
        try {
            await sendDirectMessage(activeDm.id, currentUserProfile, text);
        } catch (error) {
            console.error("Failed sending DM:", error);
            showSnackbar("Could not send direct message");
        }
        return;
    }

    if (chatMode === "group" && activeGroup && currentUserProfile) {
        inputEl.value = "";
        inputEl.focus();
        try {
            await sendGroupMessage(activeGroup.id, currentUserProfile, text);
        } catch (error) {
            console.error("Failed sending group message:", error);
            showSnackbar("Could not send group message");
        }
        return;
    }

    if (chatMode === "room") {
        if (!socket || socket.readyState !== WebSocket.OPEN) {
            showSnackbar("Not connected to room");
            return;
        }

        const msgId = generateMessageId();
        const myUsername = currentUserProfile ? currentUserProfile.username : activeGuestUsername;
        const isGuest = !currentUserProfile;

        socket.send(JSON.stringify({
            type: "message",
            id: msgId,
            text,
            sender: myUsername,
            isGuest
        }));

        const rendered = appendChatBubble({
            id: msgId,
            text,
            direction: "sent",
            senderLabel: null,
            senderUsername: myUsername,
            isGuestSender: isGuest,
            showAvatar: true,
            timeDate: new Date(),
            tickStatus: "delivered",
            messageMeta: {
                mode: "room",
                id: msgId,
                text,
                senderUsername: myUsername,
                senderId: currentUserProfile ? currentUserProfile.uid : null,
                isSelf: true
            }
        });
        roomMessageElements.set(msgId, rendered);
        roomMessagesStore.set(msgId, {
            id: msgId,
            text,
            senderUsername: myUsername,
            isSelf: true,
            isEdited: false,
            seenBy: new Map(),
            ...rendered
        });

        inputEl.value = "";
        inputEl.focus();

        // Save room message ONLY for signed-in users; guests hold zero data
        if (currentUserProfile && currentRoom) {
            archiveRoomMessage(currentUserProfile.uid, currentRoom, {
                senderUsername: currentUserProfile.username,
                isSelf: true,
                isGuest: false,
                text
            }).catch((err) => console.warn("Could not archive room message:", err));
        }
    }
}

sendMessage.addEventListener("click", send);
messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        send();
    }
});

if (wsSendMessage) wsSendMessage.addEventListener("click", send);
if (wsMessageInput) {
    wsMessageInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            send();
        }
    });
}


// =========================
// LEAVE, CLEAR & RECONNECT
// =========================

function leaveChat() {
    closeSheet();
    closeMessageActionMenu();
    closeMessageSeenModal();
    closeClearDmModal();
    closeGroupInfoModal();
    cancelEditingMessage();
    intentionalClose = true;

    if (socket) {
        socket.close();
        socket = null;
    }

    cleanupActiveDmListeners();
    cleanupActiveGroupListeners();

    const wasRoom = chatMode === "room";
    chatMode = null;
    currentRoom = null;
    roomParticipants = [];
    roomMessageElements.clear();
    roomMessagesStore.clear();
    pendingRoomSeenIds.clear();
    roomOwnerName = null;
    roomAdmins.clear();
    roomBannedUsers.clear();
    roomPinnedMessage = null;
    renderActivePinnedBar();

    if (isSignedInWorkspace()) {
        if (wsMessages) wsMessages.innerHTML = "";
        syncWorkspaceRightPaneUI();
        renderDmInbox();
        renderGroupsSidebar();
        if (wasRoom) refreshSavedRoomsUI();
        return;
    }

    // Immediately wipe guest identity from memory on exit so guests leave zero trace
    activeGuestUsername = null;
    guestUsernameInput.value = "";
    messages.innerHTML = "";

    chatScreen.style.display = "none";
    connectionScreen.classList.remove("hidden");
    connectionScreen.style.display = "block";
    document.body.classList.remove("chat-active");
    window.scrollTo(0, 0);
}

backButton.addEventListener("click", leaveChat);
if (wsBackBtn) wsBackBtn.addEventListener("click", leaveChat);
if (railLeaveBtn) railLeaveBtn.addEventListener("click", leaveChat);
if (sheetLeaveRoom) sheetLeaveRoom.addEventListener("click", leaveChat);

function clearLocalRoomView() {
    if (chatMode !== "room" || !currentRoom) return;
    const activeMsgs = getActiveMessagesContainer();
    if (activeMsgs) activeMsgs.innerHTML = "";
    messageCount = 0;
    roomMessageElements.clear();
    roomMessagesStore.clear();
    updateMessageCountDisplay();
    appendSystemMessage(`Cleared local view for room ${currentRoom}`);
    closeSheet();
    showSnackbar("Local chat view cleared");
}

if (railClearChat) railClearChat.addEventListener("click", clearLocalRoomView);
if (sheetClearChat) sheetClearChat.addEventListener("click", clearLocalRoomView);

function reconnectRoom() {
    if (chatMode !== "room" || !currentRoom) return;
    const myUsername = currentUserProfile ? currentUserProfile.username : activeGuestUsername;
    if (!myUsername) return;
    closeSheet();
    updateRoomConnectionUI("connecting");
    appendSystemMessage("Reconnecting to room...");
    connectToRoomSocket(currentRoom, {
        username: myUsername,
        isGuest: !currentUserProfile,
        uid: currentUserProfile ? currentUserProfile.uid : null
    });
}

if (railReconnectBtn) railReconnectBtn.addEventListener("click", reconnectRoom);
if (sheetReconnectBtn) sheetReconnectBtn.addEventListener("click", reconnectRoom);


// =========================
// ROOM MODERATION CONTROL PROTOCOL
// =========================

function getMyRoomIdentityName() {
    return (currentUserProfile ? currentUserProfile.username : activeGuestUsername) || "";
}

function isRoomOwner(name) {
    return Boolean(roomOwnerName && name && roomOwnerName.toLowerCase() === String(name).toLowerCase());
}

function isRoomAdmin(name) {
    return Boolean(name && roomAdmins.has(String(name).toLowerCase()));
}

function canModerateRoom(name) {
    return isRoomOwner(name) || isRoomAdmin(name);
}

function sendRoomControlPacket(payload) {
    if (chatMode !== "room" || !socket || socket.readyState !== WebSocket.OPEN) return;
    const myName = getMyRoomIdentityName();
    if (!myName) return;
    socket.send(JSON.stringify({
        type: "message",
        id: generateMessageId(),
        text: ROOM_CTRL_PREFIX + JSON.stringify(payload),
        sender: myName,
        isGuest: !currentUserProfile
    }));
}

function broadcastRoomModState() {
    if (chatMode !== "room" || !roomOwnerName) return;
    sendRoomControlPacket({
        action: "sync-state",
        owner: roomOwnerName,
        admins: Array.from(roomAdmins),
        banned: Array.from(roomBannedUsers),
        pinned: roomPinnedMessage
    });
}

function renderRoomBannedLists() {
    const myCanMod = canModerateRoom(getMyRoomIdentityName());
    const bannedArr = Array.from(roomBannedUsers);
    const shouldShow = Boolean(myCanMod && bannedArr.length > 0);

    [
        { block: railRoomBannedBlock, list: railRoomBannedList },
        { block: sheetRoomBannedBlock, list: sheetRoomBannedList }
    ].forEach(({ block, list }) => {
        if (!block || !list) return;
        block.classList.toggle("hidden", !shouldShow);
        list.innerHTML = "";
        if (!shouldShow) return;

        bannedArr.forEach((bannedLower) => {
            const li = document.createElement("li");
            li.className = "participant-item";

            const label = document.createElement("span");
            label.className = "participant-label-text";
            label.textContent = bannedLower;

            const unbanBtn = document.createElement("button");
            unbanBtn.type = "button";
            unbanBtn.className = "mod-chip";
            unbanBtn.textContent = "Unban";
            unbanBtn.addEventListener("click", () => {
                roomBannedUsers.delete(bannedLower);
                sendRoomControlPacket({ action: "unban", target: bannedLower });
                renderRoomBannedLists();
                showSnackbar(`Unbanned ${bannedLower}`);
            });

            li.appendChild(label);
            li.appendChild(unbanBtn);
            list.appendChild(li);
        });
    });
}

function handleRoomControlPacket(ctrl, senderName, isGuestSender = false) {
    if (!ctrl || !ctrl.action || chatMode !== "room") return;
    const myName = getMyRoomIdentityName();
    const myLower = myName.toLowerCase();

    if (ctrl.action === "seen-receipt" && Array.isArray(ctrl.messageIds)) {
        const readerName = String(senderName || "").trim();
        const readerLower = readerName.toLowerCase();
        if (!readerLower) return;
        const seenAt = Number(ctrl.seenAt) || Date.now();
        let shouldRefreshModal = false;

        ctrl.messageIds.forEach((msgId) => {
            const entry = roomMessagesStore.get(msgId);
            if (!entry) return;
            if (String(entry.senderUsername || "").toLowerCase() === readerLower) return;
            if (!entry.seenBy) entry.seenBy = new Map();
            if (!entry.seenBy.has(readerLower)) {
                entry.seenBy.set(readerLower, {
                    username: readerName,
                    displayName: readerName,
                    isGuest: Boolean(isGuestSender),
                    seenAt
                });
            }
            if (entry.isSelf && entry.tickEl) {
                updateTickElement(entry.tickEl, "seen");
            }
            if (
                activeSeenViewerMessage &&
                activeSeenViewerMessage.mode === "room" &&
                activeSeenViewerMessage.id === msgId
            ) {
                shouldRefreshModal = true;
            }
            if (
                selectedActionMessage &&
                selectedActionMessage.mode === "room" &&
                selectedActionMessage.id === msgId &&
                msgActionSeenByCount
            ) {
                msgActionSeenByCount.textContent = String(entry.seenBy.size);
            }
        });

        if (shouldRefreshModal && messageSeenOverlay && messageSeenOverlay.classList.contains("open")) {
            renderMessageSeenModal();
        }
        return;
    }

    if (ctrl.action === "edit" && ctrl.id && typeof ctrl.text === "string") {
        const entry = roomMessagesStore.get(ctrl.id);
        if (!entry) return;
        if (String(entry.senderUsername || "").toLowerCase() !== String(senderName || "").toLowerCase()) return;
        entry.text = ctrl.text;
        entry.isEdited = true;
        if (entry.bubbleEl) entry.bubbleEl.textContent = ctrl.text;
        if (!entry.editedEl && entry.metaEl) {
            const tag = document.createElement("span");
            tag.className = "message-edited-tag";
            tag.textContent = "edited";
            entry.metaEl.insertBefore(tag, entry.tickEl || null);
            entry.editedEl = tag;
        }
        if (roomPinnedMessage && roomPinnedMessage.id === ctrl.id) {
            roomPinnedMessage = { ...roomPinnedMessage, text: ctrl.text };
            renderActivePinnedBar();
        }
        return;
    }

    if (ctrl.action === "delete" && ctrl.id) {
        const entry = roomMessagesStore.get(ctrl.id);
        const isSender = entry && String(entry.senderUsername || "").toLowerCase() === String(senderName || "").toLowerCase();
        if (!isSender && !canModerateRoom(senderName)) return;
        if (entry && entry.row) {
            entry.row.remove();
            messageCount = Math.max(0, messageCount - 1);
            updateMessageCountDisplay();
        }
        roomMessagesStore.delete(ctrl.id);
        roomMessageElements.delete(ctrl.id);
        if (roomPinnedMessage && roomPinnedMessage.id === ctrl.id) {
            roomPinnedMessage = null;
            renderActivePinnedBar();
        }
        return;
    }

    if (ctrl.action === "pin") {
        if (!canModerateRoom(senderName)) return;
        roomPinnedMessage = ctrl.pinned || null;
        renderActivePinnedBar();
        if (roomPinnedMessage) {
            appendSystemMessage(`${senderName} pinned a message`);
        } else {
            appendSystemMessage(`${senderName} unpinned the message`);
        }
        return;
    }

    if (ctrl.action === "set-admin" && ctrl.target) {
        if (!isRoomOwner(senderName)) return;
        const targetLower = String(ctrl.target).toLowerCase();
        if (ctrl.isAdmin) {
            roomAdmins.add(targetLower);
            appendSystemMessage(`${ctrl.target} was made an admin by ${senderName}`);
        } else {
            roomAdmins.delete(targetLower);
            appendSystemMessage(`${ctrl.target} was removed as admin by ${senderName}`);
        }
        renderParticipantsLists();
        renderActivePinnedBar();
        return;
    }

    if (ctrl.action === "kick" && ctrl.target) {
        if (!canModerateRoom(senderName)) return;
        const targetLower = String(ctrl.target).toLowerCase();
        if (targetLower === myLower && !isRoomOwner(myName)) {
            showSnackbar(`You were kicked from room ${currentRoom}`);
            leaveChat();
            return;
        }
        appendSystemMessage(`${ctrl.target} was kicked by ${senderName}`);
        return;
    }

    if (ctrl.action === "ban" && ctrl.target) {
        if (!canModerateRoom(senderName)) return;
        const targetLower = String(ctrl.target).toLowerCase();
        roomBannedUsers.add(targetLower);
        roomAdmins.delete(targetLower);
        if (targetLower === myLower && !isRoomOwner(myName)) {
            showSnackbar(`You were banned from room ${currentRoom}`);
            leaveChat();
            return;
        }
        appendSystemMessage(`${ctrl.target} was banned by ${senderName}`);
        renderParticipantsLists();
        return;
    }

    if (ctrl.action === "unban" && ctrl.target) {
        if (!canModerateRoom(senderName)) return;
        roomBannedUsers.delete(String(ctrl.target).toLowerCase());
        renderRoomBannedLists();
        return;
    }

    if (ctrl.action === "sync-state") {
        if (roomOwnerName && !isRoomOwner(senderName) && !isRoomAdmin(senderName)) return;
        if (ctrl.owner) roomOwnerName = ctrl.owner;
        if (Array.isArray(ctrl.admins)) {
            roomAdmins = new Set(ctrl.admins.map((a) => String(a).toLowerCase()));
        }
        if (Array.isArray(ctrl.banned)) {
            roomBannedUsers = new Set(ctrl.banned.map((b) => String(b).toLowerCase()));
        }
        if (ctrl.pinned !== undefined) {
            roomPinnedMessage = ctrl.pinned;
        }
        if (roomBannedUsers.has(myLower) && !isRoomOwner(myName)) {
            showSnackbar(`You are banned from room ${currentRoom}`);
            leaveChat();
            return;
        }
        renderParticipantsLists();
        renderActivePinnedBar();
    }
}


// =========================
// PINNED MESSAGE BAR, EDIT MODE & MESSAGE ACTIONS
// =========================

function getActivePinnedMessage() {
    if (chatMode === "dm") return (activeDmDoc && activeDmDoc.pinnedMessage) || null;
    if (chatMode === "group") return (activeGroup && activeGroup.pinnedMessage) || null;
    if (chatMode === "room") return roomPinnedMessage || null;
    return null;
}

function canPinInActiveChat() {
    if (chatMode === "dm") return Boolean(activeDm && currentUserProfile);
    if (chatMode === "group") return Boolean(activeGroup && currentUserProfile && canModerateGroup(activeGroup, currentUserProfile.uid));
    if (chatMode === "room") return canModerateRoom(getMyRoomIdentityName());
    return false;
}

function renderActivePinnedBar() {
    const pinned = getActivePinnedMessage();
    const canUnpin = canPinInActiveChat();
    const inWorkspace = isSignedInWorkspace();

    const applyBar = (barEl, textEl, unpinEl, show) => {
        if (!barEl) return;
        barEl.classList.toggle("hidden", !show);
        if (!show || !pinned) return;
        const prefix = pinned.senderUsername ? `@${pinned.senderUsername}: ` : "";
        if (textEl) textEl.textContent = `${prefix}${pinned.text || ""}`;
        if (unpinEl) unpinEl.classList.toggle("hidden", !canUnpin);
    };

    applyBar(wsPinnedBar, wsPinnedText, wsUnpinBtn, Boolean(pinned && inWorkspace && chatMode));
    applyBar(guestPinnedBar, guestPinnedText, guestUnpinBtn, Boolean(pinned && !inWorkspace && chatMode === "room"));
}

function jumpToPinnedMessage() {
    const pinned = getActivePinnedMessage();
    if (!pinned || !pinned.id) return;
    const container = getActiveMessagesContainer();
    if (!container) return;
    const targetRow = container.querySelector(`[data-message-id="${CSS.escape(pinned.id)}"]`);
    if (!targetRow) {
        showSnackbar("Pinned message is not in the current view");
        return;
    }
    targetRow.scrollIntoView({ behavior: "smooth", block: "center" });
    targetRow.classList.remove("message-highlight");
    void targetRow.offsetWidth;
    targetRow.classList.add("message-highlight");
    setTimeout(() => targetRow.classList.remove("message-highlight"), 1500);
}

async function unpinActiveMessage() {
    if (!canPinInActiveChat()) {
        showSnackbar("Only owners and admins can unpin messages");
        return;
    }
    try {
        if (chatMode === "dm" && activeDm) {
            await pinDirectMessage(activeDm.id, null);
        } else if (chatMode === "group" && activeGroup) {
            await pinGroupMessage(activeGroup.id, null);
        } else if (chatMode === "room") {
            roomPinnedMessage = null;
            renderActivePinnedBar();
            sendRoomControlPacket({ action: "pin", pinned: null });
        }
        showSnackbar("Message unpinned");
    } catch (err) {
        console.error("Unpin failed:", err);
        showSnackbar("Could not unpin message");
    }
}

if (wsPinnedJumpBtn) wsPinnedJumpBtn.addEventListener("click", jumpToPinnedMessage);
if (guestPinnedJumpBtn) guestPinnedJumpBtn.addEventListener("click", jumpToPinnedMessage);
if (wsUnpinBtn) wsUnpinBtn.addEventListener("click", unpinActiveMessage);
if (guestUnpinBtn) guestUnpinBtn.addEventListener("click", unpinActiveMessage);

function startEditingMessage(meta) {
    if (!meta || !meta.id) return;
    editingMessage = { mode: meta.mode, id: meta.id, text: meta.text || "" };
    const inputEl = getActiveComposerInput();
    if (isSignedInWorkspace()) {
        if (wsEditPreview) wsEditPreview.textContent = meta.text || "";
        if (wsEditBanner) wsEditBanner.classList.remove("hidden");
    } else {
        if (guestEditPreview) guestEditPreview.textContent = meta.text || "";
        if (guestEditBanner) guestEditBanner.classList.remove("hidden");
    }
    if (inputEl) {
        inputEl.value = meta.text || "";
        inputEl.focus();
        inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    }
}

function cancelEditingMessage() {
    editingMessage = null;
    if (wsEditBanner) wsEditBanner.classList.add("hidden");
    if (guestEditBanner) guestEditBanner.classList.add("hidden");
    if (wsEditPreview) wsEditPreview.textContent = "";
    if (guestEditPreview) guestEditPreview.textContent = "";
    const inputEl = getActiveComposerInput();
    if (inputEl && document.activeElement === inputEl) {
        inputEl.value = "";
    } else if (inputEl) {
        inputEl.value = "";
    }
}

if (wsCancelEditBtn) wsCancelEditBtn.addEventListener("click", cancelEditingMessage);
if (guestCancelEditBtn) guestCancelEditBtn.addEventListener("click", cancelEditingMessage);

function formatSeenTimestamp(dateInput) {
    if (!dateInput) return "Just now";
    const d = typeof dateInput.toDate === "function"
        ? dateInput.toDate()
        : (dateInput instanceof Date ? dateInput : new Date(dateInput));
    if (Number.isNaN(d.getTime())) return "Just now";

    const now = new Date();
    const sameDay =
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate();
    const timePart = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    if (sameDay) {
        return `Today · ${timePart}`;
    }
    const datePart = d.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {})
    });
    return `${datePart} · ${timePart}`;
}

function getSeenEntriesForMessage(mode, messageId) {
    if (!messageId) return [];

    if (mode === "group") {
        const msg = latestGroupMessages.find((m) => m.id === messageId);
        if (!msg || !msg.seenBy || typeof msg.seenBy !== "object") return [];
        const list = [];
        Object.entries(msg.seenBy).forEach(([uid, info]) => {
            if (!info || uid === msg.senderId) return;
            list.push({
                uid,
                username: info.username || "member",
                displayName: info.displayName || info.username || "Member",
                isGuest: false,
                seenAt: info.seenAt || null,
                seenAtMs: toMillis(info.seenAt)
            });
        });
        list.sort((a, b) => b.seenAtMs - a.seenAtMs);
        return list;
    }

    if (mode === "room") {
        const entry = roomMessagesStore.get(messageId);
        if (!entry || !entry.seenBy) return [];
        const list = Array.from(entry.seenBy.values()).map((info) => ({
            uid: null,
            username: info.username || "Participant",
            displayName: info.displayName || info.username || "Participant",
            isGuest: Boolean(info.isGuest),
            seenAt: info.seenAt || null,
            seenAtMs: toMillis(info.seenAt)
        }));
        list.sort((a, b) => b.seenAtMs - a.seenAtMs);
        return list;
    }

    return [];
}

function renderMessageSeenModal() {
    if (!activeSeenViewerMessage || !msgSeenList) return;
    const { mode, id, text } = activeSeenViewerMessage;
    const entries = getSeenEntriesForMessage(mode, id);

    if (msgSeenPreview) msgSeenPreview.textContent = text || "";
    if (msgSeenSubtitle) {
        if (entries.length === 0) {
            msgSeenSubtitle.textContent = "Not seen by anyone else yet.";
        } else if (entries.length === 1) {
            msgSeenSubtitle.textContent = "Seen by 1 person";
        } else {
            msgSeenSubtitle.textContent = `Seen by ${entries.length} people`;
        }
    }

    msgSeenList.innerHTML = "";
    if (!entries.length) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "empty-hint";
        emptyLi.textContent = mode === "room"
            ? "When people in this room view this message, their name and time will appear here."
            : "When group members view this message, their name and time will appear here.";
        msgSeenList.appendChild(emptyLi);
        return;
    }

    entries.forEach((item) => {
        const cleanUsername = String(item.username || "").replace(/^@/, "").trim();
        const usernameLower = cleanUsername.toLowerCase();
        const isRegistered = Boolean(!item.isGuest && isValidUsernameFormat(cleanUsername));
        const cachedProfile = isRegistered ? getCachedPublicProfileSync(cleanUsername) : null;

        const li = document.createElement("li");
        li.className = "participant-item seen-by-row";

        const idBtn = document.createElement("button");
        idBtn.type = "button";
        idBtn.className = "participant-id-btn";
        idBtn.title = isRegistered ? `View @${cleanUsername}'s profile` : `View ${cleanUsername}'s info`;
        idBtn.addEventListener("click", () => {
            closeMessageSeenModal();
            if (isRegistered) {
                openUserProfileViewer(cachedProfile || cleanUsername);
            } else {
                openUserProfileViewer({
                    username: cleanUsername,
                    displayName: cleanUsername,
                    isGuest: true,
                    isOnline: true
                });
            }
        });

        const av = document.createElement("span");
        av.className = "avatar avatar-xs";
        av.setAttribute("aria-hidden", "true");
        if (isRegistered) av.dataset.profileAvatar = usernameLower;
        renderAvatar(av, {
            photoUrl: cachedProfile ? cachedProfile.photoUrl : "",
            name: (cachedProfile && cachedProfile.displayName) || item.displayName || cleanUsername
        });

        const lbl = document.createElement("span");
        lbl.className = "participant-label-text";
        if (isRegistered) {
            lbl.dataset.profileSender = usernameLower;
            const dName = (cachedProfile && cachedProfile.displayName) || item.displayName;
            lbl.textContent = (dName && dName !== cleanUsername)
                ? `${dName} · @${cleanUsername}`
                : `@${cleanUsername}`;
        } else {
            lbl.textContent = item.isGuest ? `${cleanUsername} · Guest` : cleanUsername;
        }

        idBtn.appendChild(av);
        idBtn.appendChild(lbl);

        const timeEl = document.createElement("span");
        timeEl.className = "seen-by-time tabular-nums";
        timeEl.textContent = formatSeenTimestamp(item.seenAt);

        li.appendChild(idBtn);
        li.appendChild(timeEl);
        msgSeenList.appendChild(li);

        if (isRegistered) {
            fetchCachedPublicProfile(cleanUsername);
        }
    });
}

function openMessageSeenModal(meta) {
    if (!messageSeenOverlay || !meta || !meta.id) return;
    if (meta.mode !== "group" && meta.mode !== "room") return;
    activeSeenViewerMessage = {
        mode: meta.mode,
        id: meta.id,
        text: meta.text || ""
    };
    renderMessageSeenModal();
    messageSeenOverlay.classList.add("open");
    messageSeenOverlay.setAttribute("aria-hidden", "false");
}

function closeMessageSeenModal() {
    if (!messageSeenOverlay) return;
    messageSeenOverlay.classList.remove("open");
    messageSeenOverlay.setAttribute("aria-hidden", "true");
    activeSeenViewerMessage = null;
}

if (closeMessageSeen) closeMessageSeen.addEventListener("click", closeMessageSeenModal);
if (messageSeenOverlay) {
    messageSeenOverlay.addEventListener("click", (event) => {
        if (event.target === messageSeenOverlay) closeMessageSeenModal();
    });
}

function openMessageActionMenu(meta) {
    if (!messageActionOverlay || !meta || !meta.id) return;
    selectedActionMessage = meta;

    if (msgActionPreview) {
        msgActionPreview.textContent = meta.text || "";
    }

    const canEdit = Boolean(meta.isSelf);
    const canPin = canPinInActiveChat();
    const pinned = getActivePinnedMessage();
    const isPinned = Boolean(pinned && pinned.id === meta.id);
    const showSeenBy = meta.mode === "group" || meta.mode === "room";

    let canDeleteAll = Boolean(meta.isSelf);
    if (!canDeleteAll && meta.mode === "group" && activeGroup && currentUserProfile) {
        canDeleteAll = canModerateGroup(activeGroup, currentUserProfile.uid);
    } else if (!canDeleteAll && meta.mode === "room") {
        canDeleteAll = canModerateRoom(getMyRoomIdentityName());
    }

    if (msgActionEditBtn) msgActionEditBtn.classList.toggle("hidden", !canEdit);
    if (msgActionPinBtn) msgActionPinBtn.classList.toggle("hidden", !canPin);
    if (msgActionPinLabel) msgActionPinLabel.textContent = isPinned ? "Unpin message" : "Pin message";
    if (msgActionSeenByBtn) {
        msgActionSeenByBtn.classList.toggle("hidden", !showSeenBy);
        if (showSeenBy && msgActionSeenByCount) {
            const seenEntries = getSeenEntriesForMessage(meta.mode, meta.id);
            msgActionSeenByCount.textContent = String(seenEntries.length);
        }
    }
    if (msgActionDeleteAllBtn) msgActionDeleteAllBtn.classList.toggle("hidden", !canDeleteAll);

    messageActionOverlay.classList.add("open");
    messageActionOverlay.setAttribute("aria-hidden", "false");
}

function closeMessageActionMenu() {
    if (!messageActionOverlay) return;
    messageActionOverlay.classList.remove("open");
    messageActionOverlay.setAttribute("aria-hidden", "true");
    selectedActionMessage = null;
}

if (closeMessageAction) closeMessageAction.addEventListener("click", closeMessageActionMenu);
if (messageActionOverlay) {
    messageActionOverlay.addEventListener("click", (event) => {
        if (event.target === messageActionOverlay) closeMessageActionMenu();
    });
}

if (msgActionEditBtn) {
    msgActionEditBtn.addEventListener("click", () => {
        const meta = selectedActionMessage;
        closeMessageActionMenu();
        if (meta && meta.isSelf) {
            startEditingMessage(meta);
        }
    });
}

if (msgActionSeenByBtn) {
    msgActionSeenByBtn.addEventListener("click", () => {
        const meta = selectedActionMessage;
        closeMessageActionMenu();
        if (meta && (meta.mode === "group" || meta.mode === "room")) {
            openMessageSeenModal(meta);
        }
    });
}

if (msgActionPinBtn) {
    msgActionPinBtn.addEventListener("click", async () => {
        const meta = selectedActionMessage;
        closeMessageActionMenu();
        if (!meta || !canPinInActiveChat()) return;

        const pinned = getActivePinnedMessage();
        const isAlreadyPinned = Boolean(pinned && pinned.id === meta.id);
        const myActorName = currentUserProfile ? currentUserProfile.username : getMyRoomIdentityName();
        const nextPinned = isAlreadyPinned
            ? null
            : {
                id: meta.id,
                text: String(meta.text || "").slice(0, 300),
                senderUsername: meta.senderUsername || "User",
                pinnedBy: currentUserProfile ? currentUserProfile.uid : myActorName
            };

        try {
            if (meta.mode === "dm" && activeDm) {
                await pinDirectMessage(activeDm.id, nextPinned);
            } else if (meta.mode === "group" && activeGroup) {
                await pinGroupMessage(activeGroup.id, nextPinned);
            } else if (meta.mode === "room") {
                roomPinnedMessage = nextPinned;
                renderActivePinnedBar();
                sendRoomControlPacket({ action: "pin", pinned: nextPinned });
            }
            showSnackbar(nextPinned ? "Message pinned" : "Message unpinned");
        } catch (err) {
            console.error("Pin toggle failed:", err);
            showSnackbar("Could not update pinned message");
        }
    });
}

if (msgActionDeleteMeBtn) {
    msgActionDeleteMeBtn.addEventListener("click", async () => {
        const meta = selectedActionMessage;
        closeMessageActionMenu();
        if (!meta) return;

        try {
            if (meta.mode === "dm" && activeDm && currentUserProfile) {
                await deleteDirectMessageForMe(activeDm.id, meta.id, currentUserProfile.uid);
            } else if (meta.mode === "group" && activeGroup && currentUserProfile) {
                await deleteGroupMessageForMe(activeGroup.id, meta.id, currentUserProfile.uid);
            } else if (meta.mode === "room") {
                const entry = roomMessagesStore.get(meta.id);
                if (entry && entry.row) {
                    entry.row.remove();
                    messageCount = Math.max(0, messageCount - 1);
                    updateMessageCountDisplay();
                }
                roomMessagesStore.delete(meta.id);
                roomMessageElements.delete(meta.id);
            }
            showSnackbar("Deleted for you");
        } catch (err) {
            console.error("Delete for me failed:", err);
            showSnackbar("Could not delete message");
        }
    });
}

if (msgActionDeleteAllBtn) {
    msgActionDeleteAllBtn.addEventListener("click", async () => {
        const meta = selectedActionMessage;
        closeMessageActionMenu();
        if (!meta) return;

        const pinned = getActivePinnedMessage();
        const pinnedId = pinned ? pinned.id : null;

        try {
            if (meta.mode === "dm" && activeDm) {
                await deleteDirectMessageForEveryone(activeDm.id, meta.id, pinnedId);
            } else if (meta.mode === "group" && activeGroup) {
                await deleteGroupMessageForEveryone(activeGroup.id, meta.id, pinnedId);
            } else if (meta.mode === "room") {
                const entry = roomMessagesStore.get(meta.id);
                if (entry && entry.row) {
                    entry.row.remove();
                    messageCount = Math.max(0, messageCount - 1);
                    updateMessageCountDisplay();
                }
                roomMessagesStore.delete(meta.id);
                roomMessageElements.delete(meta.id);
                if (roomPinnedMessage && roomPinnedMessage.id === meta.id) {
                    roomPinnedMessage = null;
                    renderActivePinnedBar();
                }
                sendRoomControlPacket({ action: "delete", id: meta.id });
            }
            showSnackbar("Deleted for everyone");
        } catch (err) {
            console.error("Delete for everyone failed:", err);
            showSnackbar("Could not delete message for everyone");
        }
    });
}


// =========================
// ONE-CLICK DELETE ALL DM MESSAGES
// =========================

function openClearDmModal() {
    if (!clearDmOverlay || !activeDm) return;
    if (clearDmSubtitle) {
        clearDmSubtitle.textContent = `Clear your conversation with @${activeDm.otherUsername} only for yourself, or permanently delete all messages for both people.`;
    }
    clearDmOverlay.classList.add("open");
    clearDmOverlay.setAttribute("aria-hidden", "false");
}

function closeClearDmModal() {
    if (!clearDmOverlay) return;
    clearDmOverlay.classList.remove("open");
    clearDmOverlay.setAttribute("aria-hidden", "true");
}

if (closeClearDm) closeClearDm.addEventListener("click", closeClearDmModal);
if (clearDmCancelBtn) clearDmCancelBtn.addEventListener("click", closeClearDmModal);
if (clearDmOverlay) {
    clearDmOverlay.addEventListener("click", (event) => {
        if (event.target === clearDmOverlay) closeClearDmModal();
    });
}

if (clearDmForMeBtn) {
    clearDmForMeBtn.addEventListener("click", async () => {
        if (!activeDm || !currentUserProfile) return;
        clearDmForMeBtn.disabled = true;
        try {
            const isA = activeDmDoc
                ? activeDmDoc.participantA === currentUserProfile.uid
                : activeDm.id.startsWith(`${currentUserProfile.uid}_`);
            await clearAllDmMessagesForMe(activeDm.id, isA);
            closeClearDmModal();
            showSnackbar("All messages cleared for you");
        } catch (err) {
            console.error("Clear DM for me failed:", err);
            showSnackbar("Could not clear messages");
        } finally {
            clearDmForMeBtn.disabled = false;
        }
    });
}

if (clearDmForEveryoneBtn) {
    clearDmForEveryoneBtn.addEventListener("click", async () => {
        if (!activeDm || !currentUserProfile) return;
        clearDmForEveryoneBtn.disabled = true;
        try {
            await deleteAllDmMessagesForEveryone(activeDm.id);
            closeClearDmModal();
            showSnackbar("All DM messages deleted for everyone");
        } catch (err) {
            console.error("Delete all DM messages failed:", err);
            showSnackbar("Could not delete all messages");
        } finally {
            clearDmForEveryoneBtn.disabled = false;
        }
    });
}


// =========================
// PERMANENT GROUPS (SIDEBAR, + FAB, CHAT, MODERATION & INVITE LINKS)
// =========================

function isGroupOwner(group, uid) {
    return Boolean(group && uid && group.ownerId === uid);
}

function isGroupAdmin(group, uid) {
    return Boolean(group && uid && Array.isArray(group.adminIds) && group.adminIds.includes(uid));
}

function canModerateGroup(group, uid) {
    return isGroupOwner(group, uid) || isGroupAdmin(group, uid);
}

function buildGroupShareUrl(groupId) {
    const url = new URL(window.location.pathname || "/", window.location.origin);
    url.searchParams.set("group", String(groupId || "").trim());
    return url.toString();
}

async function shareGroupInvite(group) {
    if (!group || !group.id) return;
    const shareUrl = buildGroupShareUrl(group.id);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
            await navigator.share({
                title: `Join ${group.name} on ChatSphere`,
                text: `Join my permanent ChatSphere group "${group.name}"`,
                url: shareUrl
            });
            return;
        } catch (err) {
            if (err && err.name === "AbortError") return;
        }
    }
    await copyTextToClipboard(shareUrl, null, "Group invite link copied");
}

function cleanupActiveGroupListeners() {
    if (groupDocUnsubscribe) {
        groupDocUnsubscribe();
        groupDocUnsubscribe = null;
    }
    if (groupMessagesUnsubscribe) {
        groupMessagesUnsubscribe();
        groupMessagesUnsubscribe = null;
    }
    if (groupRequestsUnsubscribe) {
        groupRequestsUnsubscribe();
        groupRequestsUnsubscribe = null;
    }
    activeGroup = null;
    activeGroupRequests = [];
    latestGroupMessages = [];
    markingGroupSeenIds.clear();
    pendingGroupSeen = { groupId: null, ids: new Set() };
    if (wsGroupReqBadge) wsGroupReqBadge.classList.add("hidden");
}

function flushPendingGroupSeenReceipts() {
    if (
        chatMode !== "group" ||
        !activeGroup ||
        !currentUserProfile ||
        document.visibilityState !== "visible" ||
        pendingGroupSeen.groupId !== activeGroup.id ||
        pendingGroupSeen.ids.size === 0
    ) {
        return;
    }
    const ids = Array.from(pendingGroupSeen.ids);
    pendingGroupSeen.ids.clear();
    ids.forEach((id) => markingGroupSeenIds.add(id));
    markGroupMessagesAsSeen(activeGroup.id, ids, currentUserProfile).catch((err) => {
        ids.forEach((id) => markingGroupSeenIds.delete(id));
        console.warn("Failed flushing group seen receipts:", err);
    });
}

function renderGroupsSidebar() {
    if (!wsGroupsList || !currentUserProfile) return;
    if (!myGroupsList.length) {
        wsGroupsList.innerHTML = '<p class="empty-hint">No groups yet. Tap the + button below to create or explore permanent groups.</p>';
        return;
    }

    wsGroupsList.innerHTML = "";
    myGroupsList.forEach((group) => {
        const isActive = chatMode === "group" && activeGroup && activeGroup.id === group.id;
        const row = document.createElement("button");
        row.type = "button";
        row.className = isActive ? "dm-thread-row active" : "dm-thread-row";

        const avatarEl = document.createElement("span");
        avatarEl.className = "avatar avatar-md";
        avatarEl.setAttribute("aria-hidden", "true");
        renderAvatar(avatarEl, { photoUrl: "", name: group.name || "Group" });

        const info = document.createElement("div");
        info.className = "dm-thread-info";

        const top = document.createElement("div");
        top.className = "dm-thread-top";

        const nameEl = document.createElement("span");
        nameEl.className = "dm-thread-name";
        nameEl.textContent = group.name || "Permanent Group";

        const badge = document.createElement("span");
        badge.className = "group-vis-badge";
        badge.textContent = group.visibility === "private" ? "Private" : "Public";

        top.appendChild(nameEl);
        top.appendChild(badge);

        const preview = document.createElement("p");
        preview.className = "dm-thread-preview";
        if (group.lastMessageText) {
            preview.textContent = group.lastMessageSenderName
                ? `@${group.lastMessageSenderName}: ${group.lastMessageText}`
                : group.lastMessageText;
        } else {
            const memberCount = Array.isArray(group.memberIds) ? group.memberIds.length : 1;
            preview.textContent = `${memberCount} ${memberCount === 1 ? "member" : "members"} · Permanent group`;
        }

        info.appendChild(top);
        info.appendChild(preview);

        row.appendChild(avatarEl);
        row.appendChild(info);
        row.addEventListener("click", () => openGroupChat(group));
        wsGroupsList.appendChild(row);
    });
}

function updateActiveGroupHeaderUI() {
    if (!activeGroup) return;
    renderAvatar(wsGroupAvatar, { photoUrl: "", name: activeGroup.name || "Group" });
    if (wsGroupHeading) wsGroupHeading.textContent = activeGroup.name || "Permanent Group";

    const membersCount = Array.isArray(activeGroup.memberIds) ? activeGroup.memberIds.length : 1;
    const visLabel = activeGroup.visibility === "private" ? "Private" : "Public";
    const approvalSuffix = activeGroup.requireApproval ? " · Approval on" : "";
    if (wsGroupSubtitle) {
        wsGroupSubtitle.textContent = `${membersCount} ${membersCount === 1 ? "member" : "members"} · ${visLabel}${approvalSuffix}`;
    }

    if (wsGroupReqBadge) {
        const showBadge = Boolean(
            currentUserProfile &&
            canModerateGroup(activeGroup, currentUserProfile.uid) &&
            activeGroupRequests.length > 0
        );
        wsGroupReqBadge.classList.toggle("hidden", !showBadge);
        wsGroupReqBadge.textContent = String(activeGroupRequests.length);
    }
}

function renderActiveGroupMessages() {
    if (chatMode !== "group" || !activeGroup || !currentUserProfile) return;
    const container = getActiveMessagesContainer();
    if (container) container.innerHTML = "";
    messageCount = 0;

    const myUid = currentUserProfile.uid;
    const visible = latestGroupMessages.filter(
        (m) => !(Array.isArray(m.deletedFor) && m.deletedFor.includes(myUid))
    );

    if (!visible.length) {
        appendSystemMessage(`Welcome to ${activeGroup.name}. Permanent group history is saved automatically.`);
    }

    const unseenIds = [];

    visible.forEach((msg) => {
        const isMine = msg.senderId === myUid;
        const seenMap = (msg.seenBy && typeof msg.seenBy === "object") ? msg.seenBy : null;
        const seenByOthersCount = seenMap
            ? Object.keys(seenMap).filter((uid) => uid !== msg.senderId).length
            : 0;

        appendChatBubble({
            id: msg.id,
            text: msg.text,
            direction: isMine ? "sent" : "received",
            senderLabel: isMine ? null : `@${msg.senderUsername || "member"}`,
            senderUsername: msg.senderUsername || (isMine ? currentUserProfile.username : null),
            isGuestSender: false,
            showAvatar: true,
            timeDate: msg.createdAt,
            tickStatus: isMine ? (seenByOthersCount > 0 ? "seen" : "delivered") : null,
            isEdited: Boolean(msg.editedAt),
            messageMeta: {
                mode: "group",
                id: msg.id,
                text: msg.text,
                senderUsername: msg.senderUsername || "member",
                senderId: msg.senderId,
                isSelf: isMine
            }
        });

        if (!isMine && !(seenMap && seenMap[myUid]) && !markingGroupSeenIds.has(msg.id)) {
            unseenIds.push(msg.id);
        }
    });

    updateMessageCountDisplay();

    // Mark unread group messages as seen with server timestamp
    if (unseenIds.length > 0) {
        if (document.visibilityState === "visible") {
            unseenIds.forEach((id) => markingGroupSeenIds.add(id));
            markGroupMessagesAsSeen(activeGroup.id, unseenIds, currentUserProfile).catch((err) => {
                unseenIds.forEach((id) => markingGroupSeenIds.delete(id));
                console.warn("Failed marking group messages seen:", err);
            });
        } else {
            pendingGroupSeen.groupId = activeGroup.id;
            unseenIds.forEach((id) => pendingGroupSeen.ids.add(id));
        }
    }

    // Live-refresh Seen By modal if currently open for a group message
    if (
        activeSeenViewerMessage &&
        activeSeenViewerMessage.mode === "group" &&
        messageSeenOverlay &&
        messageSeenOverlay.classList.contains("open")
    ) {
        renderMessageSeenModal();
    }
}

function syncGroupRequestsSubscription() {
    if (!activeGroup || !currentUserProfile) return;
    const shouldWatch = canModerateGroup(activeGroup, currentUserProfile.uid);
    if (shouldWatch && !groupRequestsUnsubscribe) {
        groupRequestsUnsubscribe = subscribeGroupJoinRequests(activeGroup.id, (reqs) => {
            activeGroupRequests = reqs;
            updateActiveGroupHeaderUI();
            if (groupInfoOverlay && groupInfoOverlay.classList.contains("open")) {
                renderGroupInfoSheetContent();
            }
        });
    } else if (!shouldWatch && groupRequestsUnsubscribe) {
        groupRequestsUnsubscribe();
        groupRequestsUnsubscribe = null;
        activeGroupRequests = [];
        updateActiveGroupHeaderUI();
    }
}

function openGroupChat(group) {
    if (!currentUserProfile || !group || !group.id) {
        openAuthModal("main");
        return;
    }

    closeWsSearchOverlay();
    cancelEditingMessage();

    if (socket) {
        intentionalClose = true;
        socket.close();
        socket = null;
    }
    cleanupActiveDmListeners();
    cleanupActiveGroupListeners();

    chatMode = "group";
    currentRoom = null;
    activeGroup = { ...group };

    syncWorkspaceRightPaneUI();
    renderDmInbox();
    renderGroupsSidebar();
    updateActiveGroupHeaderUI();
    renderActivePinnedBar();

    const activeMsgs = getActiveMessagesContainer();
    if (activeMsgs) activeMsgs.innerHTML = "";
    messageCount = 0;
    updateMessageCountDisplay();

    const groupId = group.id;

    groupDocUnsubscribe = subscribeGroupDoc(groupId, (updatedGroup) => {
        if (!updatedGroup) {
            showSnackbar("This permanent group was deleted");
            leaveChat();
            return;
        }
        const myUid = currentUserProfile ? currentUserProfile.uid : "";
        const isBanned = Array.isArray(updatedGroup.bannedIds) && updatedGroup.bannedIds.includes(myUid);
        const isMember = Array.isArray(updatedGroup.memberIds) && updatedGroup.memberIds.includes(myUid);

        if (isBanned) {
            showSnackbar(`You were banned from ${updatedGroup.name}`);
            leaveChat();
            return;
        }
        if (!isMember) {
            showSnackbar(`You are no longer in ${updatedGroup.name}`);
            leaveChat();
            return;
        }

        activeGroup = updatedGroup;
        updateActiveGroupHeaderUI();
        renderActivePinnedBar();
        syncGroupRequestsSubscription();
        if (groupInfoOverlay && groupInfoOverlay.classList.contains("open")) {
            renderGroupInfoSheetContent();
        }
    });

    syncGroupRequestsSubscription();

    groupMessagesUnsubscribe = subscribeGroupMessages(groupId, (msgs) => {
        latestGroupMessages = msgs;
        renderActiveGroupMessages();
    });
}

// Create / Explore Permanent Group Modal (+ FAB)
function setCreateGroupTab(tab) {
    const isCreate = tab === "create";
    if (groupTabCreate) {
        groupTabCreate.classList.toggle("active", isCreate);
        groupTabCreate.setAttribute("aria-selected", String(isCreate));
    }
    if (groupTabExplore) {
        groupTabExplore.classList.toggle("active", !isCreate);
        groupTabExplore.setAttribute("aria-selected", String(!isCreate));
    }
    if (groupCreatePanel) groupCreatePanel.classList.toggle("hidden", !isCreate);
    if (groupExplorePanel) groupExplorePanel.classList.toggle("hidden", isCreate);

    if (!isCreate) {
        loadExplorePublicGroups();
    }
}

function updateDraftGroupVisibilityUI(vis) {
    draftGroupVisibility = vis === "private" ? "private" : "public";
    const isPublic = draftGroupVisibility === "public";
    if (groupVisPublic) {
        groupVisPublic.classList.toggle("active", isPublic);
        groupVisPublic.setAttribute("aria-pressed", String(isPublic));
    }
    if (groupVisPrivate) {
        groupVisPrivate.classList.toggle("active", !isPublic);
        groupVisPrivate.setAttribute("aria-pressed", String(!isPublic));
    }
    if (groupVisHint) {
        groupVisHint.textContent = isPublic
            ? "Public groups appear in Explore Public and can also be joined via invite link."
            : "Private groups are hidden from public listings and can only be joined with the invite link.";
    }
}

function updateDraftGroupApprovalUI(required) {
    draftGroupRequireApproval = Boolean(required);
    if (groupApprovalToggle) {
        groupApprovalToggle.setAttribute("aria-checked", String(draftGroupRequireApproval));
        groupApprovalToggle.classList.toggle("checked", draftGroupRequireApproval);
    }
}

function openCreateGroupModal(initialTab = "create") {
    if (!createGroupOverlay) return;
    if (!currentUserProfile) {
        openAuthModal("main");
        return;
    }
    if (groupNameInput) groupNameInput.value = "";
    if (groupDescInput) groupDescInput.value = "";
    if (createGroupError) createGroupError.textContent = "";
    updateDraftGroupVisibilityUI("public");
    updateDraftGroupApprovalUI(false);
    setCreateGroupTab(initialTab);
    createGroupOverlay.classList.add("open");
    createGroupOverlay.setAttribute("aria-hidden", "false");
}

function closeCreateGroupModal() {
    if (!createGroupOverlay) return;
    createGroupOverlay.classList.remove("open");
    createGroupOverlay.setAttribute("aria-hidden", "true");
}

if (wsCreateGroupFab) wsCreateGroupFab.addEventListener("click", () => openCreateGroupModal("create"));
if (closeCreateGroup) closeCreateGroup.addEventListener("click", closeCreateGroupModal);
if (createGroupOverlay) {
    createGroupOverlay.addEventListener("click", (event) => {
        if (event.target === createGroupOverlay) closeCreateGroupModal();
    });
}
if (groupTabCreate) groupTabCreate.addEventListener("click", () => setCreateGroupTab("create"));
if (groupTabExplore) groupTabExplore.addEventListener("click", () => setCreateGroupTab("explore"));
if (groupVisPublic) groupVisPublic.addEventListener("click", () => updateDraftGroupVisibilityUI("public"));
if (groupVisPrivate) groupVisPrivate.addEventListener("click", () => updateDraftGroupVisibilityUI("private"));
if (groupApprovalToggle) {
    groupApprovalToggle.addEventListener("click", () => updateDraftGroupApprovalUI(!draftGroupRequireApproval));
}

if (createGroupForm) {
    createGroupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!currentUserProfile) return;
        const name = String(groupNameInput ? groupNameInput.value : "").trim();
        const description = String(groupDescInput ? groupDescInput.value : "").trim();

        if (name.length < 2) {
            if (createGroupError) createGroupError.textContent = "Group name must be at least 2 characters.";
            if (groupNameInput) groupNameInput.focus();
            return;
        }
        if (createGroupError) createGroupError.textContent = "";
        if (createGroupSubmit) createGroupSubmit.disabled = true;

        try {
            const created = await createPermanentGroup({
                myProfile: currentUserProfile,
                name,
                description,
                visibility: draftGroupVisibility,
                requireApproval: draftGroupRequireApproval
            });
            closeCreateGroupModal();
            openGroupChat(created);
            showSnackbar(`Created "${created.name}"`);
        } catch (err) {
            console.error("Create group failed:", err);
            if (createGroupError) createGroupError.textContent = err.message || "Could not create group.";
        } finally {
            if (createGroupSubmit) createGroupSubmit.disabled = false;
        }
    });
}

async function loadExplorePublicGroups() {
    if (!publicGroupsList || !currentUserProfile) return;
    publicGroupsList.innerHTML = '<p class="empty-hint">Loading public groups...</p>';
    try {
        const groups = await listPublicGroups();
        if (!groups.length) {
            publicGroupsList.innerHTML = '<p class="empty-hint">No public groups yet. Create the first one in the Create Group tab.</p>';
            return;
        }
        publicGroupsList.innerHTML = "";
        const myUid = currentUserProfile.uid;

        groups.forEach((group) => {
            const isMember = Array.isArray(group.memberIds) && group.memberIds.includes(myUid);
            const isBanned = Array.isArray(group.bannedIds) && group.bannedIds.includes(myUid);
            const memberCount = Array.isArray(group.memberIds) ? group.memberIds.length : 1;

            const row = document.createElement("div");
            row.className = "dm-result-row";

            const left = document.createElement("div");
            left.className = "dm-result-identity";

            const av = document.createElement("span");
            av.className = "avatar avatar-sm";
            av.setAttribute("aria-hidden", "true");
            renderAvatar(av, { photoUrl: "", name: group.name });

            const copy = document.createElement("div");
            copy.className = "dm-result-copy";

            const title = document.createElement("span");
            title.className = "dm-result-name";
            title.textContent = group.name;

            const sub = document.createElement("span");
            sub.className = "dm-result-handle";
            sub.textContent = `${memberCount} ${memberCount === 1 ? "member" : "members"}${group.requireApproval ? " · Approval required" : ""}`;

            copy.appendChild(title);
            copy.appendChild(sub);
            left.appendChild(av);
            left.appendChild(copy);

            const actionBtn = document.createElement("button");
            actionBtn.type = "button";
            actionBtn.className = isMember ? "m3-btn m3-btn-tonal-sm" : "m3-btn m3-btn-primary ws-btn-compact";

            if (isBanned) {
                actionBtn.textContent = "Banned";
                actionBtn.disabled = true;
            } else if (isMember) {
                actionBtn.textContent = "Open";
                actionBtn.addEventListener("click", () => {
                    closeCreateGroupModal();
                    openGroupChat(group);
                });
            } else if (group.requireApproval) {
                actionBtn.textContent = "Request";
                actionBtn.addEventListener("click", async () => {
                    actionBtn.disabled = true;
                    try {
                        await requestToJoinGroup(group.id, currentUserProfile);
                        actionBtn.textContent = "Requested";
                        showSnackbar(`Join request sent to ${group.name}`);
                    } catch (err) {
                        console.error("Join request failed:", err);
                        actionBtn.disabled = false;
                        showSnackbar("Could not send join request");
                    }
                });
            } else {
                actionBtn.textContent = "Join";
                actionBtn.addEventListener("click", async () => {
                    actionBtn.disabled = true;
                    try {
                        await joinGroupDirectly(group.id, currentUserProfile);
                        const fresh = await getGroupById(group.id);
                        closeCreateGroupModal();
                        openGroupChat(fresh || group);
                        showSnackbar(`Joined ${group.name}`);
                    } catch (err) {
                        console.error("Direct join failed:", err);
                        actionBtn.disabled = false;
                        showSnackbar("Could not join group");
                    }
                });
            }

            row.appendChild(left);
            row.appendChild(actionBtn);
            publicGroupsList.appendChild(row);
        });
    } catch (err) {
        console.error("Failed loading public groups:", err);
        publicGroupsList.innerHTML = '<p class="empty-hint">Could not load public groups right now.</p>';
    }
}

if (refreshPublicGroupsBtn) {
    refreshPublicGroupsBtn.addEventListener("click", loadExplorePublicGroups);
}

// Group Details & Moderation Sheet
function openGroupInfoModal() {
    if (!groupInfoOverlay || !activeGroup || !currentUserProfile) return;
    pendingDeleteGroupConfirm = false;
    if (groupDeleteBtn) {
        const span = groupDeleteBtn.querySelector("span");
        if (span) span.textContent = "Delete permanent group";
    }
    renderGroupInfoSheetContent();
    groupInfoOverlay.classList.add("open");
    groupInfoOverlay.setAttribute("aria-hidden", "false");
}

function closeGroupInfoModal() {
    if (!groupInfoOverlay) return;
    groupInfoOverlay.classList.remove("open");
    groupInfoOverlay.setAttribute("aria-hidden", "true");
    pendingDeleteGroupConfirm = false;
}

if (closeGroupInfo) closeGroupInfo.addEventListener("click", closeGroupInfoModal);
if (groupInfoOverlay) {
    groupInfoOverlay.addEventListener("click", (event) => {
        if (event.target === groupInfoOverlay) closeGroupInfoModal();
    });
}
if (groupInfoShareLinkBtn) {
    groupInfoShareLinkBtn.addEventListener("click", () => {
        if (activeGroup) shareGroupInvite(activeGroup);
    });
}

function renderGroupInfoSheetContent() {
    if (!activeGroup || !currentUserProfile) return;
    const g = activeGroup;
    const myUid = currentUserProfile.uid;
    const myIsOwner = isGroupOwner(g, myUid);
    const myCanMod = canModerateGroup(g, myUid);

    renderAvatar(groupInfoAvatar, { photoUrl: "", name: g.name || "Group" });
    if (groupInfoName) groupInfoName.textContent = g.name || "Permanent Group";
    if (groupInfoVisibilityBadge) {
        groupInfoVisibilityBadge.textContent = g.visibility === "private" ? "Private · Link only" : "Public";
    }
    if (groupInfoCode) groupInfoCode.textContent = g.id;

    if (groupInfoDesc) {
        const desc = String(g.description || "").trim();
        groupInfoDesc.textContent = desc;
        groupInfoDesc.classList.toggle("hidden", !desc);
    }

    // Owner Settings Card
    if (groupOwnerSettingsCard) {
        groupOwnerSettingsCard.classList.toggle("hidden", !myIsOwner);
        if (myIsOwner) {
            const isPub = g.visibility !== "private";
            if (groupEditVisPublic) {
                groupEditVisPublic.classList.toggle("active", isPub);
                groupEditVisPublic.setAttribute("aria-pressed", String(isPub));
            }
            if (groupEditVisPrivate) {
                groupEditVisPrivate.classList.toggle("active", !isPub);
                groupEditVisPrivate.setAttribute("aria-pressed", String(!isPub));
            }
            if (groupEditApprovalToggle) {
                const reqOn = Boolean(g.requireApproval);
                groupEditApprovalToggle.setAttribute("aria-checked", String(reqOn));
                groupEditApprovalToggle.classList.toggle("checked", reqOn);
            }
        }
    }

    // Pending Join Requests (Owner & Admins)
    if (groupRequestsBlock && groupRequestsList) {
        const showReqs = Boolean(myCanMod && activeGroupRequests.length > 0);
        groupRequestsBlock.classList.toggle("hidden", !showReqs);
        if (groupRequestsCount) groupRequestsCount.textContent = String(activeGroupRequests.length);
        groupRequestsList.innerHTML = "";
        if (showReqs) {
            activeGroupRequests.forEach((req) => {
                const li = document.createElement("li");
                li.className = "participant-item mod-item";

                const top = document.createElement("div");
                top.className = "participant-top-row";

                const idBtn = document.createElement("button");
                idBtn.type = "button";
                idBtn.className = "participant-id-btn";
                idBtn.addEventListener("click", () => {
                    closeGroupInfoModal();
                    openUserProfileViewer(req.username);
                });

                const av = document.createElement("span");
                av.className = "avatar avatar-xs";
                renderAvatar(av, { photoUrl: req.photoUrl || "", name: req.displayName || req.username });

                const lbl = document.createElement("span");
                lbl.className = "participant-label-text";
                lbl.textContent = `@${req.username}`;

                idBtn.appendChild(av);
                idBtn.appendChild(lbl);
                top.appendChild(idBtn);

                const actions = document.createElement("div");
                actions.className = "mod-actions-row";

                const approveBtn = document.createElement("button");
                approveBtn.type = "button";
                approveBtn.className = "mod-chip mod-chip-primary";
                approveBtn.textContent = "Approve";
                approveBtn.addEventListener("click", async () => {
                    approveBtn.disabled = true;
                    try {
                        await approveGroupJoinRequest(g.id, req);
                        showSnackbar(`Approved @${req.username}`);
                    } catch (err) {
                        console.error("Approve request failed:", err);
                        approveBtn.disabled = false;
                        showSnackbar("Could not approve request");
                    }
                });

                const declineBtn = document.createElement("button");
                declineBtn.type = "button";
                declineBtn.className = "mod-chip mod-chip-danger";
                declineBtn.textContent = "Decline";
                declineBtn.addEventListener("click", async () => {
                    declineBtn.disabled = true;
                    try {
                        await declineGroupJoinRequest(g.id, req.uid);
                        showSnackbar(`Declined @${req.username}`);
                    } catch (err) {
                        console.error("Decline request failed:", err);
                        declineBtn.disabled = false;
                        showSnackbar("Could not decline request");
                    }
                });

                actions.appendChild(approveBtn);
                actions.appendChild(declineBtn);
                li.appendChild(top);
                li.appendChild(actions);
                groupRequestsList.appendChild(li);
            });
        }
    }

    // Members List & Inline Moderation
    const memberIds = Array.isArray(g.memberIds) ? g.memberIds : [];
    const usernameMap = g.memberUsernames || {};
    if (groupMembersCount) groupMembersCount.textContent = String(memberIds.length);
    if (groupMembersList) {
        groupMembersList.innerHTML = "";
        memberIds.forEach((uid) => {
            const uname = usernameMap[uid] || (uid === g.ownerId ? g.ownerUsername : "member");
            const unameLower = String(uname || "").toLowerCase();
            const cachedProfile = isValidUsernameFormat(uname) ? getCachedPublicProfileSync(uname) : null;
            const targetIsOwner = uid === g.ownerId;
            const targetIsAdmin = isGroupAdmin(g, uid);
            const isMe = uid === myUid;

            const canToggleAdmin = myIsOwner && !isMe && !targetIsOwner;
            const canKickOrBan = myCanMod && !isMe && !targetIsOwner && (myIsOwner || !targetIsAdmin);

            const li = document.createElement("li");
            li.className = (canToggleAdmin || canKickOrBan) ? "participant-item mod-item" : "participant-item";

            const top = document.createElement("div");
            top.className = "participant-top-row";

            const idBtn = document.createElement("button");
            idBtn.type = "button";
            idBtn.className = "participant-id-btn";
            idBtn.addEventListener("click", () => {
                closeGroupInfoModal();
                openUserProfileViewer(cachedProfile || uname);
            });

            const av = document.createElement("span");
            av.className = "avatar avatar-xs";
            if (isValidUsernameFormat(uname)) av.dataset.profileAvatar = unameLower;
            renderAvatar(av, {
                photoUrl: cachedProfile ? cachedProfile.photoUrl : "",
                name: (cachedProfile && cachedProfile.displayName) || uname
            });

            const lbl = document.createElement("span");
            lbl.className = "participant-label-text";
            if (isValidUsernameFormat(uname)) lbl.dataset.profileSender = unameLower;
            lbl.textContent = (cachedProfile && cachedProfile.displayName && cachedProfile.displayName !== uname)
                ? `${cachedProfile.displayName} · @${uname}`
                : `@${uname}`;

            idBtn.appendChild(av);
            idBtn.appendChild(lbl);

            const roleEl = document.createElement("span");
            if (targetIsOwner) {
                roleEl.className = "role-tag role-tag-owner";
                roleEl.textContent = isMe ? "Owner · You" : "Owner";
            } else if (targetIsAdmin) {
                roleEl.className = "role-tag role-tag-admin";
                roleEl.textContent = isMe ? "Admin · You" : "Admin";
            } else {
                roleEl.className = "participant-role";
                roleEl.textContent = isMe ? "You" : "Member";
            }

            top.appendChild(idBtn);
            top.appendChild(roleEl);

            if (canToggleAdmin || canKickOrBan) {
                li.appendChild(top);
                const actions = document.createElement("div");
                actions.className = "mod-actions-row";

                if (canToggleAdmin) {
                    const adminBtn = document.createElement("button");
                    adminBtn.type = "button";
                    adminBtn.className = "mod-chip";
                    adminBtn.textContent = targetIsAdmin ? "Remove Admin" : "Make Admin";
                    adminBtn.addEventListener("click", async () => {
                        adminBtn.disabled = true;
                        try {
                            await setGroupAdminRole(g.id, uid, !targetIsAdmin);
                            showSnackbar(!targetIsAdmin ? `Promoted @${uname} to admin` : `Removed admin from @${uname}`);
                        } catch (err) {
                            console.error("Set admin failed:", err);
                            adminBtn.disabled = false;
                            showSnackbar("Could not update admin role");
                        }
                    });
                    actions.appendChild(adminBtn);
                }

                if (canKickOrBan) {
                    const kickBtn = document.createElement("button");
                    kickBtn.type = "button";
                    kickBtn.className = "mod-chip";
                    kickBtn.textContent = "Kick";
                    kickBtn.addEventListener("click", async () => {
                        kickBtn.disabled = true;
                        try {
                            await kickGroupMember(g.id, uid, myIsOwner);
                            showSnackbar(`Kicked @${uname}`);
                        } catch (err) {
                            console.error("Kick member failed:", err);
                            kickBtn.disabled = false;
                            showSnackbar("Could not kick member");
                        }
                    });
                    actions.appendChild(kickBtn);

                    const banBtn = document.createElement("button");
                    banBtn.type = "button";
                    banBtn.className = "mod-chip mod-chip-danger";
                    banBtn.textContent = "Ban";
                    banBtn.addEventListener("click", async () => {
                        banBtn.disabled = true;
                        try {
                            await banGroupMember(g.id, uid, myIsOwner);
                            showSnackbar(`Banned @${uname}`);
                        } catch (err) {
                            console.error("Ban member failed:", err);
                            banBtn.disabled = false;
                            showSnackbar("Could not ban member");
                        }
                    });
                    actions.appendChild(banBtn);
                }

                li.appendChild(actions);
            } else {
                li.appendChild(idBtn);
                li.appendChild(roleEl);
            }

            groupMembersList.appendChild(li);
            if (isValidUsernameFormat(uname)) {
                fetchCachedPublicProfile(uname);
            }
        });
    }

    // Banned Users List (Owner & Admins)
    const bannedIds = Array.isArray(g.bannedIds) ? g.bannedIds : [];
    if (groupBannedBlock && groupBannedList) {
        const showBanned = Boolean(myCanMod && bannedIds.length > 0);
        groupBannedBlock.classList.toggle("hidden", !showBanned);
        groupBannedList.innerHTML = "";
        if (showBanned) {
            bannedIds.forEach((uid) => {
                const uname = usernameMap[uid] || uid.slice(0, 10);
                const li = document.createElement("li");
                li.className = "participant-item";

                const lbl = document.createElement("span");
                lbl.className = "participant-label-text";
                lbl.textContent = usernameMap[uid] ? `@${uname}` : `User ${uname}`;

                const unbanBtn = document.createElement("button");
                unbanBtn.type = "button";
                unbanBtn.className = "mod-chip";
                unbanBtn.textContent = "Unban";
                unbanBtn.addEventListener("click", async () => {
                    unbanBtn.disabled = true;
                    try {
                        await unbanGroupMember(g.id, uid);
                        showSnackbar(`Unbanned @${uname}`);
                    } catch (err) {
                        console.error("Unban failed:", err);
                        unbanBtn.disabled = false;
                        showSnackbar("Could not unban user");
                    }
                });

                li.appendChild(lbl);
                li.appendChild(unbanBtn);
                groupBannedList.appendChild(li);
            });
        }
    }

    if (groupLeaveBtn) groupLeaveBtn.classList.toggle("hidden", myIsOwner);
    if (groupDeleteBtn) groupDeleteBtn.classList.toggle("hidden", !myIsOwner);
}

// Owner settings live updates
if (groupEditVisPublic) {
    groupEditVisPublic.addEventListener("click", async () => {
        if (!activeGroup || !currentUserProfile || !isGroupOwner(activeGroup, currentUserProfile.uid)) return;
        if (activeGroup.visibility === "public") return;
        try {
            await updateGroupSettings(activeGroup.id, { visibility: "public" });
            showSnackbar("Group is now Public");
        } catch (err) {
            console.error("Update visibility failed:", err);
            showSnackbar("Could not update group visibility");
        }
    });
}

if (groupEditVisPrivate) {
    groupEditVisPrivate.addEventListener("click", async () => {
        if (!activeGroup || !currentUserProfile || !isGroupOwner(activeGroup, currentUserProfile.uid)) return;
        if (activeGroup.visibility === "private") return;
        try {
            await updateGroupSettings(activeGroup.id, { visibility: "private" });
            showSnackbar("Group is now Private (link only)");
        } catch (err) {
            console.error("Update visibility failed:", err);
            showSnackbar("Could not update group visibility");
        }
    });
}

if (groupEditApprovalToggle) {
    groupEditApprovalToggle.addEventListener("click", async () => {
        if (!activeGroup || !currentUserProfile || !isGroupOwner(activeGroup, currentUserProfile.uid)) return;
        const nextVal = !activeGroup.requireApproval;
        try {
            await updateGroupSettings(activeGroup.id, { requireApproval: nextVal });
            showSnackbar(nextVal ? "Join approval enabled" : "Join approval disabled");
        } catch (err) {
            console.error("Update approval toggle failed:", err);
            showSnackbar("Could not update approval setting");
        }
    });
}

if (groupLeaveBtn) {
    groupLeaveBtn.addEventListener("click", async () => {
        if (!activeGroup || !currentUserProfile || isGroupOwner(activeGroup, currentUserProfile.uid)) return;
        groupLeaveBtn.disabled = true;
        try {
            const gName = activeGroup.name;
            await leavePermanentGroup(activeGroup.id, currentUserProfile.uid);
            closeGroupInfoModal();
            leaveChat();
            showSnackbar(`Left ${gName}`);
        } catch (err) {
            console.error("Leave group failed:", err);
            showSnackbar("Could not leave group");
        } finally {
            groupLeaveBtn.disabled = false;
        }
    });
}

if (groupDeleteBtn) {
    groupDeleteBtn.addEventListener("click", async () => {
        if (!activeGroup || !currentUserProfile || !isGroupOwner(activeGroup, currentUserProfile.uid)) return;
        const labelSpan = groupDeleteBtn.querySelector("span");
        if (!pendingDeleteGroupConfirm) {
            pendingDeleteGroupConfirm = true;
            if (labelSpan) labelSpan.textContent = "Tap again to confirm delete";
            return;
        }
        groupDeleteBtn.disabled = true;
        try {
            const gName = activeGroup.name;
            await deletePermanentGroup(activeGroup.id);
            closeGroupInfoModal();
            leaveChat();
            showSnackbar(`Deleted "${gName}"`);
        } catch (err) {
            console.error("Delete group failed:", err);
            showSnackbar("Could not delete group");
        } finally {
            pendingDeleteGroupConfirm = false;
            groupDeleteBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = "Delete permanent group";
        }
    });
}

// Group Invite Link Modal (/?group=<groupId>)
async function openGroupInviteModal(groupId) {
    if (!groupInviteOverlay || !groupId) return;
    activeInviteGroup = null;
    if (groupInviteError) groupInviteError.textContent = "";
    if (groupInviteStatus) {
        groupInviteStatus.textContent = "";
        groupInviteStatus.classList.add("hidden");
    }

    if (!currentUserProfile) {
        renderAvatar(groupInviteAvatar, { photoUrl: "", name: "Group" });
        if (groupInviteName) groupInviteName.textContent = "Permanent Group Invite";
        if (groupInviteMeta) groupInviteMeta.textContent = "Sign in to view and join this permanent group";
        if (groupInviteDesc) {
            groupInviteDesc.textContent = "Permanent groups save history and roles to your ChatSphere account.";
            groupInviteDesc.classList.remove("hidden");
        }
        if (groupInviteActionBtn) groupInviteActionBtn.classList.add("hidden");
        if (groupInviteSignInBtn) groupInviteSignInBtn.classList.remove("hidden");
        groupInviteOverlay.classList.add("open");
        groupInviteOverlay.setAttribute("aria-hidden", "false");
        return;
    }

    if (groupInviteSignInBtn) groupInviteSignInBtn.classList.add("hidden");
    if (groupInviteActionBtn) {
        groupInviteActionBtn.classList.remove("hidden");
        groupInviteActionBtn.disabled = true;
        const sp = groupInviteActionBtn.querySelector("span");
        if (sp) sp.textContent = "Loading...";
    }
    groupInviteOverlay.classList.add("open");
    groupInviteOverlay.setAttribute("aria-hidden", "false");

    try {
        const group = await getGroupById(groupId);
        if (!group) {
            renderAvatar(groupInviteAvatar, { photoUrl: "", name: "?" });
            if (groupInviteName) groupInviteName.textContent = "Group not found";
            if (groupInviteMeta) groupInviteMeta.textContent = "This invite link may have expired or been deleted.";
            if (groupInviteDesc) groupInviteDesc.classList.add("hidden");
            if (groupInviteActionBtn) groupInviteActionBtn.classList.add("hidden");
            return;
        }

        const myUid = currentUserProfile.uid;
        if (Array.isArray(group.memberIds) && group.memberIds.includes(myUid)) {
            closeGroupInviteModal(true);
            openGroupChat(group);
            return;
        }

        activeInviteGroup = group;
        renderAvatar(groupInviteAvatar, { photoUrl: "", name: group.name });
        if (groupInviteName) groupInviteName.textContent = group.name;
        const memberCount = Array.isArray(group.memberIds) ? group.memberIds.length : 1;
        const visStr = group.visibility === "private" ? "Private group" : "Public group";
        const appStr = group.requireApproval ? " · Owner approval required" : "";
        if (groupInviteMeta) {
            groupInviteMeta.textContent = `${visStr} · ${memberCount} ${memberCount === 1 ? "member" : "members"}${appStr}`;
        }
        if (groupInviteDesc) {
            const d = String(group.description || "").trim();
            groupInviteDesc.textContent = d;
            groupInviteDesc.classList.toggle("hidden", !d);
        }

        const isBanned = Array.isArray(group.bannedIds) && group.bannedIds.includes(myUid);
        if (isBanned) {
            if (groupInviteError) groupInviteError.textContent = "You are banned from joining this group.";
            if (groupInviteActionBtn) groupInviteActionBtn.classList.add("hidden");
            return;
        }

        if (group.requireApproval) {
            const existingReq = await getMyJoinRequest(group.id, myUid);
            if (existingReq) {
                if (groupInviteStatus) {
                    groupInviteStatus.textContent = "Your join request is pending approval from the group owner or an admin.";
                    groupInviteStatus.classList.remove("hidden");
                }
                if (groupInviteActionBtn) {
                    groupInviteActionBtn.disabled = true;
                    const sp = groupInviteActionBtn.querySelector("span");
                    if (sp) sp.textContent = "Request Pending";
                }
                return;
            }
            if (groupInviteActionBtn) {
                groupInviteActionBtn.disabled = false;
                const sp = groupInviteActionBtn.querySelector("span");
                if (sp) sp.textContent = "Request to Join";
            }
        } else {
            if (groupInviteActionBtn) {
                groupInviteActionBtn.disabled = false;
                const sp = groupInviteActionBtn.querySelector("span");
                if (sp) sp.textContent = "Join Group";
            }
        }
    } catch (err) {
        console.error("Failed loading group invite:", err);
        if (groupInviteError) groupInviteError.textContent = "Could not load this group invite.";
        if (groupInviteActionBtn) groupInviteActionBtn.classList.add("hidden");
    }
}

function closeGroupInviteModal(clearPending = false) {
    if (!groupInviteOverlay) return;
    groupInviteOverlay.classList.remove("open");
    groupInviteOverlay.setAttribute("aria-hidden", "true");
    activeInviteGroup = null;
    if (clearPending) {
        pendingInviteGroupId = null;
        clearGroupInviteParamFromUrl();
    }
}

if (closeGroupInvite) closeGroupInvite.addEventListener("click", () => closeGroupInviteModal(true));
if (groupInviteOverlay) {
    groupInviteOverlay.addEventListener("click", (event) => {
        if (event.target === groupInviteOverlay) closeGroupInviteModal(true);
    });
}
if (groupInviteSignInBtn) {
    groupInviteSignInBtn.addEventListener("click", () => {
        closeGroupInviteModal(false);
        openAuthModal("main");
    });
}
if (groupInviteActionBtn) {
    groupInviteActionBtn.addEventListener("click", async () => {
        if (!activeInviteGroup || !currentUserProfile) return;
        groupInviteActionBtn.disabled = true;
        if (groupInviteError) groupInviteError.textContent = "";
        try {
            if (activeInviteGroup.requireApproval) {
                await requestToJoinGroup(activeInviteGroup.id, currentUserProfile);
                if (groupInviteStatus) {
                    groupInviteStatus.textContent = "Join request sent! You will automatically see the group once the owner or an admin approves you.";
                    groupInviteStatus.classList.remove("hidden");
                }
                const sp = groupInviteActionBtn.querySelector("span");
                if (sp) sp.textContent = "Request Pending";
                pendingInviteGroupId = null;
                clearGroupInviteParamFromUrl();
                showSnackbar("Join request sent");
            } else {
                const targetGroup = activeInviteGroup;
                await joinGroupDirectly(targetGroup.id, currentUserProfile);
                const fresh = await getGroupById(targetGroup.id);
                closeGroupInviteModal(true);
                openGroupChat(fresh || targetGroup);
                showSnackbar(`Joined ${targetGroup.name}`);
            }
        } catch (err) {
            console.error("Group invite action failed:", err);
            if (groupInviteError) groupInviteError.textContent = "Could not complete request. Please try again.";
            groupInviteActionBtn.disabled = false;
        }
    });
}


// =========================
// ROOM / CHAT INFO SHEET
// =========================

function openSheet() {
    if (!roomInfoOverlay) return;
    roomInfoOverlay.classList.add("open");
    roomInfoOverlay.setAttribute("aria-hidden", "false");
}

function closeSheet() {
    if (!roomInfoOverlay) return;
    roomInfoOverlay.classList.remove("open");
    roomInfoOverlay.setAttribute("aria-hidden", "true");
}

if (roomInfoButton) roomInfoButton.addEventListener("click", openSheet);
if (closeRoomInfo) closeRoomInfo.addEventListener("click", closeSheet);

if (roomInfoOverlay) {
    roomInfoOverlay.addEventListener("click", (event) => {
        if (event.target === roomInfoOverlay) closeSheet();
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        if (messageSeenOverlay && messageSeenOverlay.classList.contains("open")) {
            closeMessageSeenModal();
            return;
        }
        if (messageActionOverlay && messageActionOverlay.classList.contains("open")) {
            closeMessageActionMenu();
            return;
        }
        if (clearDmOverlay && clearDmOverlay.classList.contains("open")) {
            closeClearDmModal();
            return;
        }
        if (createGroupOverlay && createGroupOverlay.classList.contains("open")) {
            closeCreateGroupModal();
            return;
        }
        if (groupInfoOverlay && groupInfoOverlay.classList.contains("open")) {
            closeGroupInfoModal();
            return;
        }
        if (groupInviteOverlay && groupInviteOverlay.classList.contains("open")) {
            closeGroupInviteModal(true);
            return;
        }
        if (roomInfoOverlay && roomInfoOverlay.classList.contains("open")) {
            closeSheet();
            return;
        }
        if (authOverlay && authOverlay.classList.contains("open")) {
            closeAuthModalDialog();
            return;
        }
        if (settingsOverlay && settingsOverlay.classList.contains("open")) {
            closeSettingsModalDialog();
            return;
        }
        if (userProfileOverlay && userProfileOverlay.classList.contains("open")) {
            closeUserProfileViewer();
            return;
        }
        if (inviteJoinOverlay && inviteJoinOverlay.classList.contains("open")) {
            closeInviteJoinModal(true);
            return;
        }
        if (wsSearchOverlay && wsSearchOverlay.classList.contains("open")) {
            closeWsSearchOverlay();
            return;
        }
        if (editingMessage) {
            cancelEditingMessage();
        }
    }
});


// =========================
// BOOTSTRAP FIREBASE & AUTH GATE
// =========================

async function bootstrap() {
    renderAuthStateUI();

    try {
        await initFirebase();
        firebaseReady = true;

        subscribeAuth(async (user) => {
            authReady = true;
            currentAuthUser = user;

            if (!user) {
                currentUserProfile = null;
                cleanupDmInboxSubscriptions();
                renderAuthStateUI();
                if (
                    pendingInviteRoomCode &&
                    chatMode !== "room" &&
                    !(authOverlay && authOverlay.classList.contains("open"))
                ) {
                    openInviteJoinModal(pendingInviteRoomCode);
                } else if (
                    pendingInviteGroupId &&
                    !(authOverlay && authOverlay.classList.contains("open"))
                ) {
                    openGroupInviteModal(pendingInviteGroupId);
                }
                return;
            }

            if (isCompletingSignUp) {
                return;
            }

            try {
                const profile = await getUserProfile(user.uid);
                if (profile) {
                    currentUserProfile = profile;
                    await onSignedInProfileReady(profile);
                } else if (!isCompletingSignUp) {
                    // Signed in for the first time without a reserved username document yet
                    currentUserProfile = null;
                    renderAuthStateUI();
                    setupUsernameInput.value = suggestUsernameFromUser(user);
                    setupDisplayNameInput.value = (user.displayName || "").slice(0, 40);
                    openAuthModal("setup");
                }
            } catch (err) {
                console.error("Failed loading user profile:", err);
                showSnackbar("Could not load account profile");
            }
        });
    } catch (error) {
        console.error("Firebase initialization error:", error);
        showSnackbar("Running in guest room mode (cloud sync unavailable)");
        if (pendingInviteRoomCode && chatMode !== "room") {
            openInviteJoinModal(pendingInviteRoomCode);
        }
    }
}

bootstrap();