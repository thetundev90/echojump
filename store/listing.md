# App Store page

The **App Store page** workflow on GitHub reads this file and `app-store.json`, and fills in App Store Connect. It never submits the app.

- **Name (30 max):** Echo Jump Game
- **Subtitle (30 max):** Your last try helps the next
- **Second category:** Entertainment
- **Category:** Games, with Puzzle and Action
- **Keywords (100 bytes max):** platformer,puzzle,time,clone,replay,bell,canyon,levels,brain,logic,offline,run,ghost,plan,think
- **Promotional text (170 max):** Save a run and it plays again beside you. Hold a door with your last try, stand on the one before, and reach the bell together. Can you do it with fewer echoes?
- **Price:** free, in every country except mainland China and Vietnam, which want a local licence for games
- **Copyright:** the year and the owner's name, in `app-store.json`
- **Links:** in `app-store.json`
- **Screenshots:** `store/screenshots/6.9-inch` and `6.3-inch`. Show the game being played

## Description
Save an attempt and it replays beside you as an echo. It can hold a door, block a beam or be the step you couldn't reach.

A pit too wide to jump? Leap, freeze an echo in mid-air, then use yourself as the stepping stone. Every echo replays at once, so the hard levels are a plan for several of you.

- 20 levels across four canyon worlds
- A star to find in every level, and a goal for using fewer echoes
- One new idea at a time, with a hint that shows you the next run
- Play upright or sideways

Free to play, with ads. Optional purchases: Echo Jump Plus removes the banner and full-screen ads and gives unlimited hints. You can also buy hints in packs. Every level can be played without paying. Your progress stays on your iPhone.

## Notes for App Review
No account is needed. Progress is stored on the device.

How to see the main idea: open level 2, "Hold the door". Walk onto the plate and press Echo. The run restarts, and your last run replays beside you and holds the door open while you walk through to the bell.

Stuck on a level? Pause and press "Show me the first run". A white bell then plays a worked solution. This uses one hint, and new players start with 3.

Level 2 is open from the start. Later levels open as you finish earlier ones.

Ads: a banner on the start screen only, and a full-screen ad between rounds, never during play. An optional video gives one hint. "Privacy and ads" in the game has the privacy policy, the ad choices and a way to report an ad.

Purchases: press Shop on the start screen. Echo Jump Plus is a one-time purchase: no banner or full-screen ads and unlimited hints. Packs of 5 or 20 hints each open the worked solution of one level for good. Nothing bought is random. New players start with 3 hints. "Restore purchases" is at the bottom of the shop.

## Before this is sent
- Check that the ads and purchases above match the finished build.
- If anything bought has a random result, change `lootBox` in the age rating to true.

## Age rating
The answers are in `app-store.json`, and are sent only once `ageRatingConfirmed` is true. The bell can hit spikes and beams and bounces on small creatures, with no blood, so cartoon violence is "infrequent". Advertising is "yes". Everything else is "none" or "no".

## App privacy answers
Apple has no API for these, so they are entered by hand in App Store Connect, under App Privacy. The game itself collects nothing. These are for the version with AdMob ads and come from [Google's list](https://developers.google.com/admob/ios/privacy/data-disclosure).

- **Do you collect data?** Yes
- **Data types:** Coarse Location, Device ID, Product Interaction, Advertising Data, Crash Data, Performance Data
- **Used for:** Third-Party Advertising and Analytics, for each of them
- **Linked to the user:** Crash Data no, the others yes
- **Used to track the user:** No, if ads are non-personalised and the app never asks for tracking permission. Before answering, compare this with the privacy report Xcode makes for the finished build.
