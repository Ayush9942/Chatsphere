import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocFromServer,
    getDocs,
    setDoc,
    updateDoc,
    onSnapshot,
    query,
    where,
    orderBy,
    limit,
    writeBatch,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
export const ROOM_CODE_REGEX = /^[A-Z0-9_-]{2,12}$/;
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_DISPLAY_NAME_LENGTH = 40;
export const SYNTHETIC_EMAIL_DOMAIN = 'users.chatsphere.app';

export const OperationType = Object.freeze({
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write'
});

let app = null;
export let auth = null;
export let db = null;
export let firebaseProjectId = '';
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(error, operationType, path) {
    const currentUser = auth ? auth.currentUser : null;
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: currentUser ? currentUser.uid : null,
            email: currentUser ? currentUser.email : null,
            emailVerified: currentUser ? currentUser.emailVerified : null,
            isAnonymous: currentUser ? currentUser.isAnonymous : null,
            tenantId: currentUser ? currentUser.tenantId : null,
            providerInfo: currentUser && currentUser.providerData
                ? currentUser.providerData.map((provider) => ({
                    providerId: provider.providerId,
                    email: provider.email
                }))
                : []
        },
        operationType,
        path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
    if (!db) return;
    try {
        await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
            console.error('Please check your Firebase configuration.');
        }
    }
}

export async function initFirebase() {
    if (app && auth && db) {
        return { app, auth, db, projectId: firebaseProjectId };
    }
    const response = await fetch('/firebase-applet-config.json');
    if (!response.ok) {
        throw new Error('Could not load /firebase-applet-config.json');
    }
    const firebaseConfig = await response.json();
    firebaseProjectId = firebaseConfig.projectId || '';
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    // CRITICAL: Always pass firebaseConfig.firestoreDatabaseId explicitly
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(app);

    if (typeof window !== 'undefined') {
        testConnection();
    }

    return { app, auth, db, projectId: firebaseProjectId };
}

export function subscribeAuth(callback) {
    return onAuthStateChanged(auth, callback);
}

export function normalizeUsername(raw) {
    return String(raw || '').trim();
}

export function isValidUsernameFormat(raw) {
    return USERNAME_REGEX.test(normalizeUsername(raw));
}

export function usernameToSyntheticEmail(username) {
    return `${normalizeUsername(username).toLowerCase()}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

export function suggestUsernameFromUser(user) {
    const base = (user.displayName || (user.email ? user.email.split('@')[0] : 'user'))
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 14);
    const safeBase = base.length >= 3 ? base : `user_${Math.floor(100 + Math.random() * 900)}`;
    return safeBase;
}

export async function getUsernameEntry(usernameRaw) {
    const lower = normalizeUsername(usernameRaw).toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(lower)) return null;
    const path = `usernames/${lower}`;
    try {
        const snap = await getDoc(doc(db, 'usernames', lower));
        return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
    }
}

export async function isUsernameTakenByAccount(usernameRaw) {
    const entry = await getUsernameEntry(usernameRaw);
    return Boolean(entry);
}

export async function getUserProfile(uid) {
    const path = `users/${uid}`;
    try {
        const snap = await getDoc(doc(db, 'users', uid));
        return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
    }
}

export async function registerUserProfileAtomic({ uid, username, displayName, email, authMethod }) {
    const cleanUsername = normalizeUsername(username);
    if (!USERNAME_REGEX.test(cleanUsername)) {
        throw new Error('Username must be 3 to 20 characters using letters, numbers, or underscores.');
    }
    const usernameLower = cleanUsername.toLowerCase();
    const cleanDisplayName = String(displayName || cleanUsername).trim().slice(0, MAX_DISPLAY_NAME_LENGTH) || cleanUsername;

    const existingEntry = await getUsernameEntry(usernameLower);
    if (existingEntry && existingEntry.uid !== uid) {
        throw new Error(`@${cleanUsername} is already taken. Choose another username.`);
    }

    const userRef = doc(db, 'users', uid);
    const usernameRef = doc(db, 'usernames', usernameLower);

    const userPayload = {
        uid,
        username: cleanUsername,
        usernameLower,
        displayName: cleanDisplayName,
        authMethod: authMethod === 'password' ? 'password' : 'google',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
    if (email && typeof email === 'string' && email.length <= 254) {
        userPayload.email = email;
    }

    const usernamePayload = {
        uid,
        username: cleanUsername,
        usernameLower,
        displayName: cleanDisplayName,
        isOnline: true,
        discoverable: true,
        lastSeen: serverTimestamp(),
        createdAt: serverTimestamp()
    };

    const batch = writeBatch(db);
    batch.set(userRef, userPayload);
    batch.set(usernameRef, usernamePayload);

    try {
        await batch.commit();
        return {
            uid,
            username: cleanUsername,
            usernameLower,
            displayName: cleanDisplayName,
            authMethod: userPayload.authMethod
        };
    } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
    }
}

export async function signInWithGooglePopup() {
    return signInWithPopup(auth, googleProvider);
}

export async function signInWithUsernamePassword(usernameRaw, password) {
    const clean = normalizeUsername(usernameRaw);
    if (!USERNAME_REGEX.test(clean)) {
        throw new Error('Enter a valid username (3–20 letters, numbers, or underscores).');
    }
    if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
    }
    const email = usernameToSyntheticEmail(clean);
    return signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithUsernamePassword(usernameRaw, password, displayNameRaw) {
    const clean = normalizeUsername(usernameRaw);
    if (!USERNAME_REGEX.test(clean)) {
        throw new Error('Username must be 3–20 characters (letters, numbers, underscores).');
    }
    if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
    }

    const taken = await isUsernameTakenByAccount(clean);
    if (taken) {
        throw new Error(`@${clean} is already taken. Try a different username.`);
    }

    const email = usernameToSyntheticEmail(clean);
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const profile = await registerUserProfileAtomic({
        uid: credential.user.uid,
        username: clean,
        displayName: displayNameRaw || clean,
        email,
        authMethod: 'password'
    });
    return { user: credential.user, profile };
}

export async function logOutUser(usernameLower) {
    if (usernameLower && auth && auth.currentUser) {
        try {
            await setUserOnlineStatus(usernameLower, false);
        } catch (err) {
            console.warn('Could not set offline status before sign out:', err);
        }
    }
    return signOut(auth);
}

export async function setUserOnlineStatus(usernameLower, isOnline) {
    if (!usernameLower || !auth || !auth.currentUser) return;
    const path = `usernames/${usernameLower}`;
    try {
        await updateDoc(doc(db, 'usernames', usernameLower), {
            isOnline: Boolean(isOnline),
            lastSeen: serverTimestamp()
        });
    } catch (error) {
        // Ignore transient offline failures during pagehide/unload
        if (error instanceof Error && error.message.includes('the client is offline')) return;
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function searchRegisteredUsers(termRaw, currentUid) {
    const term = normalizeUsername(termRaw).toLowerCase().replace(/^@/, '');
    const resultsMap = new Map();

    // 1. Exact O(1) lookup if valid username shape
    if (/^[a-z0-9_]{3,20}$/.test(term)) {
        const exact = await getUsernameEntry(term);
        if (exact && exact.uid !== currentUid) {
            resultsMap.set(exact.usernameLower, exact);
        }
    }

    // 2. Discoverable directory query (single-field index, strictly bounded)
    const path = 'usernames';
    try {
        const q = query(
            collection(db, 'usernames'),
            where('discoverable', '==', true),
            limit(50)
        );
        const snap = await getDocs(q);
        snap.forEach((docSnap) => {
            const data = docSnap.data();
            if (data.uid === currentUid) return;
            if (
                !term ||
                data.usernameLower.includes(term) ||
                (data.displayName && data.displayName.toLowerCase().includes(term))
            ) {
                resultsMap.set(data.usernameLower, { id: docSnap.id, ...data });
            }
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
    }

    return Array.from(resultsMap.values()).sort((a, b) => {
        if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
        return a.usernameLower.localeCompare(b.usernameLower);
    });
}

export function subscribeUserPresence(usernameLower, onUpdate) {
    const path = `usernames/${usernameLower}`;
    return onSnapshot(
        doc(db, 'usernames', usernameLower),
        (snap) => {
            onUpdate(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        },
        (error) => {
            handleFirestoreError(error, OperationType.GET, path);
        }
    );
}

// =========================
// DIRECT MESSAGES (1-to-1)
// =========================

export function buildDmId(uid1, uid2) {
    const [a, b] = [uid1, uid2].sort();
    return `${a}_${b}`;
}

export async function ensureDirectConversation(myProfile, targetEntry) {
    if (!myProfile || !targetEntry || myProfile.uid === targetEntry.uid) {
        throw new Error('Cannot start a direct message with yourself.');
    }

    const [participantA, participantB] = [myProfile.uid, targetEntry.uid].sort();
    const dmId = `${participantA}_${participantB}`;
    const usernameA = participantA === myProfile.uid ? myProfile.username : targetEntry.username;
    const usernameB = participantB === myProfile.uid ? myProfile.username : targetEntry.username;

    const dmRef = doc(db, 'dms', dmId);
    const path = `dms/${dmId}`;

    try {
        const existing = await getDoc(dmRef);
        if (existing.exists()) {
            return { id: existing.id, ...existing.data() };
        }
    } catch (error) {
        // If doc does not exist yet, Firestore rules may deny `get` because existing().participants is null.
        // Fall through to create it safely.
        const msg = error instanceof Error ? error.message : String(error);
        if (!msg.includes('permission') && !msg.includes('PERMISSION_DENIED')) {
            handleFirestoreError(error, OperationType.GET, path);
        }
    }

    const payload = {
        dmId,
        participants: [participantA, participantB],
        participantA,
        participantB,
        usernameA,
        usernameB,
        lastMessageText: '',
        lastMessageSenderId: '',
        lastMessageStatus: '',
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    try {
        await setDoc(dmRef, payload);
        return { id: dmId, ...payload };
    } catch (error) {
        // Race condition: other user created it simultaneously
        try {
            const retry = await getDoc(dmRef);
            if (retry.exists()) return { id: retry.id, ...retry.data() };
        } catch (_ignored) {
            // Fall through to structured error
        }
        handleFirestoreError(error, OperationType.CREATE, path);
    }
}

export function subscribeDmInbox(uid, onUpdate) {
    const path = 'dms';
    const q = query(
        collection(db, 'dms'),
        where('participants', 'array-contains', uid),
        limit(30)
    );
    return onSnapshot(
        q,
        (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            list.sort((a, b) => {
                const aMs = a.lastMessageAt && a.lastMessageAt.toMillis ? a.lastMessageAt.toMillis() : 0;
                const bMs = b.lastMessageAt && b.lastMessageAt.toMillis ? b.lastMessageAt.toMillis() : 0;
                return bMs - aMs;
            });
            onUpdate(list);
        },
        (error) => {
            handleFirestoreError(error, OperationType.LIST, path);
        }
    );
}

export function subscribeDmMessages(dmId, onUpdate) {
    const path = `dms/${dmId}/messages`;
    const q = query(
        collection(db, 'dms', dmId, 'messages'),
        orderBy('createdAt', 'asc'),
        limit(120)
    );
    return onSnapshot(
        q,
        (snap) => {
            const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onUpdate(msgs);
        },
        (error) => {
            handleFirestoreError(error, OperationType.LIST, path);
        }
    );
}

export async function sendDirectMessage(dmId, myProfile, textRaw) {
    const text = String(textRaw || '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) return;

    const msgRef = doc(collection(db, 'dms', dmId, 'messages'));
    const dmRef = doc(db, 'dms', dmId);

    const batch = writeBatch(db);
    batch.set(msgRef, {
        senderId: myProfile.uid,
        senderUsername: myProfile.username,
        text,
        status: 'delivered',
        createdAt: serverTimestamp()
    });
    batch.update(dmRef, {
        lastMessageText: text.slice(0, 200),
        lastMessageSenderId: myProfile.uid,
        lastMessageStatus: 'delivered',
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    });

    try {
        await batch.commit();
        return msgRef.id;
    } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `dms/${dmId}/messages`);
    }
}

export async function markDmMessagesAsSeen(dmId, messageIds, updateThreadPreview) {
    if (!messageIds.length && !updateThreadPreview) return;

    const batch = writeBatch(db);
    messageIds.forEach((msgId) => {
        batch.update(doc(db, 'dms', dmId, 'messages', msgId), {
            status: 'seen',
            seenAt: serverTimestamp()
        });
    });

    if (updateThreadPreview) {
        batch.update(doc(db, 'dms', dmId), {
            lastMessageStatus: 'seen',
            updatedAt: serverTimestamp()
        });
    }

    try {
        await batch.commit();
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `dms/${dmId}/messages`);
    }
}

// =========================
// SAVED ROOM HISTORY (SIGNED-IN ONLY; GUESTS STORE NOTHING)
// =========================

export async function archiveRoomMessage(uid, roomCode, { senderUsername, isSelf, isGuest, text }) {
    if (!uid || !ROOM_CODE_REGEX.test(roomCode)) return;
    const cleanText = String(text || '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!cleanText) return;

    const cleanSender = String(senderUsername || 'Participant').trim().slice(0, 24) || 'Participant';
    const roomRef = doc(db, 'users', uid, 'savedRooms', roomCode);
    const roomPath = `users/${uid}/savedRooms/${roomCode}`;

    try {
        const roomSnap = await getDoc(roomRef);
        if (!roomSnap.exists()) {
            await setDoc(roomRef, {
                roomCode,
                ownerId: uid,
                lastMessageText: cleanText.slice(0, 200),
                lastMessageAt: serverTimestamp(),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
        } else {
            await updateDoc(roomRef, {
                lastMessageText: cleanText.slice(0, 200),
                lastMessageAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
        }

        const msgRef = doc(collection(db, 'users', uid, 'savedRooms', roomCode, 'messages'));
        await setDoc(msgRef, {
            ownerId: uid,
            senderUsername: cleanSender,
            isSelf: Boolean(isSelf),
            isGuest: Boolean(isGuest),
            text: cleanText,
            createdAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, roomPath);
    }
}

export async function loadSavedRooms(uid) {
    if (!uid) return [];
    const path = `users/${uid}/savedRooms`;
    try {
        const q = query(
            collection(db, 'users', uid, 'savedRooms'),
            where('ownerId', '==', uid),
            limit(15)
        );
        const snap = await getDocs(q);
        const rooms = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        rooms.sort((a, b) => {
            const aMs = a.lastMessageAt && a.lastMessageAt.toMillis ? a.lastMessageAt.toMillis() : 0;
            const bMs = b.lastMessageAt && b.lastMessageAt.toMillis ? b.lastMessageAt.toMillis() : 0;
            return bMs - aMs;
        });
        return rooms;
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
    }
}

export async function loadSavedRoomMessages(uid, roomCode) {
    if (!uid || !ROOM_CODE_REGEX.test(roomCode)) return [];
    const path = `users/${uid}/savedRooms/${roomCode}/messages`;
    try {
        const q = query(
            collection(db, 'users', uid, 'savedRooms', roomCode, 'messages'),
            where('ownerId', '==', uid),
            limit(60)
        );
        const snap = await getDocs(q);
        const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        msgs.sort((a, b) => {
            const aMs = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
            const bMs = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
            return aMs - bMs;
        });
        return msgs;
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
    }
}
