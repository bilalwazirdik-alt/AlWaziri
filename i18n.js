/* AlWaziri English/Arabic UI layer.
   Translates the app's own interface strings (exact text and a few patterns) as they appear in the DOM,
   switches the page to right-to-left, and remembers the choice. User content (captions, names, comments) is never translated.
   Arabic wording should be reviewed by a native speaker before release. */
(function () {
  const AR = {
    // navigation & tabs
    'Home':'الرئيسية','Live':'مباشر','Inbox':'الوارد','Me':'حسابي','Friends':'الأصدقاء','Following':'المتابَعون','For you':'لك',
    'Create':'إنشاء','Video feed':'شريط الفيديو','Search':'بحث','Search creators and videos':'ابحث عن صانعي المحتوى والفيديوهات',
    // feed actions
    'Like':'إعجاب','Comments':'التعليقات','Comment':'تعليق','Save':'حفظ','Share':'مشاركة','Follow':'متابعة','More options':'المزيد من الخيارات',
    'Turn sound on':'تشغيل الصوت','Turn sound off':'إيقاف الصوت','Sound on':'تم تشغيل الصوت','Sound off':'تم إيقاف الصوت',
    'Close':'إغلاق','Cancel':'إلغاء','Delete':'حذف','Continue':'متابعة','Post':'نشر','Upload':'رفع','Retake':'إعادة التصوير','Start':'البداية','End':'النهاية',
    'You':'أنت','LIVE':'مباشر','Enter':'دخول',
    // empty states
    'No friends’ videos yet':'لا توجد فيديوهات للأصدقاء بعد','No one here yet':'لا أحد هنا بعد','You’ve seen everything':'شاهدت كل شيء',
    'Friends are people you follow who follow you back. Follow a few creators on For you.':'الأصدقاء هم من تتابعهم ويتابعونك. تابع بعض صانعي المحتوى في «لك».',
    'Follow creators on For you and their videos appear here.':'تابع صانعي المحتوى في «لك» وستظهر فيديوهاتهم هنا.',
    'Check back soon for new videos.':'عد قريباً لمشاهدة فيديوهات جديدة.',
    // comments / menus / dialogs
    'Add a comment':'أضف تعليقاً','Report or block':'الإبلاغ أو الحظر','Report':'إبلاغ','Report this video':'الإبلاغ عن هذا الفيديو',
    'Spam or scams':'رسائل مزعجة أو احتيال','Harassment or hate':'تحرش أو كراهية','Nudity or sexual content':'عري أو محتوى جنسي',
    'Violence or dangerous acts':'عنف أو أفعال خطرة','Under-13 user':'مستخدم أقل من 13 سنة',
    'Copy link':'نسخ الرابط','Share with another app':'المشاركة عبر تطبيق آخر','Share profile':'مشاركة الملف الشخصي',
    'Save video':'حفظ الفيديو','Remove from saved':'إزالة من المحفوظات','Delete video':'حذف الفيديو','Download video':'تنزيل الفيديو','Not interested':'غير مهتم',
    'Profile':'الملف الشخصي','Delete account':'حذف الحساب','Log out':'تسجيل الخروج',
    'This permanently removes your profile, likes, saves, and follows. This can’t be undone.':'سيؤدي هذا إلى حذف ملفك الشخصي وإعجاباتك ومحفوظاتك ومتابعاتك نهائياً. لا يمكن التراجع عن ذلك.',
    'This removes the video from AlWaziri. This can’t be undone.':'سيؤدي هذا إلى إزالة الفيديو من الوزيري. لا يمكن التراجع عن ذلك.',
    'Privacy policy':'سياسة الخصوصية','Terms of use':'شروط الاستخدام',
    // account status
    'Account status':'حالة الحساب','Good standing':'حسابك بحالة جيدة','Community strikes':'مخالفات المجتمع','0 of 3':'0 من 3','Standing':'الحالة','Allowed':'مسموح',
    'Live streaming':'البث المباشر','Posting':'النشر','Member since':'عضو منذ','Reports you’ve sent':'البلاغات التي أرسلتها','Age check':'التحقق من العمر',
    '13 or older':'13 عاماً أو أكثر','Videos posted':'الفيديوهات المنشورة','Appeal a decision':'استئناف قرار',
    'If our review team removes a video or limits your account, you’ll see it here with the reason.':'إذا أزال فريق المراجعة فيديو أو قيّد حسابك، فستراه هنا مع السبب.',
    // profile grid
    'My videos':'فيديوهاتي','Liked':'المُعجَب بها','Saved':'المحفوظة','Followers':'المتابِعون','Likes':'الإعجابات','Videos':'الفيديوهات',
    'Post a video and it shows up here.':'انشر فيديو وسيظهر هنا.','Videos you like show up here.':'الفيديوهات التي تعجبك تظهر هنا.','Videos you save show up here.':'الفيديوهات التي تحفظها تظهر هنا.',
    // camera & editor
    'Record':'تسجيل','Go live':'ابدأ البث','Write a caption':'اكتب وصفاً','Add text on video':'أضف نصاً على الفيديو','Text on video':'نص على الفيديو',
    'Templates':'القوالب','Filters':'الفلاتر','Adjust':'ضبط','Text':'نص','Stickers':'ملصقات','Frames':'إطارات','Trim':'قص','Speed':'السرعة',
    'Clean':'عادي','Cinematic':'سينمائي','Retro':'كلاسيكي','Souk night':'ليل السوق','Souk nights':'ليالي السوق','None':'بدون','Cinema bars':'شريط سينمائي','Vignette':'تظليل الحواف','Star border':'إطار نجوم',
    'White':'أبيض','Gold':'ذهبي','Teal':'فيروزي','Rose':'وردي','Small':'صغير','Medium':'متوسط','Large':'كبير',
    'Brightness':'السطوع','Contrast':'التباين','Saturation':'التشبع',
    'Processing video':'جارٍ معالجة الفيديو','Checking community rules':'جارٍ التحقق من قواعد المجتمع','Waiting for connection. Your upload will resume.':'بانتظار الاتصال. سيُستأنف الرفع.',
    // live & inbox
    'Chat':'الدردشة','Leave':'مغادرة','Say something':'قل شيئاً','Send':'إرسال','Send a heart':'إرسال قلب','Send a lantern':'إرسال فانوس',
    'Warm':'دافئ','Cool':'بارد','Mono':'أحادي اللون','Sepia':'سيبيا','Fade':'باهت','Noir':'نوار','Sunset':'غروب','Neon':'نيون','Vivid':'زاهٍ','Pop':'ملوّن','Slow-mo':'بطيء',
    'Live now':'مباشر الآن','All live rooms':'كل غرف البث','Friends live':'الأصدقاء في بث مباشر','Follow creators to see when they go live.':'تابع صانعي المحتوى لتعرف متى يبدؤون البث.',
    'No one you follow is live right now.':'لا أحد ممن تتابعهم في بث مباشر الآن.','Live is coming soon':'البث المباشر قريباً',
    'Live rooms with real-time chat will open here.':'ستُفتح هنا غرف البث المباشر مع الدردشة الفورية.',
    'Turn on notifications':'تفعيل الإشعارات','No notifications yet.':'لا توجد إشعارات بعد.','now':'الآن',
    // age gate & auth
    'AlWaziri is for people 13 and older.':'الوزيري لمن تبلغ أعمارهم 13 عاماً فأكثر.','Enter your birth year to continue.':'أدخل سنة ميلادك للمتابعة.','Birth year':'سنة الميلاد',
    'Enter a valid birth year.':'أدخل سنة ميلاد صحيحة.','الوزيري · short videos, live rooms':'الوزيري · فيديوهات قصيرة وبث مباشر','الوزيري · short videos':'الوزيري · فيديوهات قصيرة',
    'Email':'البريد الإلكتروني','Password':'كلمة المرور','Handle':'اسم المستخدم','Handle (letters, numbers, _ .)':'اسم المستخدم (حروف وأرقام و _ .)','Display name':'الاسم المعروض',
    'Log in':'تسجيل الدخول','Create account':'إنشاء حساب','Create a new account':'إنشاء حساب جديد','I already have an account':'لدي حساب بالفعل','Forgot password?':'نسيت كلمة المرور؟','Loading…':'جارٍ التحميل…',
    'You must be 13 or older. By continuing you agree to the Terms of use and Privacy policy.':'يجب أن يكون عمرك 13 عاماً أو أكثر. بالمتابعة فإنك توافق على شروط الاستخدام وسياسة الخصوصية.',
    'Email or password is incorrect.':'البريد الإلكتروني أو كلمة المرور غير صحيحة.','That email already has an account.':'هذا البريد لديه حساب بالفعل.',
    'Use a password with at least 6 characters.':'استخدم كلمة مرور من 6 أحرف على الأقل.','Enter a valid email address.':'أدخل بريداً إلكترونياً صحيحاً.',
    'No connection. Check your internet and try again.':'لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى.','Too many attempts. Wait a bit and try again.':'محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.',
    'Something went wrong. Try again.':'حدث خطأ ما. حاول مرة أخرى.','That handle is taken. Try another.':'اسم المستخدم محجوز. جرّب اسماً آخر.',
    'Handle: 3–24 letters, numbers, dots or underscores.':'اسم المستخدم: من 3 إلى 24 حرفاً أو رقماً أو نقطة أو شرطة سفلية.',
    'Enter your email and password.':'أدخل بريدك الإلكتروني وكلمة المرور.','Enter your email first.':'أدخل بريدك الإلكتروني أولاً.',
    'If that email has an account, a reset link is on its way.':'إذا كان لهذا البريد حساب، فسيصلك رابط إعادة التعيين.',
    // search
    'Search @creators or #hashtags':'ابحث عن @صانعي المحتوى أو #الوسوم','Type a creator handle or a #hashtag.':'اكتب اسم مستخدم أو #وسماً.',
    'No results. Try another name or word.':'لا توجد نتائج. جرّب اسماً أو كلمة أخرى.','No results. Try another handle or #hashtag.':'لا توجد نتائج. جرّب اسم مستخدم آخر أو وسماً آخر.',
    'Search isn’t available right now.':'البحث غير متاح حالياً.',
    // toasts
    'Account deleted.':'تم حذف الحساب.','Allow camera access first.':'اسمح بالوصول إلى الكاميرا أولاً.',
    'Camera or microphone is blocked. Allow access in your browser or app settings, then try again.':'الكاميرا أو الميكروفون محظوران. اسمح بالوصول من إعدادات المتصفح أو التطبيق ثم حاول مرة أخرى.',
    'Choose a video file.':'اختر ملف فيديو.','Copy isn’t available here.':'النسخ غير متاح هنا.',
    'Demo clips have no video file. You can download videos you post.':'المقاطع التجريبية بلا ملف فيديو. يمكنك تنزيل الفيديوهات التي تنشرها.',
    'Download started.':'بدأ التنزيل.','Downloads aren’t available here.':'التنزيل غير متاح هنا.','Got it. You’ll see fewer videos like this.':'حسناً، سترى فيديوهات أقل من هذا النوع.',
    'Link copied.':'تم نسخ الرابط.','Live ended.':'انتهى البث.','Live preview started. Viewers need a streaming server to join.':'بدأت المعاينة المباشرة. يحتاج المشاهدون إلى خادم بث للانضمام.',
    'Notifications are on.':'الإشعارات مفعّلة.','Notifications aren’t available here.':'الإشعارات غير متاحة هنا.','Notifications stay off.':'الإشعارات متوقفة.',
    'Profile link copied.':'تم نسخ رابط الملف الشخصي.','Recording isn’t supported on this device.':'التسجيل غير مدعوم على هذا الجهاز.','Removed from saved.':'أُزيل من المحفوظات.',
    'Report sent. We’ll review it.':'تم إرسال البلاغ. سنراجعه.','Saved to your profile.':'تم الحفظ في ملفك الشخصي.','Sharing was cancelled or isn’t supported.':'أُلغيت المشاركة أو أنها غير مدعومة.',
    'That file is over 200 MB. Choose a smaller video.':'حجم الملف يتجاوز 200 ميغابايت. اختر فيديو أصغر.','That video can’t be read. Try another file.':'لا يمكن قراءة هذا الفيديو. جرّب ملفاً آخر.',
    'The download didn’t finish. Try again.':'لم يكتمل التنزيل. حاول مرة أخرى.','This video format can’t be downloaded.':'لا يمكن تنزيل صيغة الفيديو هذه.',
    'Unblocked everyone.':'أُلغي حظر الجميع.','Upload canceled.':'أُلغي الرفع.','Video deleted.':'تم حذف الفيديو.','Videos can be up to 60 seconds.':'مدة الفيديو حتى 60 ثانية.',
    'Wait a moment before commenting again.':'انتظر قليلاً قبل التعليق مرة أخرى.','You have no decisions to appeal.':'ليست لديك قرارات للاستئناف.','You haven’t blocked anyone.':'لم تحظر أحداً.',
    'Your video is live.':'فيديوك الآن منشور.','Couldn’t save your like.':'تعذّر حفظ الإعجاب.','Couldn’t update follow.':'تعذّر تحديث المتابعة.','Couldn’t post your comment.':'تعذّر نشر تعليقك.',
    'No comments yet. Be the first.':'لا توجد تعليقات بعد. كن أول من يعلّق.','Couldn’t load comments.':'تعذّر تحميل التعليقات.','Couldn’t send the report. Try again.':'تعذّر إرسال البلاغ. حاول مرة أخرى.',
    'Your video didn’t meet our community rules.':'لم يستوفِ فيديوك قواعد المجتمع.','Still processing. It will appear when it’s ready.':'ما زال قيد المعالجة. سيظهر عندما يكون جاهزاً.',
    'Upload failed. Try again.':'فشل الرفع. حاول مرة أخرى.','Couldn’t delete the video from the server.':'تعذّر حذف الفيديو من الخادم.','Couldn’t delete your account. Try again.':'تعذّر حذف حسابك. حاول مرة أخرى.',
    'Couldn’t load videos. Check your connection.':'تعذّر تحميل الفيديوهات. تحقق من اتصالك.','Couldn’t log out.':'تعذّر تسجيل الخروج.','Notifications couldn’t be turned on.':'تعذّر تفعيل الإشعارات.'
  };
  const P = (re, f) => [re, f];
  const PAT = [
    P(/^Blocked @(.+)$/, 'تم حظر @$1'), P(/^Block @(.+)$/, 'حظر @$1'), P(/^Following @(.+)$/, 'تتابع الآن @$1'),
    P(/^Friends with @(.+)$/, 'أصبحت صديقاً لـ @$1'), P(/^Unfollowed @(.+)$/, 'ألغيت متابعة @$1'), P(/^Follow (.+)$/, 'متابعة $1'),
    P(/^([\d.,]+[KM]?) comments$/, '$1 تعليق'), P(/^([\d.,]+[KM]?) likes$/, '$1 إعجاب'), P(/^([\d.,]+[KM]?) watching$/, '$1 يشاهد'),
    P(/^Blocked accounts \((\d+)\)$/, 'الحسابات المحظورة ($1)'), P(/^Blocked accounts$/, 'الحسابات المحظورة'),
    P(/^Uploading (\d+%)$/, 'جارٍ الرفع $1'),
    P(/^Link your hosted (privacy policy|terms) URL here before release\.$/, 'اربط الرابط المستضاف هنا قبل الإصدار.'),
    P(/^(@?.+?) liked your video\.$/, 'أعجب $1 بالفيديو الخاص بك.'), P(/^(@?.+?) started following you\.$/, 'بدأ $1 بمتابعتك.'),
    P(/^(@?[^\s:]+) commented: ([\s\S]*)$/, 'علّق $1: $2'), P(/^(.+) is live now\.$/, '$1 في بث مباشر الآن.'),
    P(/^Brightness (\d+)$/, 'السطوع $1'), P(/^Contrast (\d+)$/, 'التباين $1'), P(/^Saturation (\d+)$/, 'التشبع $1'),
    P(/^Start ([\d.]+)s$/, 'البداية $1 ث'), P(/^End ([\d.]+)s$/, 'النهاية $1 ث'),
    P(/^(\d+)m ago$/, 'منذ $1 د'), P(/^(\d+)h ago$/, 'منذ $1 س'), P(/^(\d+)d ago$/, 'منذ $1 ي')
  ];
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  const KEY = 'lang_az';
  let lang = null;
  try { lang = localStorage.getItem(KEY); } catch (e) {}
  if (lang !== 'ar' && lang !== 'en') lang = /^ar/i.test(navigator.language || '') ? 'ar' : 'en';

  function lookup(core, el) {
    // "Following" means different things on the feed tab and on the follow button.
    if (core === 'Following' && el && el.closest && el.closest('button.btn')) return 'متابَع';
    if (Object.prototype.hasOwnProperty.call(AR, core)) return AR[core];
    for (const [re, to] of PAT) if (re.test(core)) return core.replace(re, to);
    return null;
  }
  function tr(s, el) {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); if (!m[2]) return null;
    const r = lookup(m[2], el); return r == null ? null : m[1] + r + m[3];
  }
  const TXT = new WeakMap(), ATT = new WeakMap(), seen = new Set();
  window.__i18nMissing = seen; // for tests

  function doText(n) {
    const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
    const rec = TXT.get(n);
    if (lang === 'ar') {
      if (rec && n.nodeValue === rec.ar) return;
      const r = tr(n.nodeValue, p);
      if (r != null) { TXT.set(n, { en: n.nodeValue, ar: r }); n.nodeValue = r; }
      else if (/[A-Za-z]{2}/.test(n.nodeValue)) seen.add(n.nodeValue.trim());
    } else if (rec && n.nodeValue === rec.ar) { n.nodeValue = rec.en; TXT.delete(n); }
  }
  function doAttrs(el) {
    if (el.nodeName === 'INPUT' && el.type === 'text' && !el.hasAttribute('dir')) el.setAttribute('dir', 'auto');
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute(a), map = ATT.get(el) || {}, rec = map[a];
      if (lang === 'ar') {
        if (rec && v === rec.ar) continue;
        const r = tr(v, el);
        if (r != null) { map[a] = { en: v, ar: r }; ATT.set(el, map); el.setAttribute(a, r); }
        else if (/[A-Za-z]{2}/.test(v)) seen.add(v.trim());
      } else if (rec && v === rec.ar) { el.setAttribute(a, rec.en); delete map[a]; }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  const obs = new MutationObserver(recs => {
    obs.disconnect();
    for (const r of recs) {
      if (r.type === 'childList') r.addedNodes.forEach(walk);
      else if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doAttrs(r.target);
    }
    watch();
  });
  const watch = () => obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  const css = document.createElement('style');
  css.textContent = `
  [dir=rtl] .card,[dir=rtl] .row,[dir=rtl] .stt{text-align:right}
  [dir=rtl] .cm b{margin-right:0;margin-left:6px}
  [dir=rtl] .fb{margin-left:0;margin-right:4px}
  [dir=rtl] .ok{margin-right:0;margin-left:7px}
  [dir=rtl] .top [data-t=live]::after{margin-left:0;margin-right:5px}
  [dir=rtl] .tr span{text-align:right}
  .meta p,.cm,.row span,.ovt,.chat div{unicode-bidi:plaintext}
  #gate .lg{color:var(--mut);margin-top:14px;display:block;margin-inline:auto}`;
  document.head.append(css);

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    obs.disconnect(); walk(document.body); watch();
  }
  function setLang(l) {
    lang = l === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
    if (window.AZ && window.AZ.ready && window.AZ.me && window.AZ.me()) window.AZ.setLang(lang).catch(() => {});
    document.dispatchEvent(new CustomEvent('az-lang', { detail: lang }));
  }
  const toggle = () => setLang(lang === 'ar' ? 'en' : 'ar');
  window.AZI = { setLang, toggle, get lang() { return lang; }, label: () => (lang === 'ar' ? 'English' : 'العربية') };

  // language row in the "More options" menu
  const _omm = window.openMeMenu;
  if (typeof _omm === 'function') {
    window.openMeMenu = function () {
      _omm.apply(this, arguments);
      const w = document.getElementById('sheet') && document.getElementById('sheet').lastElementChild;
      if (w) { const b = document.createElement('button'); b.className = 'row'; b.textContent = window.AZI.label(); b.onclick = () => { closeSheet(); toggle(); }; w.append(b); }
    };
  }
  // language link on the age gate (demo mode)
  const gate = document.getElementById('gate');
  if (gate && gate.firstElementChild) {
    const b = document.createElement('button'); b.className = 'lg'; b.id = 'lgb'; b.textContent = window.AZI.label(); b.onclick = () => { toggle(); b.textContent = window.AZI.label(); };
    gate.firstElementChild.append(b);
  }
  apply();
})();
