# Echo Jump

A puzzle platform game for phones. Every attempt you save replays beside you as an echo that can hold a door, block a beam or be your next step. The same code runs in a browser (`site/index.html`) and as an iPhone app (`ios/`).

## What happens when the code changes
`.github/workflows/iphone.yml` plays all 20 levels, builds the iPhone app on a GitHub Mac and, for changes on `main`, sends it to TestFlight. It never releases anything on the public App Store. Until the Apple secrets exist, it builds without sending.

## One-time setup for TestFlight
1. In this repository, open Settings, then Environments, then `prod` (or Secrets and variables, then Actions), and add:
   - secret `ASC_KEY_P8`: the full text of an App Store Connect team key file with Admin access
   - secret `ASC_KEY_ID`: the key ID
   - secret `ASC_ISSUER_ID`: the issuer ID
   - variable `APPLE_TEAM_ID` (optional): the team ID
2. In Actions, open iPhone app and press Run workflow. The first run registers the bundle ID `com.samirovsky.echojump` with Apple.
3. [Add a new iOS app](https://appstoreconnect.apple.com/apps) in App Store Connect with that bundle ID, then run the workflow again.

Never commit the key file. `.gitignore` blocks `*.p8`, but check before you push.

## Files
- `site/`: the game. `engine.js` holds the rules, `levels.js` the levels, `art.js` and `sound.js` make all pictures and sound in code, `native.js` is used only in the app.
- `tools/levels-src.js`: the level maps. `make-levels.js N` checks level N, `make-levels.js join` writes `site/levels.js`, `shortcuts.js N` looks for solutions with fewer echoes.
- `tools/test.js`, `tools/test-app.js`: play the game in a browser (need Playwright).
- `tools/rename.js "New Name"`: changes the app's name everywhere.
- `tools/make-icon.js`: draws the launch screen. The icon is a finished picture in `ios/App/App/Assets.xcassets/AppIcon.appiconset`.

Fonts are Bagel Fat One and Nunito Sans; their licences are in `site/fonts`.

## Ads and purchases (iPhone app only)
- `ads.json`: the AdMob ids. Test and TestFlight builds always use Google's test ids. Only a `public` build uses the real ones, and it stops if they are missing.
- `site/ads.js`: a banner on the start screen, a full-screen ad after every third finished round at most (and 2 minutes apart), optional videos, the consent message and the "Privacy and ads" window.
- `site/shop.js` and `site/shop-items.js`: Apple in-app purchases. Every item id is a product in App Store Connect, such as `com.samirovsky.echojump.plus`.
- `tools/mock-ads.js`: stands in for AdMob and Apple in the tests.

A `public` build also shows up in TestFlight. Don't tap its ads: Google closes accounts for that. Never ask or reward players for tapping an ad; rewarding a watched video is allowed. `@capacitor-community/admob` is held at 8.3.0 because later versions add a library that uses a private Apple API by default, which Apple can reject.

## App Clip
`ios/App/Clip` is a small demo that iPhones open without installing the game: two levels, then an invitation to get the full game. It has no ads, purchases or data collection.

- [Apple's guidelines](https://developer.apple.com/design/human-interface-guidelines/app-clips) tell App Clips not to use web views. So `Stage.swift` runs the game's own files from `site/` in JavaScriptCore, `canvas.js` turns their drawing into numbers, and SwiftUI draws those. `clip.js` is the demo.
- `tools/check-clip.sh play` plays it in a simulator and compares it with pictures from a browser. `tools/check-clip.sh build` checks its size and identity. GitHub runs both on pull requests.
- After changing the drawings on purpose, run `tools/clip-scenes.js` to make new pictures.
- The clip travels inside the app, so `tools/build-ios.sh` sends both to Apple. To let testers open it, run the App Store page workflow with `clip` and the build number.
- `store/clip-card.png` and `store/clip-card.md` are for the App Clip section in App Store Connect.
- Its fonts are under the SIL Open Font Licence, see `ios/App/Clip/Fonts`.
