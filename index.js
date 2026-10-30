const { onDocumentCreated, onDocumentDeleted } = require('firebase-functions/v2/firestore');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();
const inc = n => admin.firestore.FieldValue.increment(n);


// ---- Notifications: in-app inbox document + FCM push ----
const TXT = {
  en: { title: 'AlWaziri', like: h => `@${h} liked your video`, follow: h => `@${h} started following you`, comment: (h, t) => `@${h}: ${t}` },
  ar: { title: 'الوزيري', like: h => `أعجب @${h} بالفيديو الخاص بك`, follow: h => `بدأ @${h} بمتابعتك`, comment: (h, t) => `@${h}: ${t}` }
};
async function push(toUid, n) {
  try {
    const u = (await db.doc(`users/${toUid}`).get()).data() || {};
    const tokens = (u.fcmTokens || []).slice(0, 20);
    if (!tokens.length) return;
    const L = TXT[u.lang] || TXT.en;
    const body = n.type === 'comment' ? L.comment(n.actorHandle, n.text) : L[n.type](n.actorHandle);
    const r = await admin.messaging().sendEachForMulticast({ tokens, notification: { title: L.title, body },
      data: { type: n.type, videoId: n.videoId || '' } });
    const dead = tokens.filter((_, i) => !r.responses[i].success && /not-registered|invalid-registration/.test(r.responses[i].error?.code || ''));
    if (dead.length) await db.doc(`users/${toUid}`).update({ fcmTokens: admin.firestore.FieldValue.arrayRemove(...dead) });
  } catch (e) { console.error('push failed', e); }
}
// id makes like/follow notifications idempotent (toggling a like does not re-notify).
async function notify(toUid, actorId, n) {
  if (!toUid || toUid === actorId) return;
  const a = (await db.doc(`users/${actorId}`).get()).data();
  if (!a) return;
  const doc = { type: n.type, actorId, actorHandle: a.handle, videoId: n.videoId || null, text: (n.text || '').slice(0, 80),
    read: false, createdAt: admin.firestore.FieldValue.serverTimestamp() };
  const ref = n.id ? db.doc(`users/${toUid}/notifications/${n.id}`) : db.collection(`users/${toUid}/notifications`).doc();
  try { await ref.create(doc); } catch (e) { if (e.code === 6) return; throw e; }
  await push(toUid, { ...doc, actorHandle: a.handle });
}

// Counters (clients cannot write these fields).
exports.likeAdded = onDocumentCreated('videos/{vid}/likes/{uid}', async e => {
  const ref = db.doc(`videos/${e.params.vid}`);
  await ref.update({ likes: inc(1) });
  const v = (await ref.get()).data();
  if (v) await notify(v.ownerId, e.params.uid, { type: 'like', videoId: e.params.vid, id: `like_${e.params.vid}_${e.params.uid}` });
});
exports.likeRemoved = onDocumentDeleted('videos/{vid}/likes/{uid}', e =>
  db.doc(`videos/${e.params.vid}`).update({ likes: inc(-1) }).catch(() => {}));
exports.commentAdded = onDocumentCreated('videos/{vid}/comments/{cid}', async e => {
  const ref = db.doc(`videos/${e.params.vid}`);
  await ref.update({ comments: inc(1) });
  const v = (await ref.get()).data(), c = e.data.data();
  if (v) await notify(v.ownerId, c.authorId, { type: 'comment', videoId: e.params.vid, text: c.text });
});
exports.commentRemoved = onDocumentDeleted('videos/{vid}/comments/{cid}', e =>
  db.doc(`videos/${e.params.vid}`).update({ comments: inc(-1) }).catch(() => {}));
exports.followAdded = onDocumentCreated('users/{uid}/following/{target}', async e => {
  await db.doc(`users/${e.params.uid}`).update({ followingCount: inc(1) });
  await db.doc(`users/${e.params.target}`).update({ followersCount: inc(1) });
  await notify(e.params.target, e.params.uid, { type: 'follow', id: `follow_${e.params.uid}` });
});
exports.followRemoved = onDocumentDeleted('users/{uid}/following/{target}', async e => {
  await db.doc(`users/${e.params.uid}`).update({ followingCount: inc(-1) }).catch(() => {});
  await db.doc(`users/${e.params.target}`).update({ followersCount: inc(-1) }).catch(() => {});
});

// PLACEHOLDER moderation: replace scanVideo() with a real classifier
// (Google Video Intelligence explicit-content detection, or a third-party
// service) before launch. Until then every video is approved automatically.
async function scanVideo(video) { return { safe: true }; }
exports.moderateVideo = onDocumentCreated('videos/{vid}', async e => {
  const v = e.data.data();
  const r = await scanVideo(v);
  await e.data.ref.update({ status: r.safe ? 'live' : 'removed' });
});

// Reports: hide a video for review after 3 reports.
exports.reportFiled = onDocumentCreated('reports/{rid}', async e => {
  const r = e.data.data();
  if (r.targetType !== 'video') return;
  const ref = db.doc(`videos/${r.targetId}`);
  await db.runTransaction(async t => {
    const s = await t.get(ref);
    if (!s.exists) return;
    const n = (s.data().reportCount || 0) + 1;
    t.update(ref, { reportCount: n, ...(n >= 3 ? { status: 'under_review' } : {}) });
  });
});

// Remove likes/comments left behind when a video is deleted.
exports.videoDeleted = onDocumentDeleted('videos/{vid}', e => db.recursiveDelete(db.doc(`videos/${e.params.vid}`)));

// Account deletion required by Apple and Google Play.
exports.deleteAccount = onCall(async req => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const uid = req.auth.uid;
  const vids = await db.collection('videos').where('ownerId', '==', uid).get();
  for (const d of vids.docs) { await db.recursiveDelete(d.ref); }
  await admin.storage().bucket().deleteFiles({ prefix: `videos/${uid}/` });
  await admin.storage().bucket().deleteFiles({ prefix: `avatars/${uid}/` });
  const cs = await db.collectionGroup('comments').where('authorId', '==', uid).get();
  await Promise.all(cs.docs.map(d => d.ref.delete()));
  const u = await db.doc(`users/${uid}`).get();
  if (u.exists && u.data().handle) await db.doc(`handles/${u.data().handle}`).delete().catch(() => {});
  await db.recursiveDelete(db.doc(`users/${uid}`));
  await admin.auth().deleteUser(uid);
  return { ok: true };
});
