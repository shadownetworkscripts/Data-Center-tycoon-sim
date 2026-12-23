# DataCenter Tycoon Mod Menu: my notes

Unofficial offline build of DataCenter Tycoon 0.1.0 with a built-in menu for single-player use. Not affiliated with the game's developer.
offical mod menu link https://void-vpn-8d566.web.app/ also this is open to anyone have fun :)
## What is in this repo
- `dct-mod-all/site/`: the folder I host as the website
- `dct-mod-all/local-web/`: same game without the hosting files, for running on my own computer
- `dct-mod-all/source/`: `modmenu.js` (the menu code) and `patch_bundle.py` (applies it to the original game file)
- `source.zip`: backup copy of the source
- `DataCenter_Tycoon_0_1_0.apk`: the original app, untouched. Not needed for the mod
- The repo has the game's files in it, so keep it private if you can (Settings > General > Danger Zone > Change visibility)

## Host it (GitHub Pages)
1. Upload the contents of `dct-mod-all/site/` to the root of a repo (or a separate repo)
2. Settings > Pages > Deploy from a branch > `main` and `/ (root)` > Save
3. Wait a minute, then open the address Pages shows
GitHub Pages on a free account needs a public repo. A private repo needs a paid plan

To run it on my own computer instead: in `dct-mod-all/local-web/` run `python3 -m http.server 8765` and open http://localhost:8765/

## Install on my phone
1. Open the site address in Chrome and wait a few seconds
2. Chrome menu (three dots) > Add to Home screen > Install
3. After that it runs offline from the icon. No server needed

## Update after changing something
1. Upload the changed files to the repo and wait for Pages to update
2. Open the site once while online
3. Close the home-screen app fully and reopen it (once more if the menu looks old)

## Saves
- Saves live in the browser, per web address. A new address means an empty game
- Move a save: in the real app go to Account & saves > Export, then in the mod build Account & saves > Import a save
- Export a backup before big changes. Clearing Chrome's site data deletes the saves

## The menu (MOD button, bottom left)
- **Cash**: type an amount (`5m`, `2.5b`, `-100k`), then Add or Set. Max is 1e15
- **Time**: Skip days (1 to 3650). Turbo adds extra days per second while the game speed is running
- **Place equipment instantly**: pick a rack type, network, security, cooling, power or generator, type a count, press Place now
- **Buy all land**: adds floor space. Press it first if placement says "no free spot"
- **Finish all builds now** / auto-finish
- **Max all upgrades**: rooms, equipment and staff up to the free level cap (10)
- **Unlock all research**
- **Locks**: reputation 100, lead multiplier (more customers), staff morale 100

## If something goes wrong
- "Style ... is locked": press Unlock all research first
- "no free yard slot": the yard is full, nothing more can be placed there
- Rack stays below level 10: it needs cooling containment for the higher levels, the game's own rule
- "busy item(s) skipped": press Finish all builds now, then Max all upgrades again
- Menu does not show after an update: reload twice, or clear site data (export saves first)

## Rebuilding from the original app
1. Unzip the APK and take `assets/public`
2. Run `python3 patch_bundle.py <original index-B8EZLlnw.js> <output js>` from `source/`
3. It refuses any other build of the game, because the menu depends on that bundle's internal names

## Limits
Tested in desktop Chromium only, not on a phone. The site can be opened by anyone who has the link.
