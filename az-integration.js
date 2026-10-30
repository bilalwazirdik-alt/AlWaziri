/* Connects the existing AlWaziri UI to Firebase (window.AZ, built from src/backend.js).
   If AZ is not configured, this file does nothing and the app stays in demo mode. */
(function () {
  let booted = false;
  const boot = () => { if (booted || !window.AZ || !window.AZ.ready) return; booted = true; live(); };
  window.addEventListener('az-ready', boot);
  if (window.AZ) boot();

  function live() {
    const AZ = window.AZ;
    let me = null, known = { blocked: [] };
    const REASONS = ['Spam or scams', 'Harassment or hate', 'Nudity or sexual content', 'Violence or dangerous acts', 'Under-13 user'];
    const ERR = {
      'auth/invalid-credential': 'Email or password is incorrect.', 'auth/wrong-password': 'Email or password is incorrect.',
      'auth/user-not-found': 'Email or password is incorrect.', 'auth/email-already-in-use': 'That email already has an account.',
      'auth/weak-password': 'Use a password with at least 6 characters.', 'auth/invalid-email': 'Enter a valid email address.',
      'auth/network-request-failed': 'No connection. Check your internet and try again.', 'auth/too-many-requests': 'Too many attempts. Wait a bit and try again.'
    };
    const errMsg = e => ERR[e && e.code] || (e && e.message && !/^Firebase|auth\//.test(e.message) ? e.message : 'Something went wrong. Try again.');

    const st = document.createElement('style');
    st.textContent = '#gate{display:flex;overflow-y:auto}#gate>div{margin:auto;width:100%}#gate input[type=email],#gate input[type=password]{flex:none;width:100%;background:rgba(127,127,160,.16);border:1px solid var(--line);border-radius:12px;padding:10px 12px;color:var(--tx);font:inherit}#gate form{display:flex;flex-direction:column;gap:10px;max-width:320px;margin:0 auto}#gate .lnk{color:var(--gold);font-weight:700;margin-top:6px}#nav button{position:relative}#nav .nb{position:absolute;top:0;inset-inline-start:calc(50% + 6px);min-width:18px;height:18px;border-radius:9px;background:var(--rose);color:#fff;font:700 11px/18px sans-serif;font-style:normal;text-align:center;padding:0 4px}.nt.un{background:rgba(242,184,75,.12)}';
    document.head.append(st);

    // ---- auth screen ----
    const logo = ($('#gate svg.logo') || { outerHTML: '' }).outerHTML;
    const gateHead = `${logo}<h1 style="font-size:34px">AlWaziri</h1><p class="mut" style="margin:4px 0 18px">الوزيري · short videos</p>`;
    function wipe() { V.splice(0, V.length); renderFeed(); }
    function loading() { $('#gate').hidden = false; $('#gate').innerHTML = `<div>${gateHead}<p class="mut">Loading…</p></div>`; }
    function authUI(mode) {
      mode = mode || 'in';
      const up = mode === 'up', g = $('#gate'); g.hidden = false;
      g.innerHTML = `<div>${gateHead}<form id="af" novalidate>
        <input type="email" id="ae" placeholder="Email" autocomplete="email" aria-label="Email">
        <input type="password" id="ap" placeholder="Password" autocomplete="${up ? 'new-password' : 'current-password'}" aria-label="Password">
        ${up ? `<input type="text" id="ah" placeholder="Handle (letters, numbers, _ .)" maxlength="24" autocapitalize="none" aria-label="Handle">
        <input type="text" id="an" placeholder="Display name" maxlength="40" aria-label="Display name">
        <input type="number" id="ay" placeholder="Birth year" min="1900" max="${new Date().getFullYear()}" aria-label="Birth year">
        <p class="mut" style="font-size:12px">You must be 13 or older. By continuing you agree to the Terms of use and Privacy policy.</p>` : ''}
        <button class="btn" id="asub" type="submit">${up ? 'Create account' : 'Log in'}</button>
        <p id="gmsg" style="color:var(--rose);min-height:1.2em"></p>
        <button class="lnk" type="button" id="asw">${up ? 'I already have an account' : 'Create a new account'}</button>
        ${up ? '' : '<button class="lnk" type="button" id="arp" style="color:var(--mut)">Forgot password?</button>'}
        ${window.AZI ? `<button class="lnk" type="button" id="alg" style="color:var(--mut)">${window.AZI.label()}</button>` : ''}
      </form></div>`;
      const lg = $('#alg'); if (lg) lg.onclick = () => { window.AZI.toggle(); lg.textContent = window.AZI.label(); };
      const msg = t => { $('#gmsg').textContent = t; };
      $('#asw').onclick = () => authUI(up ? 'in' : 'up');
      const rp = $('#arp');
      if (rp) rp.onclick = async () => {
        const e = $('#ae').value.trim(); if (!e) return msg('Enter your email first.');
        try { await AZ.resetPassword(e); msg('If that email has an account, a reset link is on its way.'); } catch (x) { msg(errMsg(x)); }
      };
      $('#af').onsubmit = async ev => {
        ev.preventDefault(); const b = $('#asub'); b.disabled = true; msg('');
        try {
          const email = $('#ae').value.trim(), password = $('#ap').value;
          if (!email || !password) throw new Error('Enter your email and password.');
          if (up) await AZ.signUp({ email, password, handle: $('#ah').value, displayName: $('#an').value.trim(), birthYear: +$('#ay').value });
          else await AZ.signIn(email, password);
        } catch (x) { msg(errMsg(x)); b.disabled = false; }
      };
    }
    let notes = [], unwatch = null;
    function stopWatch() { if (unwatch) { try { unwatch(); } catch (e) {} unwatch = null; } notes = []; badge(); }
    function clearData() {
      stopWatch();
      V.splice(0, V.length);
      ['liked', 'saved', 'following', 'blocked'].forEach(k => S[k].splice(0, S[k].length));
      S.age = null; known.blocked = []; hid.clear(); FB.splice(0, FB.length);
      try { Object.keys(localStorage).filter(k => k.startsWith('az_')).forEach(k => localStorage.removeItem(k)); } catch (e) {}
      renderFeed();
    }
    async function enterApp() {
      $('#gate').hidden = true;
      try {
        const s = await AZ.loadState();
        S.following.splice(0, S.following.length, ...s.following);
        S.blocked.splice(0, S.blocked.length, ...s.blocked); known.blocked = s.blocked.slice();
        const f = await AZ.loadFeed();
        V.splice(0, V.length, ...f.clips); S.liked.splice(0, S.liked.length, ...f.liked);
      } catch (e) { toast('Couldn’t load videos. Check your connection.'); }
      FB.splice(0, FB.length);
      tab = 'foryou'; document.querySelectorAll('#top [data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'foryou'));
      show('feed'); renderFeed();
    }
    loading(); wipe();
    AZ.onAuth(async p => {
      if (!p) { me = null; clearData(); authUI('in'); return; }
      me = p; S.age = p.birthYear;
      try { if (p.lang && !localStorage.getItem('lang_az') && window.AZI) window.AZI.setLang(p.lang); } catch (e) {}
      await enterApp();
      startWatch();
      try { if (localStorage.getItem('push_az')) AZ.enablePush().catch(() => {}); } catch (e) {}
    });

    // ---- likes, follows ----
    const _act = window.act;
    window.act = function (a, v, c) {
      if (a === 'like' || a === 'follow') {
        if (a === 'follow' && v.h === 'you') return;
        const key = a === 'like' ? 'liked' : 'following', id = a === 'like' ? v.id : v.h, was = S[key].includes(id);
        _act(a, v, c);
        const now = S[key].includes(id); if (now === was) return;
        (a === 'like' ? AZ.setLike(v.id, now) : AZ.setFollow(v.h, now)).catch(() => {
          tog(S[key], id); persist(); if (c && c.querySelector) c.querySelector('.rail').innerHTML = rail(v);
          toast(a === 'like' ? 'Couldn’t save your like.' : 'Couldn’t update follow.');
        });
        return;
      }
      return _act(a, v, c);
    };

    // ---- comments ----
    window.openComments = function (v, c) {
      const w = document.createElement('div'), l = document.createElement('div');
      const note = document.createElement('p'); note.className = 'mut'; note.textContent = 'Loading…'; l.append(note);
      AZ.loadComments(v.id).then(rows => {
        l.innerHTML = ''; rows.forEach(([n, t]) => addLine(l, n, t, 'cm'));
        if (!rows.length) { note.textContent = 'No comments yet. Be the first.'; l.append(note); }
      }).catch(() => { note.textContent = 'Couldn’t load comments.'; });
      const f = document.createElement('div'); f.className = 'inp';
      const i = document.createElement('input'); i.type = 'text'; i.maxLength = 140; i.placeholder = 'Add a comment'; i.setAttribute('aria-label', 'Comment');
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Post';
      const send = () => {
        const t = i.value.replace(/[\u0000-\u001f]/g, ' ').trim(); if (!t) return;
        if (Date.now() - lastC < 2000) { toast('Wait a moment before commenting again.'); return; }
        lastC = Date.now(); i.value = '';
        AZ.addComment(v.id, t).then(() => {
          if (note.parentNode) note.remove();
          v.add = (v.add || 0) + 1; addLine(l, 'You', t, 'cm');
          if (c && c.querySelector) c.querySelector('.rail').innerHTML = rail(v);
        }).catch(() => toast('Couldn’t post your comment.'));
      };
      b.onclick = send; i.onkeydown = e => { if (e.key === 'Enter') send(); };
      f.append(i, b); w.append(l, f); sheet(`${fmt(cnt(v, 'm'))} comments`, w);
    };

    // ---- report & block ----
    window.openReport = function (v) {
      const target = v.id ? ['video', v.id] : v.uid ? ['user', v.uid] : ['live', String(v.h)];
      const send = r => AZ.report(target[0], target[1], r).then(() => { closeSheet(); toast('Report sent. We’ll review it.'); })
        .catch(() => { closeSheet(); toast('Couldn’t send the report. Try again.'); });
      sheet('Report or block', menu([...REASONS.map(r => [r, () => send(r)]),
        [`Block @${v.h}`, () => { if (v.h === 'you') return; if (!S.blocked.includes(v.h)) S.blocked.push(v.h); persist(); closeSheet(); renderFeed(); toast(`Blocked @${v.h}`); }]]));
    };
    // Any block/unblock done by the UI shows up in S.blocked; push the difference to the server.
    const _rf = window.renderFeed;
    window.renderFeed = function () {
      const cur = S.blocked.slice();
      cur.filter(h => !known.blocked.includes(h)).forEach(h => AZ.setBlock(h, true).catch(() => {}));
      known.blocked.filter(h => !cur.includes(h)).forEach(h => AZ.setBlock(h, false).catch(() => {}));
      known.blocked = cur;
      return _rf.apply(this, arguments);
    };

    // ---- upload ----
    const ql = []; let busy = false;
    window.startUpload = function (job) { ql.push(job); if (!busy) runNext(); };
    async function runNext() {
      const job = ql.shift(); if (!job) { busy = false; return; }
      busy = true;
      const state = { j: job, p: 0, st: 'up', t: setTimeout(() => {}, 0) };
      up = state; utShow();
      try {
        const blob = await (await fetch(job.url)).blob();
        const h = AZ.uploadVideo(blob, job.c === 'New video' ? '' : job.c, job.ed, (p, s) => {
          if (up !== state) return false; state.p = p; state.st = s; utShow();
        });
        const clip = await h.done;
        if (up === state) {
          V.unshift(clip); up = null; utShow(); tab = 'foryou';
          document.querySelectorAll('#top [data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'foryou'));
          renderFeed(); toast('Your video is live.');
        }
      } catch (e) {
        if (up === state) {
          up = null; utShow();
          toast(e && e.message === 'rejected' ? 'Your video didn’t meet our community rules.' : e && e.message === 'timeout' ? 'Still processing. It will appear when it’s ready.' : 'Upload failed. Try again.');
        }
      }
      runNext();
    }

    // ---- delete video / delete account ----
    const _cd = window.confirmDlg;
    window.confirmDlg = function (title, body, ok, fn) {
      if (title === 'Delete account') {
        return _cd(title, body, ok, async () => {
          try { await AZ.deleteAccount(); toast('Account deleted.'); } catch (e) { toast('Couldn’t delete your account. Try again.'); }
        });
      }
      if (title === 'Delete video') {
        return _cd(title, body, ok, () => {
          const before = V.map(x => x.id); fn(); const after = new Set(V.map(x => x.id));
          before.filter(i => !after.has(i)).forEach(i => AZ.deleteVideo(i).catch(() => toast('Couldn’t delete the video from the server.')));
        });
      }
      return _cd(title, body, ok, fn);
    };

    // ---- search (users by handle, videos by #hashtag) ----
    function openSearch() {
      const w = document.createElement('div'), i = document.createElement('input'), l = document.createElement('div');
      i.type = 'text'; i.maxLength = 40; i.placeholder = 'Search @creators or #hashtags'; i.setAttribute('aria-label', 'Search'); i.style.cssText = 'width:100%;margin-bottom:6px';
      const say = t => { l.innerHTML = ''; const p = document.createElement('p'); p.className = 'mut'; p.style.padding = '12px 0'; p.textContent = t; l.append(p); };
      const dummy = { querySelector: () => ({}) };
      const draw = r => {
        l.innerHTML = '';
        if (!r.users.length && !r.clips.length) return say('No results. Try another handle or #hashtag.');
        r.liked && r.liked.forEach(id => { if (!S.liked.includes(id)) S.liked.push(id); });
        r.users.forEach(u => {
          const b = document.createElement('button'); b.className = 'row';
          const d = document.createElement('span'); d.className = 'dot'; d.textContent = (u.name || u.handle)[0];
          const t = document.createElement('span'), n = document.createElement('b'); n.textContent = u.name || u.handle;
          t.append(n, document.createElement('br'), document.createTextNode('@' + u.handle)); b.append(d, t);
          b.onclick = () => { closeSheet(); if (me && u.uid === me.uid) return show('me'); openProfile({ id: undefined, uid: u.uid, u: u.name || u.handle, h: u.handle, l: 0, m: 0, c: '' }, dummy); };
          l.append(b);
        });
        r.clips.forEach(v => {
          const b = document.createElement('button'); b.className = 'row';
          const d = document.createElement('span'); d.className = 'dot'; d.textContent = v.u[0];
          const t = document.createElement('span'), n = document.createElement('b'); n.textContent = v.u;
          t.append(n, document.createElement('br'), document.createTextNode(v.c)); b.append(d, t);
          b.onclick = () => {
            closeSheet(); if (!V.find(x => x.id === v.id)) V.unshift(v);
            tab = 'foryou'; document.querySelectorAll('#top [data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'foryou'));
            show('feed'); renderFeed(); const c = document.querySelector('.clip[data-id="' + v.id + '"]'); if (c) c.scrollIntoView({ block: 'start' });
          };
          l.append(b);
        });
      };
      let tm = null, seq = 0;
      i.oninput = () => {
        clearTimeout(tm); const q = i.value.trim(); if (!q) return say('Type a creator handle or a #hashtag.');
        const n = ++seq; tm = setTimeout(() => AZ.search(q).then(r => { if (n === seq) draw(r); }).catch(() => { if (n === seq) say('Search isn’t available right now.'); }), 300);
      };
      w.append(i, l); sheet('Search', w); say('Type a creator handle or a #hashtag.'); i.focus();
    }
    $('#sq').onclick = openSearch;

    // ---- profile, menu, honest placeholders ----
    const _rm = window.renderMe;
    window.renderMe = function () {
      _rm();
      if (!me) return;
      const nm = me.displayName || me.handle, h = $('#me .prof h2'), m = $('#me .prof p.mut'), d = $('#me .prof .dot');
      if (h) h.textContent = nm; if (m) m.textContent = '@' + me.handle; if (d) d.textContent = nm[0];
    };
    const _omm = window.openMeMenu;
    window.openMeMenu = function () {
      _omm(); const w = $('#sheet').lastElementChild;
      if (w) { const b = document.createElement('button'); b.className = 'row'; b.textContent = 'Log out'; b.onclick = async () => { closeSheet(); try { await AZ.signOut(); } catch (e) { toast('Couldn’t log out.'); } }; w.append(b); }
    };
    const _rl = window.renderLive;
    window.renderLive = function () { $('#live').innerHTML = '<div class="empty"><div><h2>Live is coming soon</h2><p>Live rooms with real-time chat will open here.</p></div></div>'; };
    // ---- notifications inbox ----
    const unreadCount = () => notes.filter(n => !n.read).length;
    function badge() {
      const b = document.querySelector('#nav [data-v="inbox"]'); if (!b) return;
      let el = b.querySelector('.nb'); const n = notes.filter(x => !x.read).length;
      if (!n) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement('i'); el.className = 'nb'; b.append(el); }
      el.textContent = n > 9 ? '9+' : String(n);
    }
    function startWatch() {
      stopWatch();
      unwatch = AZ.watchNotifications(list => { notes = list; badge(); if (view === 'inbox') window.renderInbox(); });
    }
    const ago = ms => { const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 1 ? 'now' : m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; };
    function noteText(n) {
      return n.type === 'like' ? `@${n.actorHandle} liked your video.` : n.type === 'follow' ? `@${n.actorHandle} started following you.` : `@${n.actorHandle} commented: ${n.text || ''}`;
    }
    async function openNote(n) {
      if (n.type === 'follow') return openProfile({ id: undefined, uid: n.actorId, u: n.actorHandle, h: n.actorHandle, l: 0, m: 0, c: '' }, { querySelector: () => ({}) });
      let v = V.find(x => x.id === n.videoId);
      if (!v) { try { v = await AZ.getClip(n.videoId); } catch (e) {} }
      if (!v) return toast('That video is no longer available.');
      if (!V.find(x => x.id === v.id)) V.unshift(v);
      tab = 'foryou'; document.querySelectorAll('#top [data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'foryou'));
      show('feed'); renderFeed(); const c = document.querySelector('.clip[data-id="' + v.id + '"]'); if (c) c.scrollIntoView({ block: 'start' });
    }
    window.renderInbox = function () {
      const el = $('#inbox'); el.innerHTML = '';
      const h = document.createElement('h2'); h.style.cssText = 'font-size:24px;margin-bottom:8px'; h.textContent = 'Inbox'; el.append(h);
      let native = false; try { native = AZ.pushSupported() && !localStorage.getItem('push_az'); } catch (e) {}
      if (native) {
        const b = document.createElement('button'); b.className = 'btn'; b.style.margin = '8px 0 12px'; b.textContent = 'Turn on notifications';
        b.onclick = async () => {
          try { const r = await AZ.enablePush(); if (r === 'granted') { localStorage.setItem('push_az', '1'); toast('Notifications are on.'); } else toast('Notifications stay off.'); }
          catch (e) { toast('Notifications couldn’t be turned on.'); }
          window.renderInbox();
        };
        el.append(b);
      }
      if (!notes.length) { const p = document.createElement('p'); p.className = 'mut'; p.style.cssText = 'padding:24px 0;text-align:center'; p.textContent = 'No notifications yet.'; el.append(p); return; }
      notes.forEach(n => {
        const r = document.createElement('button'); r.className = 'row nt' + (n.read ? '' : ' un'); r.style.display = 'flex';
        const d = document.createElement('span'); d.className = 'dot'; d.textContent = (n.actorHandle || '?')[0].toUpperCase();
        const t = document.createElement('span'), m = document.createElement('span'), tm = document.createElement('small');
        m.textContent = noteText(n); tm.className = 'mut'; tm.textContent = ago(n.at);
        t.append(m, document.createElement('br'), tm); r.append(d, t); r.onclick = () => openNote(n); el.append(r);
      });
      const ids = notes.filter(n => !n.read).map(n => n.id);
      if (ids.length) AZ.markRead(ids).catch(() => {});
    };
    window.addEventListener('az-push-open', () => show('inbox'));
  }
})();
