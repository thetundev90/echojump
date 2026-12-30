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
