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
const chatScreen = document.getElementById("chatScreen");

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

// Edit Profile Modal Elements
const profileOverlay = document.getElementById("profileOverlay");
const closeProfileModal = document.getElementById("closeProfileModal");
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


// =========================
// THEME (PURE DARK DEFAULT)
// =========================

function applyTheme(theme) {
    const isLight = theme === "light";
    document.documentElement.classList.toggle("light", isLight);
    themeToggles.forEach((btn) => {
        btn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    });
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

async function copyTextToClipboard(text, feedbackEl) {
    try {
        await navigator.clipboard.writeText(text);
        showSnackbar(`Room code ${text} copied`);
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

function appendSystemMessage(text) {
    const el = document.createElement("div");
    el.className = "system-message";
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
}

function appendChatBubble({ id, text, direction, senderLabel, timeDate, tickStatus }) {
    const row = document.createElement("div");
    row.className = `message-row ${direction}`;
    if (id) row.dataset.messageId = id;

    if (senderLabel) {
        const senderEl = document.createElement("span");
        senderEl.className = "message-sender";
        senderEl.textContent = senderLabel;
        row.appendChild(senderEl);
    }

    const bubble = document.createElement("div");
    bubble.className = `message ${direction}`;
    bubble.textContent = text;
    row.appendChild(bubble);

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

    row.appendChild(meta);
    messages.appendChild(row);

    messageCount += 1;
    updateMessageCountDisplay();
    messages.scrollTop = messages.scrollHeight;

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

signOutBtn.addEventListener("click", async () => {
    const prevLower = currentUserProfile ? currentUserProfile.usernameLower : null;
    if (chatMode === "dm") {
        leaveChat();
    }
    try {
        await logOutUser(prevLower);
        showSnackbar("Signed out");
    } catch (error) {
        console.error("Sign out error:", error);
        showSnackbar("Could not sign out");
    }
});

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
// EDIT PROFILE MODAL (OPTIONAL CUSTOMIZATION)
// =========================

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

function openProfileModal() {
    if (!currentUserProfile || !profileOverlay) return;
    profileFormError.textContent = "";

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

    updateProfilePreviewUI();
    updateBioCounter();

    profileOverlay.classList.add("open");
    profileOverlay.setAttribute("aria-hidden", "false");
    profileUsername.focus();
}

function closeProfileModalDialog() {
    if (!profileOverlay) return;
    profileOverlay.classList.remove("open");
    profileOverlay.setAttribute("aria-hidden", "true");
}

if (openProfileBtn) openProfileBtn.addEventListener("click", openProfileModal);
if (roomEditProfileBtn) roomEditProfileBtn.addEventListener("click", openProfileModal);
if (closeProfileModal) closeProfileModal.addEventListener("click", closeProfileModalDialog);
if (cancelProfileBtn) cancelProfileBtn.addEventListener("click", closeProfileModalDialog);

if (profileOverlay) {
    profileOverlay.addEventListener("click", (event) => {
        if (event.target === profileOverlay) {
            closeProfileModalDialog();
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
            renderAuthStateUI();
            renderDmInbox();
            closeProfileModalDialog();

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
// AUTH STATE & PRESENCE SYNC
// =========================

function renderAuthStateUI() {
    const signedIn = Boolean(currentUserProfile);

    openAuthModalBtn.classList.toggle("hidden", signedIn);
    topbarUserArea.classList.toggle("hidden", !signedIn);

    guestIdentityBlock.classList.toggle("hidden", signedIn);
    signedInRoomNote.classList.toggle("hidden", !signedIn);

    dmGuestPrompt.classList.toggle("hidden", signedIn);
    dmAuthContent.classList.toggle("hidden", !signedIn);

    if (signedIn) {
        const displayLabel = currentUserProfile.displayName || currentUserProfile.username;
        topbarDisplayName.textContent = displayLabel;
        topbarUsername.textContent = `@${currentUserProfile.username}`;
        signedInRoomHandle.textContent = `@${currentUserProfile.username}`;
        renderAvatar(topbarAvatar, {
            photoUrl: currentUserProfile.photoUrl,
            name: displayLabel
        });
        renderAvatar(roomBannerAvatar, {
            photoUrl: currentUserProfile.photoUrl,
            name: displayLabel
        });
    } else {
        savedRoomsBlock.classList.add("hidden");
        savedRoomsList.innerHTML = "";
        dmSearchResults.innerHTML = "";
        dmSearchResults.classList.add("hidden");
        dmInboxList.innerHTML = '<p class="empty-hint">No direct messages yet. Search a username above to begin.</p>';
    }
}

async function refreshSavedRoomsUI() {
    if (!currentUserProfile) return;
    try {
        const rooms = await loadSavedRooms(currentUserProfile.uid);
        if (!rooms.length) {
            savedRoomsBlock.classList.add("hidden");
            savedRoomsList.innerHTML = "";
            return;
        }
        savedRoomsBlock.classList.remove("hidden");
        savedRoomsList.innerHTML = "";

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
            savedRoomsList.appendChild(btn);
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
    dmInboxList.innerHTML = "";

    if (!latestDmThreads.length) {
        const empty = document.createElement("p");
        empty.className = "empty-hint";
        empty.textContent = "No direct messages yet. Search a username above to begin.";
        dmInboxList.appendChild(empty);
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
        rowBtn.className = "dm-thread-row";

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

        dmInboxList.appendChild(rowBtn);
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
// DM USERNAME SEARCH
// =========================

async function runUsernameSearch() {
    if (!currentUserProfile) {
        openAuthModal("main");
        return;
    }
    const term = dmSearchInput.value.trim();
    dmSearchBtn.disabled = true;

    try {
        const users = await searchRegisteredUsers(term, currentUserProfile.uid);
        dmSearchResults.innerHTML = "";
        dmSearchResults.classList.remove("hidden");

        if (!users.length) {
            const empty = document.createElement("p");
            empty.className = "empty-hint";
            empty.textContent = term
                ? `No registered users found matching "${term}".`
                : "No other registered users yet.";
            dmSearchResults.appendChild(empty);
            return;
        }

        users.forEach((userEntry) => {
            const row = document.createElement("div");
            row.className = "dm-user-row";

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

            const actionBtn = document.createElement("button");
            actionBtn.type = "button";
            actionBtn.className = "m3-btn m3-btn-tonal-sm";
            actionBtn.textContent = "Message";
            actionBtn.addEventListener("click", async () => {
                actionBtn.disabled = true;
                try {
                    const dmDoc = await ensureDirectConversation(currentUserProfile, userEntry);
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

            row.appendChild(avatarEl);
            row.appendChild(info);
            row.appendChild(actionBtn);
            dmSearchResults.appendChild(row);
        });
    } catch (error) {
        console.error("Username search failed:", error);
        showSnackbar("Could not search usernames");
    } finally {
        dmSearchBtn.disabled = false;
    }
}

dmSearchBtn.addEventListener("click", runUsernameSearch);
dmSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        runUsernameSearch();
    }
});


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

createRoom.addEventListener("click", () => {
    const code = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();

    generatedCode.textContent = code;
    roomContainer.classList.add("visible");
    clearJoinError();
});

copyCode.addEventListener("click", () => {
    const code = generatedCode.textContent.trim();
    if (!code) return;
    copyTextToClipboard(code, copyCodeLabel);
});

if (railCopyCode) {
    railCopyCode.addEventListener("click", () => {
        if (currentRoom) copyTextToClipboard(currentRoom);
    });
}

if (sheetCopyCode) {
    sheetCopyCode.addEventListener("click", () => {
        if (currentRoom) copyTextToClipboard(currentRoom, sheetCopyCode.querySelector("span"));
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

async function handleJoinRoom() {
    const code = roomCode.value.trim().toUpperCase();
    if (!code) {
        showJoinError("Please enter a room code to join.");
        return;
    }
    if (!/^[A-Z0-9_-]{2,12}$/.test(code)) {
        showJoinError("Room codes use 2–12 letters or numbers.");
        return;
    }
    clearJoinError();
    await openRoomChat(code);
}

joinRoom.addEventListener("click", handleJoinRoom);
roomCode.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleJoinRoom();
    }
});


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

            const left = document.createElement("span");
            left.className = "participant-name";

            const dot = document.createElement("span");
            dot.className = "status-dot connected";
            dot.setAttribute("aria-hidden", "true");

            const name = document.createElement("span");
            name.textContent = p.isGuest ? p.username : `@${p.username}`;

            left.appendChild(dot);
            left.appendChild(name);

            const role = document.createElement("span");
            role.className = "participant-role";
            const isMe = myName && p.username.toLowerCase() === myName.toLowerCase();
            if (isMe && p.isGuest) role.textContent = "You · Guest";
            else if (isMe) role.textContent = "You";
            else if (p.isGuest) role.textContent = "Guest";
            else role.textContent = "Member";

            li.appendChild(left);
            li.appendChild(role);
            ulEl.appendChild(li);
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

    if (connectionStatus) {
        connectionStatus.dataset.state = state;
        const dot = connectionStatus.querySelector(".status-dot");
        const textEl = connectionStatus.querySelector(".status-label");
        if (dot) dot.className = `status-dot ${state}`;
        if (textEl) textEl.textContent = label;
    }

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

async function openRoomChat(roomCodeValue) {
    const identity = await resolveRoomIdentity();
    if (!identity) return;

    cleanupActiveDmListeners();
    chatMode = "room";
    currentRoom = roomCodeValue;
    roomMaxUsers = MAX_ROOM_USERS;
    roomParticipants = [{ username: identity.username, isGuest: identity.isGuest }];
    roomMessageElements.clear();
    pendingRoomSeenIds.clear();

    connectionScreen.style.display = "none";
    chatScreen.style.display = "flex";
    document.body.classList.add("chat-active");
    window.scrollTo(0, 0);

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

    messages.innerHTML = "";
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
    messageInput.focus();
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

    if (connectionStatus) {
        connectionStatus.dataset.state = state;
        const dot = connectionStatus.querySelector(".status-dot");
        const textEl = connectionStatus.querySelector(".status-label");
        if (dot) dot.className = `status-dot ${state}`;
        if (textEl) textEl.textContent = label;
    }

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

    if (socket) {
        intentionalClose = true;
        socket.close();
        socket = null;
    }
    cleanupActiveDmListeners();

    chatMode = "dm";
    currentRoom = null;
    activeDm = { id: dmId, otherUid, otherUsername, otherDisplayName };

    connectionScreen.style.display = "none";
    chatScreen.style.display = "flex";
    document.body.classList.add("chat-active");
    window.scrollTo(0, 0);

    // Switch rail & sheet into DM Mode
    chatHeaderAvatar.classList.remove("hidden");
    railRoomMode.classList.add("hidden");
    railDmMode.classList.remove("hidden");
    railReconnectBtn.classList.add("hidden");
    railClearChat.classList.add("hidden");
    railLeaveLabel.textContent = "Back to chats";

    sheetDmProfileBlock.classList.remove("hidden");
    sheetRoomCodeBlock.classList.add("hidden");
    sheetCapacityRow.classList.add("hidden");
    sheetParticipantsBlock.classList.add("hidden");
    sheetReconnectBtn.classList.add("hidden");
    sheetClearChat.classList.add("hidden");
    sheetLeaveLabel.textContent = "Back to chats";

    updateDmPeerProfileUI({
        username: otherUsername,
        displayName: otherDisplayName || otherUsername,
        photoUrl: otherPhotoUrl,
        bio: otherBio,
        socialLink: otherSocialLink
    });

    messages.innerHTML = "";
    messageCount = 0;
    updateMessageCountDisplay();
    updateDmPresenceUI(null);

    // Subscribe to peer's live online status & public profile fields
    dmPeerPresenceUnsubscribe = subscribeUserPresence(otherUsername.toLowerCase(), (presenceData) => {
        if (presenceData) {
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
        messages.innerHTML = "";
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

    messageInput.focus();
}


// =========================
// SEND MESSAGE (UNIFIED ROOM + DM)
// =========================

async function send() {
    const text = messageInput.value.trim();
    if (!text) return;

    if (chatMode === "dm" && activeDm && currentUserProfile) {
        messageInput.value = "";
        messageInput.focus();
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
            timeDate: new Date(),
            tickStatus: "delivered"
        });
        roomMessageElements.set(msgId, rendered);

        messageInput.value = "";
        messageInput.focus();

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

    // Immediately wipe guest identity from memory on exit so guests leave zero trace
    if (!currentUserProfile) {
        activeGuestUsername = null;
        guestUsernameInput.value = "";
        messages.innerHTML = "";
    }

    chatScreen.style.display = "none";
    connectionScreen.style.display = "block";
    document.body.classList.remove("chat-active");
    window.scrollTo(0, 0);

    if (wasRoom && currentUserProfile) {
        refreshSavedRoomsUI();
    }
}

backButton.addEventListener("click", leaveChat);
if (railLeaveBtn) railLeaveBtn.addEventListener("click", leaveChat);
if (sheetLeaveRoom) sheetLeaveRoom.addEventListener("click", leaveChat);

function clearLocalRoomView() {
    if (chatMode !== "room" || !currentRoom) return;
    messages.innerHTML = "";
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
        if (roomInfoOverlay && roomInfoOverlay.classList.contains("open")) closeSheet();
        if (authOverlay && authOverlay.classList.contains("open")) closeAuthModalDialog();
        if (profileOverlay && profileOverlay.classList.contains("open")) closeProfileModalDialog();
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
    }
}

bootstrap();