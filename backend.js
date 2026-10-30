import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence,
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, sendPasswordResetEmail } from 'firebase/auth';
import { getFirestore, doc, collection, getDoc, getDocs, setDoc, addDoc, deleteDoc,
  query, where, orderBy, limit, startAt, endAt, serverTimestamp, writeBatch, onSnapshot, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Capacitor } from '@capacitor/core';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import cfg from './firebase-config.js';

const ready = !!cfg.apiKey && !cfg.apiKey.startsWith('YOUR_');
const fire = () => window.dispatchEvent(new Event('az-ready'));
if (!ready) { window.AZ = { ready: false }; fire(); }
else {
  const app = initializeApp(cfg);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app), storage = getStorage(app), fns = getFunctions(app);
  let uid = null, profile = null, suppress = false, authCb = () => {}, pushToken = null;
  const uidByHandle = {};
  const PAL = [['#f2b84b','#ff5d73'],['#2ec4b6','#7b5cff'],['#ff5d73','#f2b84b'],['#7b5cff','#2ec4b6'],['#ff8a4b','#7b5cff']];
  const pal = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
  const tags = c => [...new Set((String(c).toLowerCase().match(/#[\p{L}\p{N}_]+/gu) || []).map(t => t.slice(1)))].slice(0, 10);

  // Convert a Firestore video doc to the shape the UI already uses.
  // The UI treats h === 'you' as "my video" and adds +1 to likes when liked, so base likes exclude my own like.
  function toClip(id, d, liked) {
    const own = d.ownerId === uid, [a, b] = pal(d.ownerId);
    uidByHandle[d.ownerHandle] = d.ownerId;
    return { id, uid: d.ownerId, u: own ? 'You' : (d.ownerName || d.ownerHandle), h: own ? 'you' : d.ownerHandle,
      c: d.caption || '', s: 'Original sound – ' + (d.ownerName || d.ownerHandle), a, b,
      l: Math.max(0, (d.likes || 0) - (liked ? 1 : 0)), m: d.comments || 0, url: d.url, ed: d.ed || null };
  }
  async function likedSet(ids) {
    const r = await Promise.all(ids.map(id => getDoc(doc(db, 'videos', id, 'likes', uid)).then(s => s.exists()).catch(() => false)));
    return new Set(ids.filter((_, i) => r[i]));
  }
  async function clipsFrom(snap) {
    const ids = snap.docs.map(d => d.id), liked = await likedSet(ids);
    return { clips: snap.docs.map(d => toClip(d.id, d.data(), liked.has(d.id))), liked: [...liked] };
  }
  async function loadProfile() {
    for (let i = 0; i < 4; i++) {
      const s = await getDoc(doc(db, 'users', uid));
      if (s.exists()) return (profile = { uid, ...s.data() });
      await new Promise(r => setTimeout(r, 600));
    }
    return (profile = null);
  }

  onAuthStateChanged(auth, async u => {
    uid = u ? u.uid : null;
    if (suppress) return;
    if (!u) { profile = null; authCb(null); return; }
    authCb(await loadProfile());
  });

  window.AZ = {
    ready: true,
    me: () => profile,
    onAuth(cb) { authCb = cb; },
    async signUp({ email, password, handle, displayName, birthYear }) {
      handle = String(handle || '').trim().toLowerCase();
      if (!/^[a-z0-9_.]{3,24}$/.test(handle)) throw new Error('Handle: 3–24 letters, numbers, dots or underscores.');
      if (!birthYear || new Date().getFullYear() - birthYear < 13) throw new Error('AlWaziri is for people 13 and older.');
      suppress = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        uid = cred.user.uid;
        const b = writeBatch(db);
        b.set(doc(db, 'handles', handle), { uid });
        b.set(doc(db, 'users', uid), { handle, displayName: (displayName || handle).slice(0, 40), birthYear,
          followersCount: 0, followingCount: 0, createdAt: serverTimestamp() });
        try { await b.commit(); }
        catch (e) { await cred.user.delete().catch(() => {}); uid = null; throw new Error('That handle is taken. Try another.'); }
      } finally { suppress = false; }
      authCb(await loadProfile());
    },
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    resetPassword: email => sendPasswordResetEmail(auth, email),
    async signOut() {
      if (pushToken && uid) await updateDoc(doc(db, 'users', uid), { fcmTokens: arrayRemove(pushToken) }).catch(() => {});
      pushToken = null; return signOut(auth);
    },

    async loadState() {
      const [f, b] = await Promise.all([getDocs(collection(db, 'users', uid, 'following')), getDocs(collection(db, 'users', uid, 'blocked'))]);
      const out = { following: [], blocked: [] };
      f.forEach(d => { uidByHandle[d.data().handle] = d.id; out.following.push(d.data().handle); });
      b.forEach(d => { uidByHandle[d.data().handle] = d.id; out.blocked.push(d.data().handle); });
      return out;
    },
    async loadFeed() {
      const snap = await getDocs(query(collection(db, 'videos'), where('status', '==', 'live'), orderBy('createdAt', 'desc'), limit(30)));
      return clipsFrom(snap);
    },
    setLike: (id, on) => on ? setDoc(doc(db, 'videos', id, 'likes', uid), { createdAt: serverTimestamp() }) : deleteDoc(doc(db, 'videos', id, 'likes', uid)),
    setFollow(handle, on) {
      const t = uidByHandle[handle]; if (!t) return Promise.resolve();
      const r = doc(db, 'users', uid, 'following', t);
      return on ? setDoc(r, { handle, createdAt: serverTimestamp() }) : deleteDoc(r);
    },
    setBlock(handle, on) {
      const t = uidByHandle[handle]; if (!t) return Promise.resolve();
      const r = doc(db, 'users', uid, 'blocked', t);
      return on ? setDoc(r, { handle, createdAt: serverTimestamp() }) : deleteDoc(r);
    },
    async loadComments(id) {
      const s = await getDocs(query(collection(db, 'videos', id, 'comments'), orderBy('createdAt', 'asc'), limit(100)));
      return s.docs.map(d => [d.data().authorName || 'user', d.data().text]);
    },
    addComment: (id, text) => addDoc(collection(db, 'videos', id, 'comments'),
      { authorId: uid, authorName: profile.handle, text: text.slice(0, 140), createdAt: serverTimestamp() }),
    report: (targetType, targetId, reason) => addDoc(collection(db, 'reports'),
      { reporterId: uid, targetType, targetId, reason, createdAt: serverTimestamp() }),
    handleToUid: h => uidByHandle[h],

    // ---- notifications ----
    watchNotifications: cb => onSnapshot(query(collection(db, 'users', uid, 'notifications'), orderBy('createdAt', 'desc'), limit(30)),
      s => cb(s.docs.map(d => { const x = d.data(); return { id: d.id, ...x, at: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : Date.now() }; })),
      () => cb([])),
    markRead(ids) { const b = writeBatch(db); ids.forEach(id => b.update(doc(db, 'users', uid, 'notifications', id), { read: true })); return b.commit(); },
    async getClip(id) {
      const s = await getDoc(doc(db, 'videos', id)); if (!s.exists() || s.data().status !== 'live') return null;
      return toClip(id, s.data(), (await likedSet([id])).has(id));
    },
    setLang: l => uid ? updateDoc(doc(db, 'users', uid), { lang: l === 'ar' ? 'ar' : 'en' }) : Promise.resolve(),
    pushSupported: () => Capacitor.isNativePlatform(),
    // Native only. Needs google-services.json (Android) / GoogleService-Info.plist + APNs key (iOS).
    async enablePush() {
      if (!Capacitor.isNativePlatform()) return 'unsupported';
      const p = await FirebaseMessaging.requestPermissions();
      if (p.receive !== 'granted') return 'denied';
      const { token } = await FirebaseMessaging.getToken();
      pushToken = token;
      await updateDoc(doc(db, 'users', uid), { fcmTokens: arrayUnion(token) });
      FirebaseMessaging.removeAllListeners().then(() => {
        FirebaseMessaging.addListener('tokenReceived', e => { pushToken = e.token; updateDoc(doc(db, 'users', uid), { fcmTokens: arrayUnion(e.token) }).catch(() => {}); });
        FirebaseMessaging.addListener('notificationActionPerformed', () => window.dispatchEvent(new Event('az-push-open')));
      });
      return 'granted';
    },

    async search(q) {
      q = String(q).trim().toLowerCase().slice(0, 40);
      if (!q) return { users: [], clips: [] };
      if (q[0] === '#') {
        const s = await getDocs(query(collection(db, 'videos'), where('hashtags', 'array-contains', q.slice(1)),
          where('status', '==', 'live'), orderBy('createdAt', 'desc'), limit(12)));
        return { users: [], ...(await clipsFrom(s)) };
      }
      const s = await getDocs(query(collection(db, 'users'), orderBy('handle'), startAt(q), endAt(q + '\uf8ff'), limit(8)));
      const users = s.docs.map(d => { uidByHandle[d.data().handle] = d.id; return { uid: d.id, handle: d.data().handle, name: d.data().displayName }; });
      return { users, clips: [] };
    },

    // Resumable upload. Returns {cancel, done}; done resolves with the clip once moderation marks it live.
    uploadVideo(blob, caption, ed, onProgress) {
      const id = doc(collection(db, 'videos')).id;
      const ext = /quicktime/.test(blob.type) ? 'mov' : /webm/.test(blob.type) ? 'webm' : 'mp4';
      const path = `videos/${uid}/${id}.${ext}`;
      const task = uploadBytesResumable(ref(storage, path), blob, { contentType: blob.type || 'video/mp4' });
      const done = new Promise((resolve, reject) => {
        task.on('state_changed', s => { if (onProgress && onProgress(s.bytesTransferred / s.totalBytes * 100, 'up') === false) task.cancel(); }, reject, async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            if (onProgress && onProgress(100, 'proc') === false) {
              await deleteObject(task.snapshot.ref).catch(() => {});
              return reject(new Error('canceled'));
            }
            await setDoc(doc(db, 'videos', id), { ownerId: uid, ownerHandle: profile.handle, ownerName: profile.displayName,
              caption, hashtags: tags(caption), storagePath: path, url, status: 'pending', likes: 0, comments: 0,
              ed: ed || null, createdAt: serverTimestamp() });
            onProgress && onProgress(100, 'scan');
            const unsub = onSnapshot(doc(db, 'videos', id), s => {
              const d = s.data(); if (!d || d.status === 'pending') return;
              unsub(); clearTimeout(t);
              d.status === 'live' ? resolve(toClip(id, d, false)) : reject(new Error('rejected'));
            });
            const t = setTimeout(() => { unsub(); reject(new Error('timeout')); }, 120000);
          } catch (e) { reject(e); }
        });
      });
      return { cancel: () => task.cancel(), done };
    },
    async deleteVideo(id) {
      const r = doc(db, 'videos', id), s = await getDoc(r);
      await deleteDoc(r);
      if (s.exists() && s.data().storagePath) await deleteObject(ref(storage, s.data().storagePath)).catch(() => {});
    },
    async deleteAccount() { await httpsCallable(fns, 'deleteAccount')(); await signOut(auth).catch(() => {}); }
  };
  fire();
}
