# AlWaziri (الوزيري) — Stage 1: backend + native shell

## Status (honest) — after Stage 2
| Item | State |
|---|---|
| Existing web UI (`www/index.html`) | Preserved. Demo mode still works when Firebase is not configured |
| Firebase glue (`src/backend.js`, `www/az-integration.js`) | Written. Auth, feed, likes, follows, comments, reports, blocks, hashtag/handle search, resumable upload, delete video, delete account |
| Browser tests | 27/27 pass, but against a MOCK backend, not real Firebase |
| Firestore/Storage rules, Cloud Functions | Written. NOT run against the emulator or deployed |
| `www/backend.js` bundle | NOT built (npm registry was unreachable here). Run `npm install && npm run build` |
| Video moderation | PLACEHOLDER, auto-approves everything. Replace before launch |
| Android .aab / iOS archive | NOT built |
| Live streaming | NOT done. Live tab shows "coming soon" in live mode (Stage 4) |
| Notifications | NOT done. Inbox shows empty state (Stage 3) |

### Stage 2 setup
1. Paste your Firebase web config into `src/firebase-config.js`.
2. `npm install && npm run build` (creates `www/backend.js`).
3. Redeploy rules and functions (new `handles` rules and `videoDeleted` function): `firebase deploy --only firestore,storage,functions`.
4. Enable Email/Password in Firebase Authentication.
5. Preview: serve `www/` locally, e.g. `npx serve www`.

### Known limitations
- Email/password only. Google/Apple sign-in need a native plugin; Apple only requires Sign in with Apple if other third-party logins are offered.
- Birth year is self-declared, not verified.
- Friends tab stays empty (needs a server-side mutual-follow check). Saved videos are stored on the device only.
- Hashtags are searchable (`#tag`) but not yet tappable inside captions. Handle search is prefix-only.
- Video download URLs carry an access token, so anyone with a link can watch that video.
- The feed is the 30 newest live videos, not a personalized ranking, and has no pagination yet.
- Re-test uploads on real phones: recorded video format differs (WebM on Android WebView, MP4/MOV on iOS).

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

## Next stages
2. ~~Wire UI to Firebase~~ done (untested against real Firebase)
3. Notifications (FCM) and RTL/Arabic localization
4. Live streaming and real-time chat
5. Branding polish
6. Device testing, build and release
