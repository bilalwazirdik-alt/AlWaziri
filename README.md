# AlWaziri (الوزيري) — Stage 1: backend + native shell

## Status (honest) — after Stage 7 (preparation)
| Item | State |
|---|---|
| App features (auth, feed, upload, likes, comments, follows, search, notifications, live, Arabic/RTL) | Written; **93 browser checks pass against a MOCK backend**. Never run against real Firebase, LiveKit or a phone |
| Account deletion | Server now also removes likes, chat messages and follows. Written, NOT run |
| Moderation | Video scan + review queue + moderator function + **moderator web page (`site/moderator.html`, UI tested with a stub, 10 checks)** written, NOT run against real Firebase |
| Security rules | Written; 25 emulator tests written, **NOT run** |
| Privacy policy, Terms, delete-account page (`site/`) | **Template drafts** with [BRACKETS] to fill in and legal review needed |
| Store disclosures (`docs/STORE_DISCLOSURES.md`) | Draft answers for Google Play Data safety and Apple privacy labels; you must verify and submit |
| Native setup/patch scripts | `scripts/patch-native.py` tested on a fake Capacitor scaffold (idempotent); `setup-native.sh` / `build-android.sh` syntax-checked only, **never run** |
| `www/backend.js` bundle | NOT built (npm registry unreachable in my sandbox) |
| **Android .aab** | **NOT built. No file exists** |
| **iOS archive** | **NOT built. No file exists** (needs a Mac) |

## Build it yourself — exact steps
1. Create Firebase and LiveKit projects (see sections below). Paste the Firebase web config into `src/firebase-config.js` and set the `legal` URLs.
2. Fill the [BRACKETS] in `site/*.html`, then `firebase deploy --only hosting`.
3. Deploy the backend: `firebase functions:secrets:set LIVEKIT_API_KEY`, `... LIVEKIT_API_SECRET`, then `firebase deploy --only functions,firestore,storage`. Enable the Video Intelligence API. Set the LiveKit webhook.
4. Run `npm run test:rules` and fix any failure.
5. `scripts/setup-native.sh` (installs, builds `www/backend.js`, adds Android, and iOS on a Mac, applies permissions). Then add `google-services.json` to `android/app/` and `GoogleService-Info.plist` to `ios/App/App/`.
6. **Android:** `scripts/build-android.sh` creates a keystore (back it up), builds `android/app/build/outputs/bundle/release/app-release.aab`, and verifies the signature. Upload it in Google Play Console (Play App Signing on). Raise `versionCode` for each upload.
7. **iOS (Mac):** `npx cap open ios`. In Xcode: select the App target > Signing & Capabilities > pick your Team; confirm the Bundle Identifier; add **Push Notifications** and **Background Modes > Remote notifications**. Upload your APNs key (.p8) in Firebase > Cloud Messaging. Choose a real device or "Any iOS Device", then Product > Archive > Distribute App > App Store Connect > Upload. In App Store Connect add the build to a version, fill in the privacy labels and review notes, and submit.
8. Test on real devices (list in `docs/STORE_DISCLOSURES.md`) before submitting.

You will need: a Google Play developer account ($25 once), an Apple Developer Program membership ($99/year), a Mac with Xcode, JDK 17 and the Android SDK, Firebase Blaze plan, a LiveKit project, and a lawyer-reviewed privacy policy and terms.

## Live streaming setup (LiveKit)
1. Create a project at cloud.livekit.io (paid beyond the free tier). Note the WebSocket URL, API key and API secret.
2. Store the secrets on the server only (never in `www/` or `src/`):
   ```
   firebase functions:secrets:set LIVEKIT_API_KEY
   firebase functions:secrets:set LIVEKIT_API_SECRET
   ```
   When deploying, Firebase asks for the `LIVEKIT_URL` parameter (for example `wss://yourproject.livekit.cloud`).
3. `firebase deploy --only functions,firestore`. Copy the URL of the `livekitWebhook` function.
4. In the LiveKit dashboard: Settings > Webhooks > add that URL. It keeps viewer counts correct and ends a live if the host's app crashes.
5. Android needs `CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS` in the manifest; iOS needs `NSCameraUsageDescription` and `NSMicrophoneUsageDescription`.

How it works: the app asks the `liveStart` / `liveJoin` functions for a short-lived token; only the host token can publish. Chat and hearts are Firestore documents. Clients cannot create, change or delete a live directly (rules).

Live moderation tools: viewers can report the stream or a chat user and block the host; the host can delete messages and remove-and-block a viewer; 3 reports end the stream automatically; moderators can end it with the `moderate` function.

## Video moderation workflow
1. Uploads start `pending` and are hidden.
2. A function scans them with Google Cloud Video Intelligence (enable the API; billing required). Likely explicit content is removed and logged; "possible" or a failed scan goes to `under_review` (fail closed); the rest go live.
3. Reports queue items in `moderationQueue`; 3 reports hide a video.
4. Give a moderator access: `GOOGLE_APPLICATION_CREDENTIALS=key.json node scripts/set-moderator.js <uid>`. Moderators sign in at `https://<your-site>/moderator.html` (after `firebase deploy --only hosting`), review the queue with video previews, and Approve / Remove / Suspend. The page is not linked from the app and only works for accounts with the moderator claim.
5. Development only: `MODERATION_BYPASS=true` skips the scan. Never set it in production.

Chat and hearts are rate-limited by a function (5 messages or 20 hearts per 10 s per viewer; extras are deleted).

Gaps: live video is not scanned automatically (only reports and host tools), the scan covers explicit imagery only (not violence, hate speech or audio), and you must staff the review queue; both stores expect timely action on reports.

### Rules tests
`npm install && npm run test:rules` (needs Java and the Firebase emulators). I could not run these here.

### Bugs fixed in your original app
- The report/block sheet opened behind the live room overlay, so it could not be used. Fixed (`.scrim` z-index).
- Arabic handles showed as `layla@`; handles are now isolated so they read `@layla`.
- The sign-up form could be cut off on small phones; the gate now scrolls.

### Push setup (native only)
1. Firebase console: add an Android app (`com.alwaziri.app`) and an iOS app; download `google-services.json` into `android/app/` and `GoogleService-Info.plist` into `ios/App/App/`.
2. iOS: create an APNs Auth Key (.p8) in your Apple Developer account and upload it in Firebase > Project settings > Cloud Messaging. Enable the Push Notifications and Background Modes (Remote notifications) capabilities in Xcode.
3. Android 13+: the `POST_NOTIFICATIONS` permission is requested by the app when the user taps "Turn on notifications".

### Setup (Stage 2/3)
1. Paste your Firebase web config into `src/firebase-config.js`.
2. `npm install && npm run build` (creates `www/backend.js`).
3. `firebase deploy --only firestore,storage,functions` (new rules, `handles`, notifications and `videoDeleted`).
4. Enable Email/Password in Firebase Authentication.
5. Preview: `npx serve www`.

### Tests
`cd tests && ./run.sh` runs 52 browser checks (needs `pip install playwright && playwright install chromium`). They use `tests/mock-backend.js`, so they verify the UI wiring, not Firebase itself.

### Known limitations
- Live: hearts and chat are not rate-limited server-side; the broadcast stops if the app goes to the background; WebRTC inside the Android/iOS web view must be tested on real devices; live uses paid LiveKit minutes. Enable Firebase App Check before launch.
- Demo mode (no Firebase config) still shows the original simulated live rooms; real accounts never do.
- Email/password only. Google/Apple sign-in need a native plugin.
- Birth year is self-declared.
- Friends = mutual follows, maintained by a Cloud Function (written, not run). Saved videos are stored on the device only.
- Hashtags are searchable but not tappable inside captions. Handle search is prefix-only.
- Video download URLs carry an access token.
- The feed is the 30 newest videos, with no pagination or ranking.
- Fonts load from Google Fonts; bundle them locally for offline use before release.
- Digits stay Western (0-9) in Arabic mode.

## 1. Firebase setup
1. Create a project at console.firebase.google.com.
2. Enable: Authentication (Email/Password, Google, Apple), Firestore, Storage, Cloud Messaging.
3. Cloud Functions requires the **Blaze (pay-as-you-go)** plan.
4. `npm i -g firebase-tools && firebase login && firebase use <project-id>`
5. `cd functions && npm install && cd ..`
6. `firebase deploy --only firestore,storage,functions`
7. Test rules first with `firebase emulators:start` before going live.

Data model: `users`, `videos` (+`likes`, `comments`), `users/{uid}/following|blocked|notifications`, `reports`, `lives` (+`messages`).

## 2. Native projects (run on your computer)
```
npm install
npx cap add android
npx cap add ios        # macOS only
npx cap sync
```
Change `appId` in `capacitor.config.json` (`com.alwaziri.app`) to an identifier you own. It cannot change after store release.

### Android permissions
Add to `android/app/src/main/AndroidManifest.xml`: `CAMERA`, `RECORD_AUDIO`, `INTERNET`, `POST_NOTIFICATIONS`.

### iOS permissions
Add to `ios/App/App/Info.plist`: `NSCameraUsageDescription`, `NSMicrophoneUsageDescription`, `NSPhotoLibraryUsageDescription` (each with a plain-language reason).

## 3. Android signed .aab
```
keytool -genkey -v -keystore alwaziri-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias alwaziri
```
Back up the keystore and passwords; losing them blocks updates. Then in Android Studio: Build → Generate Signed Bundle / APK → Android App Bundle, or `cd android && ./gradlew bundleRelease` with signing configured in `app/build.gradle`. Enroll in Play App Signing when uploading.

## 4. iOS build
1. `npx cap open ios`; set Team, Bundle Identifier, version and build number.
2. Add Push Notifications and Sign in with Apple capabilities.
3. Product → Archive → Distribute App → App Store Connect.

## 5. Accounts and paid services
- Apple Developer Program: US$99/year (certificates and provisioning profiles; Xcode can manage them automatically). Needs a Mac.
- Google Play Console: US$25 one-time.
- Firebase Blaze plan: usage-based billing.
- APNs key from Apple, uploaded to Firebase for iOS push.
- Live streaming: LiveKit, Agora or Mux (paid at scale). Firebase has no live video.
- Video moderation: Google Video Intelligence or similar (paid).
- Hosted privacy policy and terms URLs (required by both stores).
- Both stores require in-app account deletion (`deleteAccount` function is ready) and, for UGC apps, reporting, blocking and moderation.

## Remaining work (needs your accounts, devices or decisions)
- Run everything against real services and phones and fix what breaks.
- Native-speaker Arabic review; legal review; store assets (icon, screenshots, descriptions).
- Deep links (need your domain and signing certificates), Google/Apple sign-in (optional), App Check (needs reCAPTCHA/Play Integrity/App Attest setup).
