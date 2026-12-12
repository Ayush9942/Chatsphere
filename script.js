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
    archiveRoomMessage,
    loadSavedRooms,
    loadSavedRoomMessages,
    firebaseProjectId,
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
const wsRoomHeaderInfo = document.getElementById("wsRoomHeaderInfo");
const wsRoomHeading = document.getElementById("wsRoomHeading");
const wsRoomStatus = document.getElementById("wsRoomStatus");
const wsShareRoomBtn = document.getElementById("wsShareRoomBtn");
const wsCopyRoomCodeBtn = document.getElementById("wsCopyRoomCodeBtn");
const wsChatInfoBtn = document.getElementById("wsChatInfoBtn");
const wsMessages = document.getElementById("wsMessages");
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

// Theme toggles & snackbar
const themeToggles = document.querySelectorAll(".theme-toggle");
const snackbar = document.getElementById("snackbar");


// =========================
// CONSTANTS & APP STATE
// =========================

const SERVER_URL = "wss://chatsphere-server.ayushranjan1492008.workers.dev";
const THEME_STORAGE_KEY = "chatsphere-theme-v2";
const MAX_ROOM_USERS = 20;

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
let chatMode = null; // "room" | "dm" | null

// Room state
let socket = null;
let currentRoom = null;
let roomParticipants = []; // [{ username, isGuest }]
let roomMaxUsers = MAX_ROOM_USERS;
let intentionalClose = false;
let roomMessageElements = new Map(); // id -> { row, tickEl }
let pendingRoomSeenIds = new Set();

// DM state
let activeDm = null; // { id, otherUid, otherUsername, otherDisplayName }
let dmInboxUnsubscribe = null;
let dmMessagesUnsubscribe = null;
let dmPeerPresenceUnsubscribe = null;
let dmInboxPresenceMap = new Map(); // usernameLower -> { unsub, data }
let latestDmThreads = [];
let markingSeenIds = new Set();
let pendingDmSeen = { dmId: null, ids: new Set(), updateThreadPreview: false };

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

let pendingInviteRoomCode = extractInviteRoomCodeFromUrl();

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
    tickStatus
}) {
    const container = getActiveMessagesContainer();
    if (!container) return { row: null, tickEl: null };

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
    bodyEl.appendChild(bubble);

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = formatTime(timeDate);
    meta.appendChild(time);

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

    // Fetch public profile photo & display name asynchronously for registered room senders
    if (showAvatar && isRegisteredSender) {
        fetchCachedPublicProfile(cleanUsername);
    }

    messageCount += 1;
    updateMessageCountDisplay();
    container.scrollTop = container.scrollHeight;

    return { row, tickEl };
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
    const hasActiveChat = chatMode === "dm" || chatMode === "room";

    wsEmptyState.classList.toggle("hidden", hasActiveChat);
    wsChatView.classList.toggle("hidden", !hasActiveChat);
    workspaceScreen.classList.toggle("mobile-chat-open", hasActiveChat);

    if (hasActiveChat) {
        const isDm = chatMode === "dm";
        wsPeerHeaderBtn.classList.toggle("hidden", !isDm);
        wsRoomHeaderInfo.classList.toggle("hidden", isDm);
        if (wsShareRoomBtn) wsShareRoomBtn.classList.toggle("hidden", isDm);
        wsCopyRoomCodeBtn.classList.toggle("hidden", isDm);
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
    dmInboxPresenceMap.forEach((entry) => entry.unsub());
    dmInboxPresenceMap.clear();
    latestDmThreads = [];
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

    if (pendingInviteRoomCode) {
        const invitedCode = pendingInviteRoomCode;
        pendingInviteRoomCode = null;
        closeInviteJoinModal(false);
        clearInviteParamFromUrl();
        await openRoomChat(invitedCode);
        showSnackbar(`Joined room ${invitedCode}`);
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
    if (wsDmSearchInput) wsDmSearchInput.value = "";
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
    generatedCode.textContent = generateRandomRoomCode();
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
        wsGeneratedCode.textContent = generateRandomRoomCode();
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

    const myName = currentUserProfile ? currentUserProfile.username : activeGuestUsername;

    const populate = (ulEl) => {
        if (!ulEl) return;
        ulEl.innerHTML = "";
        const list = roomParticipants.length
            ? roomParticipants
            : (myName ? [{ username: myName, isGuest: !currentUserProfile }] : []);

        list.forEach((p) => {
            const li = document.createElement("li");
            li.className = "participant-item";

            const cleanUsername = String(p.username || "").replace(/^@/, "").trim();
            const isRegistered = Boolean(!p.isGuest && isValidUsernameFormat(cleanUsername));
            const usernameLower = cleanUsername.toLowerCase();
            const cachedProfile = isRegistered ? getCachedPublicProfileSync(cleanUsername) : null;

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
            role.className = "participant-role";
            const isMe = myName && cleanUsername.toLowerCase() === myName.toLowerCase();
            if (isMe && p.isGuest) role.textContent = "You · Guest";
            else if (isMe) role.textContent = "You";
            else if (p.isGuest) role.textContent = "Guest";
            else role.textContent = "Member";

            li.appendChild(left);
            li.appendChild(role);
            ulEl.appendChild(li);

            if (isRegistered) {
                fetchCachedPublicProfile(cleanUsername);
            }
        });
    };

    populate(railParticipantsList);
    populate(sheetParticipantsList);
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
}

async function openRoomChat(roomCodeValue, explicitIdentity = null) {
    const identity = explicitIdentity || await resolveRoomIdentity();
    if (!identity) return;

    cleanupActiveDmListeners();
    chatMode = "room";
    currentRoom = roomCodeValue;
    roomMaxUsers = MAX_ROOM_USERS;
    roomParticipants = [{ username: identity.username, isGuest: identity.isGuest }];
    roomMessageElements.clear();
    pendingRoomSeenIds.clear();

    if (isSignedInWorkspace()) {
        syncWorkspaceRightPaneUI();
        renderDmInbox();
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
    const activeInput = getActiveComposerInput();
    if (activeInput) activeInput.focus();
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
            }
            renderParticipantsLists();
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
            }
            renderParticipantsLists();
            updateRoomConnectionUI("connected");
            if (data.username) {
                appendSystemMessage(`${data.username} joined the room`);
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
            const senderLabel = data.isGuest ? `${senderName} · Guest` : (data.sender ? `@${senderName}` : "Participant");

            appendChatBubble({
                id: data.id || null,
                text: data.text,
                direction: "received",
                senderLabel,
                senderUsername: data.sender || null,
                isGuestSender: Boolean(data.isGuest),
                showAvatar: true,
                timeDate: data.timestamp ? new Date(data.timestamp) : new Date()
            });

            // Send seen receipt when visible
            if (data.id) {
                if (document.visibilityState === "visible" && socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "seen", messageIds: [data.id] }));
                } else {
                    pendingRoomSeenIds.add(data.id);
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
    if (dmMessagesUnsubscribe) {
        dmMessagesUnsubscribe();
        dmMessagesUnsubscribe = null;
    }
    if (dmPeerPresenceUnsubscribe) {
        dmPeerPresenceUnsubscribe();
        dmPeerPresenceUnsubscribe = null;
    }
    activeDm = null;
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

    if (socket) {
        intentionalClose = true;
        socket.close();
        socket = null;
    }
    cleanupActiveDmListeners();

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
        const container = getActiveMessagesContainer();
        if (container) container.innerHTML = "";
        messageCount = 0;

        if (!msgList.length) {
            appendSystemMessage(`Direct message with @${otherUsername}`);
        }

        const unreadFromPeer = [];

        msgList.forEach((msg) => {
            const isMine = msg.senderId === currentUserProfile.uid;
            appendChatBubble({
                id: msg.id,
                text: msg.text,
                direction: isMine ? "sent" : "received",
                senderLabel: null,
                timeDate: msg.createdAt,
                tickStatus: isMine ? (msg.status || "delivered") : null
            });

            if (!isMine && msg.status === "delivered" && !markingSeenIds.has(msg.id)) {
                unreadFromPeer.push(msg.id);
            }
        });

        updateMessageCountDisplay();

        // Mark incoming delivered messages as seen (double tick) when conversation is open
        if (unreadFromPeer.length > 0) {
            const latestMsg = msgList[msgList.length - 1];
            const shouldUpdateThread = Boolean(
                latestMsg &&
                latestMsg.senderId !== currentUserProfile.uid &&
                latestMsg.status === "delivered"
            );
            if (document.visibilityState === "visible") {
                unreadFromPeer.forEach((id) => markingSeenIds.add(id));
                markDmMessagesAsSeen(dmId, unreadFromPeer, shouldUpdateThread).catch((err) => {
                    unreadFromPeer.forEach((id) => markingSeenIds.delete(id));
                    console.warn("Failed marking DM messages seen:", err);
                });
            } else {
                pendingDmSeen.dmId = dmId;
                unreadFromPeer.forEach((id) => pendingDmSeen.ids.add(id));
                if (shouldUpdateThread) pendingDmSeen.updateThreadPreview = true;
            }
        }
    });

    const activeInput = getActiveComposerInput();
    if (activeInput) activeInput.focus();
}

// Clickable DM Peer Header & Info Button in Workspace
if (wsPeerHeaderBtn) {
    wsPeerHeaderBtn.addEventListener("click", () => {
        if (chatMode === "dm" && activeDm) {
            openUserProfileViewer(activeDm.peerData || activeDm.otherUsername);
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
        } else if (chatMode === "room") {
            openSheet();
        }
    });
}


// =========================
// SEND MESSAGE (UNIFIED ROOM + DM)
// =========================

async function send() {
    const inputEl = getActiveComposerInput();
    if (!inputEl) return;
    const text = inputEl.value.trim();
    if (!text) return;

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
            tickStatus: "delivered"
        });
        roomMessageElements.set(msgId, rendered);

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
    intentionalClose = true;

    if (socket) {
        socket.close();
        socket = null;
    }

    cleanupActiveDmListeners();

    const wasRoom = chatMode === "room";
    chatMode = null;
    currentRoom = null;
    roomParticipants = [];
    roomMessageElements.clear();
    pendingRoomSeenIds.clear();

    if (isSignedInWorkspace()) {
        if (wsMessages) wsMessages.innerHTML = "";
        syncWorkspaceRightPaneUI();
        renderDmInbox();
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