// =========================
// ELEMENTS
// =========================

const connectionScreen = document.getElementById("connectionScreen");
const chatScreen = document.getElementById("chatScreen");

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

const messageInput = document.getElementById("messageInput");
const sendMessage = document.getElementById("sendMessage");
const messages = document.getElementById("messages");
const connectionStatus = document.getElementById("connectionStatus");
const chatRoomHeading = document.getElementById("chatRoomHeading");
const roomInfoButton = document.getElementById("roomInfoButton");

// Desktop rail elements
const railRoomCode = document.getElementById("railRoomCode");
const railCopyCode = document.getElementById("railCopyCode");
const railConnectionStatus = document.getElementById("railConnectionStatus");
const sessionMessageCount = document.getElementById("sessionMessageCount");
const railReconnectBtn = document.getElementById("railReconnectBtn");
const railClearChat = document.getElementById("railClearChat");
const railLeaveBtn = document.getElementById("railLeaveBtn");

// Room info sheet elements
const roomInfoOverlay = document.getElementById("roomInfoOverlay");
const closeRoomInfo = document.getElementById("closeRoomInfo");
const sheetRoomCode = document.getElementById("sheetRoomCode");
const sheetCopyCode = document.getElementById("sheetCopyCode");
const sheetConnectionStatus = document.getElementById("sheetConnectionStatus");
const sheetMessageCount = document.getElementById("sheetMessageCount");
const sheetReconnectBtn = document.getElementById("sheetReconnectBtn");
const sheetClearChat = document.getElementById("sheetClearChat");
const sheetLeaveRoom = document.getElementById("sheetLeaveRoom");

// Theme toggles & snackbar
const themeToggles = document.querySelectorAll(".theme-toggle");
const snackbar = document.getElementById("snackbar");


// =========================
// WEBSOCKET & STATE
// =========================

const SERVER_URL = "wss://chatsphere-server.ayushranjan1492008.workers.dev";
const THEME_STORAGE_KEY = "chatsphere-theme-v2";

let socket = null;
let currentRoom = null;
let messageCount = 0;
let snackbarTimer = null;
let intentionalClose = false;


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
// SNACKBAR & HELPERS
// =========================

function showSnackbar(text) {
    if (!snackbar) return;
    snackbar.textContent = text;
    snackbar.classList.add("visible");
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(() => {
        snackbar.classList.remove("visible");
    }, 2600);
}

function formatTime(date = new Date()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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

function updateConnectionUI(state) {
    const labels = {
        connecting: "Connecting",
        connected: "Connected",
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
        if (textEl) textEl.textContent = label;
    }

    if (sheetConnectionStatus) {
        sheetConnectionStatus.textContent = label;
    }

    const showReconnect = state === "disconnected";
    if (railReconnectBtn) railReconnectBtn.classList.toggle("hidden", !showReconnect);
    if (sheetReconnectBtn) sheetReconnectBtn.classList.toggle("hidden", !showReconnect);
}

async function copyTextToClipboard(text, feedbackButton) {
    try {
        await navigator.clipboard.writeText(text);
        showSnackbar(`Room code ${text} copied`);
        if (feedbackButton) {
            const original = feedbackButton.textContent;
            feedbackButton.textContent = "Copied";
            setTimeout(() => {
                feedbackButton.textContent = original;
            }, 1500);
        }
    } catch (error) {
        console.error("Failed to copy room code:", error);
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

function appendChatMessage(text, direction) {
    const row = document.createElement("div");
    row.className = `message-row ${direction}`;

    const bubble = document.createElement("div");
    bubble.className = `message ${direction}`;
    bubble.textContent = text;

    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = formatTime();

    row.appendChild(bubble);
    row.appendChild(time);
    messages.appendChild(row);

    messageCount += 1;
    updateMessageCountDisplay();

    messages.scrollTop = messages.scrollHeight;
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


// =========================
// CREATE ROOM
// =========================

createRoom.addEventListener("click", () => {
    const code = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();

    generatedCode.textContent = code;
    roomContainer.classList.add("visible");
    clearJoinError();
});


// =========================
// COPY CODE
// =========================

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


// =========================
// ENTER & JOIN ROOM
// =========================

enterRoom.addEventListener("click", () => {
    const code = generatedCode.textContent.trim();

    if (code === "") {
        showSnackbar("Generate a room code first");
        return;
    }

    openChat(code);
});

function handleJoinRoom() {
    const code = roomCode.value.trim().toUpperCase();

    if (code === "") {
        showJoinError("Please enter a room code to join.");
        return;
    }

    clearJoinError();
    openChat(code);
}

joinRoom.addEventListener("click", handleJoinRoom);

roomCode.addEventListener("input", clearJoinError);
roomCode.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleJoinRoom();
    }
});


// =========================
// OPEN & LEAVE CHAT
// =========================

function resetMessagesFeed(roomCodeValue) {
    messages.innerHTML = "";
    messageCount = 0;
    updateMessageCountDisplay();
    appendSystemMessage(`You joined room ${roomCodeValue}`);
}

function openChat(roomCodeValue) {
    currentRoom = roomCodeValue;

    connectionScreen.style.display = "none";
    chatScreen.style.display = "flex";
    document.body.classList.add("chat-active");
    window.scrollTo(0, 0);

    if (chatRoomHeading) chatRoomHeading.textContent = `Room ${roomCodeValue}`;
    if (railRoomCode) railRoomCode.textContent = roomCodeValue;
    if (sheetRoomCode) sheetRoomCode.textContent = roomCodeValue;

    resetMessagesFeed(roomCodeValue);
    updateConnectionUI("connecting");

    messageInput.focus();
    connectToServer(roomCodeValue);
}

function leaveChat() {
    closeSheet();
    intentionalClose = true;

    if (socket) {
        socket.close();
        socket = null;
    }

    chatScreen.style.display = "none";
    connectionScreen.style.display = "block";
    document.body.classList.remove("chat-active");
    window.scrollTo(0, 0);
    currentRoom = null;
}

backButton.addEventListener("click", leaveChat);
if (railLeaveBtn) railLeaveBtn.addEventListener("click", leaveChat);
if (sheetLeaveRoom) sheetLeaveRoom.addEventListener("click", leaveChat);


// =========================
// CLEAR MESSAGES & RECONNECT
// =========================

function clearMessages() {
    if (!currentRoom) return;
    resetMessagesFeed(currentRoom);
    closeSheet();
    showSnackbar("Messages cleared");
}

if (railClearChat) railClearChat.addEventListener("click", clearMessages);
if (sheetClearChat) sheetClearChat.addEventListener("click", clearMessages);

function reconnectRoom() {
    if (!currentRoom) return;
    closeSheet();
    updateConnectionUI("connecting");
    appendSystemMessage("Reconnecting to room...");
    connectToServer(currentRoom);
}

if (railReconnectBtn) railReconnectBtn.addEventListener("click", reconnectRoom);
if (sheetReconnectBtn) sheetReconnectBtn.addEventListener("click", reconnectRoom);


// =========================
// ROOM INFO SHEET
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

if (roomInfoButton) {
    roomInfoButton.addEventListener("click", openSheet);
}

if (closeRoomInfo) {
    closeRoomInfo.addEventListener("click", closeSheet);
}

if (roomInfoOverlay) {
    roomInfoOverlay.addEventListener("click", (event) => {
        if (event.target === roomInfoOverlay) {
            closeSheet();
        }
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && roomInfoOverlay && roomInfoOverlay.classList.contains("open")) {
        closeSheet();
    }
});


// =========================
// SEND MESSAGE
// =========================

function send() {
    const text = messageInput.value.trim();

    if (text === "") {
        return;
    }

    if (!socket || socket.readyState !== WebSocket.OPEN) {
        showSnackbar("Not connected to room");
        return;
    }

    socket.send(JSON.stringify({
        type: "message",
        text: text
    }));

    appendChatMessage(text, "sent");

    messageInput.value = "";
    messageInput.focus();
}

sendMessage.addEventListener("click", send);

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        send();
    }
});


// =========================
// CONNECT TO WEBSOCKET
// =========================

function connectToServer(roomCodeValue) {
    if (socket) {
        intentionalClose = true;
        socket.close();
        socket = null;
    }

    intentionalClose = false;
    currentRoom = roomCodeValue;
    updateConnectionUI("connecting");

    socket = new WebSocket(`${SERVER_URL}/room/${roomCodeValue}`);

    socket.onopen = () => {
        console.log("Connected to ChatSphere server");
        updateConnectionUI("connected");
    };

    socket.onmessage = (event) => {
        let data;
        try {
            data = JSON.parse(event.data);
        } catch (err) {
            console.error("Invalid message payload:", err);
            return;
        }

        if (data.type === "connected") {
            console.log("Room connected:", currentRoom);
        }

        if (data.type === "message" && typeof data.text === "string") {
            appendChatMessage(data.text, "received");
        }

        if (data.type === "peer-left") {
            appendSystemMessage("The other person left the room");
        }
    };

    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
        console.log("Server connection closed");
        updateConnectionUI("disconnected");
        if (!intentionalClose && currentRoom) {
            appendSystemMessage("Disconnected from room");
        }
    };
}