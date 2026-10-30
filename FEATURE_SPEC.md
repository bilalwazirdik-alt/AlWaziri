# AlWaziri (الوزيري) — Feature specification

Status key: **BUILT** = written and browser-tested against a mock backend only. **UNVERIFIED** = written, never run against real services or devices. **TODO** = not built.
Nothing here has run against a real Firebase project, LiveKit server or phone yet.

## 1. Identity
- Name: AlWaziri / الوزيري. Tagline: "short videos, live rooms".
- Look: warm cream surfaces, deep ink text, gold (#f2b84b), rose (#ff5d73), teal (#2ec4b6) and violet (#7b5cff) accents; an eight-point-star pattern behind videos and the logo; Tajawal type for Arabic and Latin.
- Layout: full-screen vertical feed, translucent top tabs, 5-slot bottom bar with a gold-teal "+" create button. Original design, not a copy of any other app.
- Languages: English and Arabic (right-to-left). Toggle in More options and on the login screen; saved on the device and profile.

## 2. Navigation
Bottom bar: Home, Live, + (Create), Inbox (unread badge), Me. Feed top tabs: Friends, Following, For you, Live, plus Search and a mute button.

## 3. Account
- **Age gate / sign-up**: Create account button; fields Email, Password (6+ chars), Handle (3–24 of a–z 0–9 _ .), Display name, Birth year. Under 13 is refused. Handle uniqueness is enforced atomically. Errors appear under the form in plain language.
- **Log in / Log out / Forgot password** (reset email). Log out is in More options.
- **Delete account** (More options > Delete account > confirm): the server deletes profile, handle, videos and files, comments, likes, chat messages, follows and the sign-in account. Reports you filed are kept for safety. Status: BUILT (UI), UNVERIFIED (server).
- Not built: Google/Apple sign-in, email verification.

## 4. Feed
- Vertical snap-scroll, one video per screen, autoplay, tap to pause, double-tap to like with a heart burst.
- Right rail: creator avatar with "+" follow, Like (count), Comments (count), Save, Share, More options.
- Bottom-left: @handle, caption, sound label. Mute button top-left.
- For you = 30 newest live videos (no ranking or pagination yet). Following = creators you follow. Friends tab is always empty for now (needs mutual-follow check on the server). BUILT / TODO.

## 5. Record and upload
- Create (+) opens the camera (needs camera and mic permission; clear message if blocked).
- Modes: Record (tap shutter to start/stop, max 60 s) and Go live. Upload button picks a video file (max 200 MB).
- Editor after recording: Templates, Filters (Warm, Cool, Mono, Sepia, Fade, Noir, Sunset, Neon, Vivid, Pop), Adjust (brightness, contrast, saturation), Text (size and colour), Stickers, Frames (cinema bars, vignette, star border), Trim, Speed (incl. slow-mo). Caption up to 100 characters; hashtags with #.
- Post > resumable upload with a progress bar and Cancel > "Checking community rules" > live in the feed. Failures show Upload failed. Try again.
- Status: BUILT (mock), UNVERIFIED (real upload, video scan).

## 6. Likes
Tap the heart or double-tap. Count updates instantly; reverted with a message if the server rejects it. The creator gets a notification (once per video per person).

## 7. Comments
Comments button opens a sheet with the list, an "Add a comment" box (140 chars) and Post. 2-second spam throttle. Authors and the video owner can delete (rules). No replies or likes on comments yet.

## 8. Sharing
Share opens a sheet: Copy link, Share with another app (system share sheet), plus Share profile on your profile. Links currently open the web app only; there are no deep links into the native app yet. BUILT / TODO.

## 9. Following and profiles
- Follow via the avatar "+" or the profile Follow button (becomes "Following"). Counters are maintained by the server.
- Profile sheet: avatar, @handle, name, counts, Follow, More options (Report / Block).
- Me tab: your profile, My videos / Liked / Saved grids (Saved is stored on the device only), Account status, More options (Blocked accounts, Privacy policy, Terms of use, Language, Log out, Delete account).

## 10. Notifications
- Inbox lists likes, comments and new followers with relative times; unread rows highlighted; opening the inbox marks them read; tapping opens the video or profile.
- Push (Android and iOS only): "Turn on notifications" button asks permission; the server sends a push on each event in the user's language. Status: BUILT (inbox, mock), UNVERIFIED (push needs Firebase files, APNs key and a real device).

## 11. Search
Search icon opens a sheet. Type `@name` or a name to find creators by handle prefix; type `#tag` to find videos by hashtag. Debounced; tap a result to open the profile or the video. Not built: tappable hashtags in captions, trending, suggestions.

## 12. Live streaming (LiveKit)
- **Host**: Create > Go live > shutter > enter a title > Start live. Shows LIVE badge, viewer count and chat. Tap a chat line to Remove message or Remove and block viewer. Tap the shutter or close the camera to end.
- **Viewer**: Live tab lists streams ("N watching"). Open a room: video, chat box, Send, heart, lantern, Report, Leave. Hearts and lanterns float for everyone.
- **Safety**: report the stream or a chat user; block the host (leaves the room); 3 reports end the stream; banned or blocked viewers cannot rejoin. The host cannot type in chat yet.
- Status: BUILT (mock UI), UNVERIFIED (real video, webhooks, devices).

## 13. Safety and moderation
- Report (spam, harassment or hate, nudity or sexual content, violence, under-13 user) on videos, users and lives. Block hides a creator everywhere and syncs to the server.
- New videos stay hidden until scanned (Google Video Intelligence); likely explicit is removed, uncertain goes to human review, 3 reports hide a video. Moderators decide through a function; there is no moderator screen yet.
- Privacy policy, Terms and the account-deletion web page: being drafted (templates, need legal review).

## 14. Technology
Web app in a Capacitor shell; Firebase Auth, Firestore, Storage, Cloud Functions, Cloud Messaging; LiveKit for live video. Secrets (LiveKit key and secret) live only in Cloud Functions.

## 15. Not done yet
Real-service testing, emulator rule tests run, Android .aab, iOS archive, store listings, legal review, moderator tooling, deep links, App Check.
