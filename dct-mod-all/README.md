# DataCenter Tycoon Mod Menu

Unofficial offline build of DataCenter Tycoon 0.1.0 with a built-in menu for single-player use: type your own cash amount, skip days or run turbo, place racks and other equipment instantly, finish builds, max upgrades, unlock research. Not affiliated with the game's developer.

## Folders
- site/       upload to GitHub Pages or another static web host
- local-web/  same game without the hosting files, for running on your own machine
- source/     modmenu.js and patch_bundle.py

## Use
Hosted: open the site once, then Chrome menu > Add to Home screen > Install. It runs offline afterwards.
Local: in local-web run `python3 -m http.server 8765` and open http://localhost:8765/

## Menu (MOD button, bottom left)
- Cash: type an amount (5m, 2.5b, -100k), Add or Set
- Time: skip days, turbo
- Place equipment: any rack type, network, security, cooling, power, generator. Pick a count and press Place now. Buy all land adds floor space
- Builds: finish all builds, auto-finish, max all upgrades, unlock all research
- Locks: reputation 100, lead multiplier, staff morale

## Notes
Saves are stored per web address, so import your save again on a new address (Account & saves > Import a save).
patch_bundle.py only works on the original 0.1.0 bundle and refuses any other build.
Tested in desktop Chromium, not on a phone.
