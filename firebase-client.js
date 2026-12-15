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
    deleteDoc,
    onSnapshot,
    query,
    where,
    orderBy,
    limit,
    writeBatch,
    arrayUnion,
    arrayRemove,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
export const ROOM_CODE_REGEX = /^[A-Z0-9_-]{2,12}$/;
export const GROUP_ID_REGEX = /^[A-Za-z0-9_-]{6,32}$/;
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_DISPLAY_NAME_LENGTH = 40;
export const MAX_BIO_LENGTH = 160;
export const MAX_SOCIAL_LINK_LENGTH = 300;
export const MAX_PHOTO_URL_LENGTH = 16000;
export const SYNTHETIC_EMAIL_DOMAIN = 'users.chatsphere.app';

const DATA_IMAGE_REGEX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const SOCIAL_LINK_REGEX = /^https?:\/\/[^\s]+$/;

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
    const response = await fetch('/firebase-config.json');
    if (!response.ok) {
        throw new Error('Could not load /firebase-config.json');
    }
    const firebaseConfig = await response.json();
    firebaseProjectId = firebaseConfig.projectId || '';
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    db = firebaseConfig.firestoreDatabaseId
        ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
        : getFirestore(app);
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

export function isValidPhotoUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return true;
    if (val.length > MAX_PHOTO_URL_LENGTH) return false;
    return val.startsWith('https://') || DATA_IMAGE_REGEX.test(val);
}

export function normalizeOptionalSocialLink(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val) && /^[^\s]+\.[^\s]+/.test(val)) {
        return `https://${val}`;
    }
    return val;
}

export function isValidSocialLink(raw) {
    const val = String(raw || '').trim();
    if (!val) return true;
    if (val.length > MAX_SOCIAL_LINK_LENGTH) return false;
    return SOCIAL_LINK_REGEX.test(val);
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

export async function registerUserProfileAtomic({
    uid,
    username,
    displayName,
    email,
    authMethod,
    photoUrl = '',
    bio = '',
    socialLink = ''
}) {
    const cleanUsername = normalizeUsername(username);
    if (!USERNAME_REGEX.test(cleanUsername)) {
        throw new Error('Username must be 3 to 20 characters using letters, numbers, or underscores.');
    }
    const usernameLower = cleanUsername.toLowerCase();
    const cleanDisplayName = String(displayName || cleanUsername).trim().slice(0, MAX_DISPLAY_NAME_LENGTH) || cleanUsername;
    const rawPhoto = String(photoUrl || '').trim();
    const cleanPhotoUrl = isValidPhotoUrl(rawPhoto) ? rawPhoto : '';
    const cleanBio = String(bio || '').trim().slice(0, MAX_BIO_LENGTH);
    const normalizedSocial = normalizeOptionalSocialLink(socialLink);
    const cleanSocialLink = isValidSocialLink(normalizedSocial) ? normalizedSocial : '';

    const existingEntry = await getUsernameEntry(usernameLower);
    if (existingEntry && existingEntry.uid !== uid) {
        throw new Error(`@${cleanUsername} is already taken. Choose another username.`);
    }

    const userRef = doc(db, 'users', uid);
    const usernameRef = doc(db, 'usernames', usernameLower);

    const buildPayloads = (includeOptional) => {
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

        if (includeOptional) {
            if (cleanPhotoUrl) {
                userPayload.photoUrl = cleanPhotoUrl;
                usernamePayload.photoUrl = cleanPhotoUrl;
            }
            if (cleanBio) {
                userPayload.bio = cleanBio;
                usernamePayload.bio = cleanBio;
            }
            if (cleanSocialLink) {
                userPayload.socialLink = cleanSocialLink;
                usernamePayload.socialLink = cleanSocialLink;
            }
        }

        return { userPayload, usernamePayload };
    };

    const hasOptional = Boolean(cleanPhotoUrl || cleanBio || cleanSocialLink);
    const { userPayload, usernamePayload } = buildPayloads(hasOptional);

    const commitPair = async (uPayload, unPayload) => {
        const batch = writeBatch(db);
        batch.set(userRef, uPayload);
        batch.set(usernameRef, unPayload);
        await batch.commit();
    };

    try {
        await commitPair(userPayload, usernamePayload);
        return {
            uid,
            username: cleanUsername,
            usernameLower,
            displayName: cleanDisplayName,
            photoUrl: cleanPhotoUrl,
            bio: cleanBio,
            socialLink: cleanSocialLink,
            authMethod: userPayload.authMethod
        };
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error || '');
        if (hasOptional && (msg.includes('Missing or insufficient permissions') || msg.includes('PERMISSION_DENIED'))) {
            // Fallback for projects whose published Firestore rules have not yet added optional profile fields
            const base = buildPayloads(false);
            try {
                await commitPair(base.userPayload, base.usernamePayload);
                return {
                    uid,
                    username: cleanUsername,
                    usernameLower,
                    displayName: cleanDisplayName,
                    photoUrl: '',
                    bio: '',
                    socialLink: '',
                    authMethod: base.userPayload.authMethod
                };
            } catch (retryError) {
                handleFirestoreError(retryError, OperationType.CREATE, `users/${uid}`);
            }
        }
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
    }
}

export async function updateUserProfile({
    currentProfile,
    newUsername,
    displayName,
    photoUrl = '',
    bio = '',
    socialLink = '',
    dmThreads = []
}) {
    if (!currentProfile || !currentProfile.uid) {
        throw new Error('You must be signed in to update your profile.');
    }

    const uid = currentProfile.uid;
    const cleanUsername = normalizeUsername(newUsername);
    if (!USERNAME_REGEX.test(cleanUsername)) {
        throw new Error('Username must be 3 to 20 characters using letters, numbers, or underscores.');
    }

    const newLower = cleanUsername.toLowerCase();
    const oldLower = currentProfile.usernameLower;
    const cleanDisplayName = String(displayName || '').trim().slice(0, MAX_DISPLAY_NAME_LENGTH) || cleanUsername;
    const cleanPhotoUrl = String(photoUrl || '').trim();
    if (!isValidPhotoUrl(cleanPhotoUrl)) {
        throw new Error('Profile photo must be an https:// image link or an uploaded image under 16 KB.');
    }

    const cleanBio = String(bio || '').trim().slice(0, MAX_BIO_LENGTH);
    const cleanSocialLink = normalizeOptionalSocialLink(socialLink);
    if (!isValidSocialLink(cleanSocialLink)) {
        throw new Error('Social link must be a valid https:// or http:// URL (max 300 characters).');
    }

    const prevPhoto = currentProfile.photoUrl || '';
    const prevBio = currentProfile.bio || '';
    const prevSocial = currentProfile.socialLink || '';

    const userRef = doc(db, 'users', uid);

    if (newLower === oldLower) {
        const userPatch = {
            displayName: cleanDisplayName,
            updatedAt: serverTimestamp()
        };
        const usernamePatch = {
            displayName: cleanDisplayName,
            lastSeen: serverTimestamp()
        };

        if (cleanUsername !== currentProfile.username) {
            userPatch.username = cleanUsername;
            usernamePatch.username = cleanUsername;
        }
        if (cleanPhotoUrl !== prevPhoto) {
            userPatch.photoUrl = cleanPhotoUrl;
            usernamePatch.photoUrl = cleanPhotoUrl;
        }
        if (cleanBio !== prevBio) {
            userPatch.bio = cleanBio;
            usernamePatch.bio = cleanBio;
        }
        if (cleanSocialLink !== prevSocial) {
            userPatch.socialLink = cleanSocialLink;
            usernamePatch.socialLink = cleanSocialLink;
        }

        const batch = writeBatch(db);
        batch.update(userRef, userPatch);
        batch.update(doc(db, 'usernames', oldLower), usernamePatch);

        try {
            await batch.commit();
        } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
        }
    } else {
        const existingEntry = await getUsernameEntry(newLower);
        if (existingEntry && existingEntry.uid !== uid) {
            throw new Error(`@${cleanUsername} is already taken. Choose another username.`);
        }

        const newUsernamePayload = {
            uid,
            username: cleanUsername,
            usernameLower: newLower,
            displayName: cleanDisplayName,
            isOnline: true,
            discoverable: true,
            lastSeen: serverTimestamp(),
            createdAt: serverTimestamp()
        };
        const userRenamePatch = {
            username: cleanUsername,
            usernameLower: newLower,
            displayName: cleanDisplayName,
            updatedAt: serverTimestamp()
        };

        if (cleanPhotoUrl) newUsernamePayload.photoUrl = cleanPhotoUrl;
        if (cleanBio) newUsernamePayload.bio = cleanBio;
        if (cleanSocialLink) newUsernamePayload.socialLink = cleanSocialLink;

        if (cleanPhotoUrl !== prevPhoto) userRenamePatch.photoUrl = cleanPhotoUrl;
        if (cleanBio !== prevBio) userRenamePatch.bio = cleanBio;
        if (cleanSocialLink !== prevSocial) userRenamePatch.socialLink = cleanSocialLink;

        const batch = writeBatch(db);
        batch.set(doc(db, 'usernames', newLower), newUsernamePayload);
        batch.delete(doc(db, 'usernames', oldLower));
        batch.update(userRef, userRenamePatch);

        try {
            await batch.commit();
        } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
        }
    }

    if (cleanUsername !== currentProfile.username && Array.isArray(dmThreads) && dmThreads.length > 0) {
        await Promise.allSettled(
            dmThreads.map((thread) => {
                if (!thread || !thread.id) return Promise.resolve();
                const field = thread.participantA === uid ? 'usernameA' : (thread.participantB === uid ? 'usernameB' : null);
                if (!field) return Promise.resolve();
                return updateDoc(doc(db, 'dms', thread.id), {
                    [field]: cleanUsername,
                    updatedAt: serverTimestamp()
                });
            })
        );
    }

    return {
        ...currentProfile,
        username: cleanUsername,
        usernameLower: newLower,
        displayName: cleanDisplayName,
        photoUrl: cleanPhotoUrl,
        bio: cleanBio,
        socialLink: cleanSocialLink
    };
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

export async function setUserDiscoverable(usernameLower, discoverable) {
    if (!usernameLower || !auth || !auth.currentUser) return;
    const path = `usernames/${usernameLower}`;
    try {
        await updateDoc(doc(db, 'usernames', usernameLower), {
            discoverable: Boolean(discoverable),
            lastSeen: serverTimestamp()
        });
    } catch (error) {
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

export function subscribeDmThread(dmId, onUpdate) {
    const path = `dms/${dmId}`;
    return onSnapshot(
        doc(db, 'dms', dmId),
        (snap) => {
            onUpdate(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        },
        (error) => {
            handleFirestoreError(error, OperationType.GET, path);
        }
    );
}

export async function editDirectMessage(dmId, messageId, newTextRaw) {
    const text = String(newTextRaw || '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) return;
    const path = `dms/${dmId}/messages/${messageId}`;
    try {
        await updateDoc(doc(db, 'dms', dmId, 'messages', messageId), {
            text,
            editedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function deleteDirectMessageForMe(dmId, messageId, uid) {
    if (!dmId || !messageId || !uid) return;
    const path = `dms/${dmId}/messages/${messageId}`;
    try {
        await updateDoc(doc(db, 'dms', dmId, 'messages', messageId), {
            deletedFor: arrayUnion(uid)
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function deleteDirectMessageForEveryone(dmId, messageId, currentPinnedId = null) {
    if (!dmId || !messageId) return;
    const path = `dms/${dmId}/messages/${messageId}`;
    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'dms', dmId, 'messages', messageId));
        if (currentPinnedId && currentPinnedId === messageId) {
            batch.update(doc(db, 'dms', dmId), {
                pinnedMessage: null,
                updatedAt: serverTimestamp()
            });
        }
        await batch.commit();
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
    }
}

export async function pinDirectMessage(dmId, pinnedPayload) {
    if (!dmId) return;
    const path = `dms/${dmId}`;
    const payload = pinnedPayload
        ? {
            id: String(pinnedPayload.id),
            text: String(pinnedPayload.text || '').trim().slice(0, 300),
            senderUsername: String(pinnedPayload.senderUsername || 'User').trim().slice(0, 40),
            pinnedBy: String(pinnedPayload.pinnedBy)
        }
        : null;
    try {
        await updateDoc(doc(db, 'dms', dmId), {
            pinnedMessage: payload,
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function clearAllDmMessagesForMe(dmId, isParticipantA) {
    if (!dmId) return;
    const path = `dms/${dmId}`;
    const field = isParticipantA ? 'clearedAtA' : 'clearedAtB';
    try {
        await updateDoc(doc(db, 'dms', dmId), {
            [field]: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function deleteAllDmMessagesForEveryone(dmId) {
    if (!dmId) return;
    const path = `dms/${dmId}/messages`;
    try {
        const snap = await getDocs(collection(db, 'dms', dmId, 'messages'));
        const docs = snap.docs;
        // Commit deletions in safe chunks under Firestore's 500-op batch limit
        for (let i = 0; i < docs.length; i += 400) {
            const chunk = docs.slice(i, i + 400);
            const batch = writeBatch(db);
            chunk.forEach((d) => batch.delete(d.ref));
            await batch.commit();
        }
        await updateDoc(doc(db, 'dms', dmId), {
            lastMessageText: '',
            lastMessageSenderId: '',
            lastMessageStatus: '',
            pinnedMessage: null,
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
    }
}

// =========================
// PERMANENT GROUPS (PUBLIC / PRIVATE, APPROVAL, OWNER & ADMIN MODERATION)
// =========================

function generateGroupId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'GRP_';
    for (let i = 0; i < 8; i += 1) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

export async function createPermanentGroup({
    myProfile,
    name,
    description = '',
    visibility = 'public',
    requireApproval = false
}) {
    if (!myProfile || !myProfile.uid) {
        throw new Error('Sign in to create a permanent group.');
    }
    const cleanName = String(name || '').trim().slice(0, 40);
    if (cleanName.length < 2) {
        throw new Error('Group name must be at least 2 characters.');
    }
    const cleanDesc = String(description || '').trim().slice(0, 160);
    const cleanVis = visibility === 'private' ? 'private' : 'public';
    const groupId = generateGroupId();
    const path = `groups/${groupId}`;

    const payload = {
        groupId,
        name: cleanName,
        description: cleanDesc,
        visibility: cleanVis,
        requireApproval: Boolean(requireApproval),
        ownerId: myProfile.uid,
        ownerUsername: myProfile.username,
        adminIds: [],
        memberIds: [myProfile.uid],
        bannedIds: [],
        memberUsernames: {
            [myProfile.uid]: myProfile.username
        },
        pinnedMessage: null,
        lastMessageText: '',
        lastMessageSenderName: '',
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    try {
        await setDoc(doc(db, 'groups', groupId), payload);
        return { id: groupId, ...payload };
    } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
    }
}

export async function getGroupById(groupIdRaw) {
    const groupId = String(groupIdRaw || '').trim();
    if (!GROUP_ID_REGEX.test(groupId)) return null;
    const path = `groups/${groupId}`;
    try {
        const snap = await getDoc(doc(db, 'groups', groupId));
        return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
    }
}

export function subscribeMyGroups(uid, onUpdate) {
    const path = 'groups';
    const q = query(
        collection(db, 'groups'),
        where('memberIds', 'array-contains', uid),
        limit(40)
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

export async function listPublicGroups() {
    const path = 'groups';
    try {
        const q = query(
            collection(db, 'groups'),
            where('visibility', '==', 'public'),
            limit(40)
        );
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.memberIds ? b.memberIds.length : 0) - (a.memberIds ? a.memberIds.length : 0));
        return list;
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
    }
}

export function subscribeGroupDoc(groupId, onUpdate) {
    const path = `groups/${groupId}`;
    return onSnapshot(
        doc(db, 'groups', groupId),
        (snap) => {
            onUpdate(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        },
        (error) => {
            handleFirestoreError(error, OperationType.GET, path);
        }
    );
}

export function subscribeGroupMessages(groupId, onUpdate) {
    const path = `groups/${groupId}/messages`;
    const q = query(
        collection(db, 'groups', groupId, 'messages'),
        orderBy('createdAt', 'asc'),
        limit(150)
    );
    return onSnapshot(
        q,
        (snap) => {
            onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (error) => {
            handleFirestoreError(error, OperationType.LIST, path);
        }
    );
}

export async function sendGroupMessage(groupId, myProfile, textRaw) {
    const text = String(textRaw || '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) return;
    const msgRef = doc(collection(db, 'groups', groupId, 'messages'));
    const groupRef = doc(db, 'groups', groupId);

    const batch = writeBatch(db);
    batch.set(msgRef, {
        senderId: myProfile.uid,
        senderUsername: myProfile.username,
        text,
        createdAt: serverTimestamp()
    });
    batch.update(groupRef, {
        lastMessageText: text.slice(0, 200),
        lastMessageSenderName: myProfile.username,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    });

    try {
        await batch.commit();
        return msgRef.id;
    } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `groups/${groupId}/messages`);
    }
}

export async function editGroupMessage(groupId, messageId, newTextRaw) {
    const text = String(newTextRaw || '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) return;
    const path = `groups/${groupId}/messages/${messageId}`;
    try {
        await updateDoc(doc(db, 'groups', groupId, 'messages', messageId), {
            text,
            editedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function deleteGroupMessageForMe(groupId, messageId, uid) {
    if (!groupId || !messageId || !uid) return;
    const path = `groups/${groupId}/messages/${messageId}`;
    try {
        await updateDoc(doc(db, 'groups', groupId, 'messages', messageId), {
            deletedFor: arrayUnion(uid)
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function deleteGroupMessageForEveryone(groupId, messageId, currentPinnedId = null) {
    if (!groupId || !messageId) return;
    const path = `groups/${groupId}/messages/${messageId}`;
    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'groups', groupId, 'messages', messageId));
        if (currentPinnedId && currentPinnedId === messageId) {
            batch.update(doc(db, 'groups', groupId), {
                pinnedMessage: null,
                updatedAt: serverTimestamp()
            });
        }
        await batch.commit();
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
    }
}

export async function pinGroupMessage(groupId, pinnedPayload) {
    if (!groupId) return;
    const path = `groups/${groupId}`;
    const payload = pinnedPayload
        ? {
            id: String(pinnedPayload.id),
            text: String(pinnedPayload.text || '').trim().slice(0, 300),
            senderUsername: String(pinnedPayload.senderUsername || 'Member').trim().slice(0, 40),
            pinnedBy: String(pinnedPayload.pinnedBy)
        }
        : null;
    try {
        await updateDoc(doc(db, 'groups', groupId), {
            pinnedMessage: payload,
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function markGroupMessagesAsSeen(groupId, messageIds, myProfile) {
    if (!groupId || !Array.isArray(messageIds) || !messageIds.length || !myProfile || !myProfile.uid) return;
    const path = `groups/${groupId}/messages`;
    const cleanDisplayName = String(myProfile.displayName || myProfile.username || 'Member').trim().slice(0, 40) || myProfile.username;
    const entry = {
        username: myProfile.username,
        displayName: cleanDisplayName,
        seenAt: serverTimestamp()
    };
    const fieldKey = `seenBy.${myProfile.uid}`;

    try {
        for (let i = 0; i < messageIds.length; i += 400) {
            const chunk = messageIds.slice(i, i + 400);
            const batch = writeBatch(db);
            chunk.forEach((msgId) => {
                batch.update(doc(db, 'groups', groupId, 'messages', msgId), {
                    [fieldKey]: entry
                });
            });
            await batch.commit();
        }
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function joinGroupDirectly(groupId, myProfile) {
    if (!groupId || !myProfile || !myProfile.uid) return;
    const path = `groups/${groupId}`;
    try {
        await updateDoc(doc(db, 'groups', groupId), {
            memberIds: arrayUnion(myProfile.uid),
            [`memberUsernames.${myProfile.uid}`]: myProfile.username,
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function requestToJoinGroup(groupId, myProfile) {
    if (!groupId || !myProfile || !myProfile.uid) return;
    const path = `groups/${groupId}/joinRequests/${myProfile.uid}`;
    const payload = {
        uid: myProfile.uid,
        username: myProfile.username,
        displayName: myProfile.displayName || myProfile.username,
        status: 'pending',
        createdAt: serverTimestamp()
    };
    if (myProfile.photoUrl && isValidPhotoUrl(myProfile.photoUrl)) {
        payload.photoUrl = myProfile.photoUrl;
    }
    try {
        await setDoc(doc(db, 'groups', groupId, 'joinRequests', myProfile.uid), payload);
    } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
    }
}

export async function getMyJoinRequest(groupId, uid) {
    if (!groupId || !uid) return null;
    try {
        const snap = await getDoc(doc(db, 'groups', groupId, 'joinRequests', uid));
        return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (_err) {
        return null;
    }
}

export function subscribeGroupJoinRequests(groupId, onUpdate) {
    const path = `groups/${groupId}/joinRequests`;
    return onSnapshot(
        collection(db, 'groups', groupId, 'joinRequests'),
        (snap) => {
            onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (error) => {
            handleFirestoreError(error, OperationType.LIST, path);
        }
    );
}

export async function approveGroupJoinRequest(groupId, reqEntry) {
    if (!groupId || !reqEntry || !reqEntry.uid) return;
    const path = `groups/${groupId}/joinRequests/${reqEntry.uid}`;
    try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'groups', groupId), {
            memberIds: arrayUnion(reqEntry.uid),
            [`memberUsernames.${reqEntry.uid}`]: reqEntry.username,
            updatedAt: serverTimestamp()
        });
        batch.delete(doc(db, 'groups', groupId, 'joinRequests', reqEntry.uid));
        await batch.commit();
    } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
    }
}

export async function declineGroupJoinRequest(groupId, requesterUid) {
    if (!groupId || !requesterUid) return;
    const path = `groups/${groupId}/joinRequests/${requesterUid}`;
    try {
        await deleteDoc(doc(db, 'groups', groupId, 'joinRequests', requesterUid));
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
    }
}

export async function updateGroupSettings(groupId, { name, description, visibility, requireApproval }) {
    const path = `groups/${groupId}`;
    const patch = { updatedAt: serverTimestamp() };
    if (typeof name === 'string' && name.trim().length >= 2) {
        patch.name = name.trim().slice(0, 40);
    }
    if (typeof description === 'string') {
        patch.description = description.trim().slice(0, 160);
    }
    if (visibility === 'public' || visibility === 'private') {
        patch.visibility = visibility;
    }
    if (typeof requireApproval === 'boolean') {
        patch.requireApproval = requireApproval;
    }
    try {
        await updateDoc(doc(db, 'groups', groupId), patch);
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function setGroupAdminRole(groupId, targetUid, makeAdmin) {
    if (!groupId || !targetUid) return;
    const path = `groups/${groupId}`;
    try {
        await updateDoc(doc(db, 'groups', groupId), {
            adminIds: makeAdmin ? arrayUnion(targetUid) : arrayRemove(targetUid),
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function kickGroupMember(groupId, targetUid, actorIsOwner = false) {
    if (!groupId || !targetUid) return;
    const path = `groups/${groupId}`;
    const patch = {
        memberIds: arrayRemove(targetUid),
        updatedAt: serverTimestamp()
    };
    if (actorIsOwner) {
        patch.adminIds = arrayRemove(targetUid);
    }
    try {
        await updateDoc(doc(db, 'groups', groupId), patch);
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function banGroupMember(groupId, targetUid, actorIsOwner = false) {
    if (!groupId || !targetUid) return;
    const path = `groups/${groupId}`;
    const patch = {
        memberIds: arrayRemove(targetUid),
        bannedIds: arrayUnion(targetUid),
        updatedAt: serverTimestamp()
    };
    if (actorIsOwner) {
        patch.adminIds = arrayRemove(targetUid);
    }
    try {
        await updateDoc(doc(db, 'groups', groupId), patch);
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function unbanGroupMember(groupId, targetUid) {
    if (!groupId || !targetUid) return;
    const path = `groups/${groupId}`;
    try {
        await updateDoc(doc(db, 'groups', groupId), {
            bannedIds: arrayRemove(targetUid),
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function leavePermanentGroup(groupId, uid) {
    if (!groupId || !uid) return;
    const path = `groups/${groupId}`;
    try {
        await updateDoc(doc(db, 'groups', groupId), {
            memberIds: arrayRemove(uid),
            adminIds: arrayRemove(uid),
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
    }
}

export async function deletePermanentGroup(groupId) {
    if (!groupId) return;
    const path = `groups/${groupId}`;
    try {
        await deleteDoc(doc(db, 'groups', groupId));
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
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
