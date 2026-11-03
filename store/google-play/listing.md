# Civic Pulse: Google Play listing

Upload file: `C:\Users\User\projects\_ops\play-uploads\civicpulse-com.palse-1.0.0.aab` (package `com.palse`, version 1.0.0, versionCode 1, signed with the upload key in `android/app/release.keystore.jks`, backed up in `_ops/backups/keystores/civicpulse/`).

The package name is permanent once the first bundle is uploaded to Play Console. Confirm `com.palse` before you upload.

## Main store listing

| Field | Value |
| --- | --- |
| App name (30) | `Civic Pulse` |
| Short description (80) | `Report local issues, rally your neighbours and watch them get fixed.` |
| Category | Social (or Lifestyle) |
| Contact email | snashco.co@gmail.com |
| Website | https://civicpulse-2zl.pages.dev |
| Privacy policy | https://civicpulse-2zl.pages.dev/privacy |
| App icon | `icon-512.png` |
| Feature graphic | `feature-graphic.png` (1024 x 500) |
| Phone screenshots | `screenshots/01` to `05` (1080 x 1920) |

**Full description**

```
Spot something broken in your neighbourhood? Say something. Rally your neighbours. Get it fixed.

Civic Pulse is a civic advocacy platform for people who want to see real change where they live.

SPEAK UP, BE HEARD
Report a concern with a photo and its location, add details, and share it with your community.

STEP UP TOGETHER
See what others near you have reported, add your voice, and rally support so issues are noticed.

WATCH IT GET DONE
Follow each concern from "spotted" to "on it" to "nailed it" and see progress in real time.

BUILT FOR PHONES
Sign in with email and password, choose your language, and use light or dark mode.

Civic Pulse is created by Tanaka Zinyengere.
```

## Things to know before you submit

1. **Payments.** The Pro plan and donations are web-only in this build. They are switched off inside the app because Google Play requires its own billing for in-app digital benefits. Do not mention plans or donations in the listing.
2. **Numbers on the home screen.** The landing page shows "2,400+ active citizens, 85+ cities, 1,200+ issues resolved, 4.8/5 rating". If those are not real, remove them: Google rejects misleading claims.
3. **User-generated content.** Reports and comments are user content, so Play requires in-app reporting of bad content, a way to block users, and moderation. Confirm the app has all three.
4. **Account deletion.** Play requires an in-app way to delete the account and a web page for it. Confirm both exist.
5. **Sign-in.** Google and Apple sign-in are hidden in the Android app (Google refuses sign-in inside embedded web views). Email and password work. The backend (`upfzhsradnxyrgkbscvm`) must allow `https://civicpulse-2zl.pages.dev` as a redirect URL so confirmation emails return to the site; that backend is not in the Supabase account the tokens reach (it looks like Lovable Cloud), so add it there.
6. **Test account.** Create a reviewer account (email and password) and enter it under App access in Play Console.

## Data safety form (matches what the code does)

| Data | Collected | Shared | Purpose |
| --- | --- | --- | --- |
| Email address | Yes | No | Account management |
| Name (display name) | Yes | No | Account management, shown to others |
| Approximate and precise location | Yes, with the report, optional | No | App functionality |
| Photos | Yes, when you attach one | No | App functionality |
| Other user content (reports, comments) | Yes | Shown to other users | App functionality |
| User IDs | Yes | No | Account management |

Data is encrypted in transit. Users can request deletion (see point 4). No advertising, no analytics SDKs in the app.

## Content rating (IARC) hints

User-generated content: yes. Shares location: yes. Violence, sexual content, gambling, drugs: no. Expect a Teen or Everyone 10+ outcome depending on moderation answers.

## Permissions declared

`INTERNET`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, `CAMERA` (camera and location features are optional).
