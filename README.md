# Nova Rogues: Hollow Rock vertical slice (2026-12-19)

`index.html` is the whole game: one static file, ~175 KB, no network calls, no paid or AI services.
Open it in any modern browser (double-click), or host it on GitHub Pages as-is.

## Android and Windows apps
Every update to the game builds an Android APK and a portable Windows .exe on GitHub's free servers and posts both under [Releases](https://github.com/SWoWanders/Nova-Rogues/releases/latest). The wrappers are in `android-app/` and `windows-app/` (README in each), and the build is `.github/workflows/android-apk.yml`. The game files need no changes for it. Each app keeps its own saves, so move one over with the menu's save export and import.

## What is in it (built and tested)
- Title: New Game (seed shown), Continue (shows the day), Import save, Sing along, Music on/off (the theme song plays here).
- Hollow Rock Starport city, top-down, laid out after Art Bible plate 12: Starport, Market, Tithe/Citadel, Warehouse and Residential districts, canal with two bridges, Merry Lark on its pad. Painted Rim Dust ground, cut-paper buildings (cream/ink, hard offset shadows).
- Movement: tap/click a spot or a building (walks there by pathfinding, ~200 ms destination sparkle, no line), or WASD/arrows. E/Space or the big button acts at a door. Esc opens the menu / closes windows.
- Nova sprite: rendered from `characters/nova/nova_v3_rigged.glb` through the Cel Studio. Walk = 4 key poses (Pass, Step A, Pass mirrored, Step B) blended with a smooth spline into 20 frames per stride at 24 fps, 8 directions. Idle breathing 48 frames at 24 fps. Walk speed is matched to the stride so feet don't skate (side views).
- Commodity Exchange (both worlds): Food, Fuel, Parts, Medicine; buy/sell prices move with every unit traded and drift back daily; cargo limit 20; can't buy into debt; inventory can't go negative. Rumour line. Once-a-day dock shift (+12 cr) so a broke player is never stuck.
- Warehouse A: 12 crates, 5 cr per inspect; 3 salvage crates; one Stasis Pod with a one-time choice (recruit Orla Venn, or take the Pod Cooling Coil). Recorded once, never repeats.
- Food Cupboard = Hollow Rock colony drop point (plate 12 says Food Cupboard takes Phase 1 deliveries). Phase 1: 8 Food + 8 Fuel. Phase 2: 6 Parts + 6 Medicine. Gifts pay no credits, raise Folk Hero (+1 per unit, +15 per phase). Phase 3 shows "later build".
- Merry Lark: system map (Tallow System, Hollow Rock + Brasshaven), hop = 3 tank fuel + 1 day, short flight animation. Top up tank from cargo Fuel (1 unit = 3). Emergency fuel on credit if stranded.
- Brasshaven: docks menu with its own Exchange (cheap Food/Fuel/Medicine, pays well for Parts).
- Hotel: sleep = next day + save.
- HUD: location + district + day, credits (starts -50, shown red as debt), tank, cargo, Heat, Folk Hero, objective line, contextual action button (56 px).
- Street muggers: three hooded muggers walk the Warehouse and Residential streets. One that spots Nova within about 165 px shows a "!", chases for up to 6 s at 0.84x Nova's speed (a bruised Nova is slower and gets caught), and gives up if Nova reaches a safe street. A grab is a wrestling hold and opens the small "Escape the mugger!" panel at the bottom of the screen: alternate left/right (keys or the two buttons) within 8 s; 25 cr pay-off; smoke pellet. "Easier mugger escapes" (slow motion) is in the menu. Losing takes 30% of credits, or 2 cargo units when broke. A mugger runs off afterwards and a new one turns up about 25 s later; muggers leave Nova alone for 18 s after an encounter.
- Save: localStorage (schema 1, seed, day, credits, tank, cargo, prices, colony, warehouse, pod, crew, flags), autosave on every key action and when the tab hides. Export (copy text or download) and import (paste or file). Damaged save shows "can't be read" with Start new / Download broken save.
- Sound: Web Audio after the first tap/key; footsteps on the two contact frames, UI, coin, discovery, alarm, engine; Default Music loop = synth pad + strummed arpeggio (original). Sound and Music toggles persist.

## Expanded slice (2026-12-19, evening)
Built and tested:
- **All city buildings open.** Ship Parts Shop (tier 2 for Engine, Cargo, Shield, Scanner, Comms, plus a Stun Emitter; hull repair; fit the Pod Cooling Coil free), Bank (deposit and withdraw; banked credits are safe from muggers), Tavern (price tips from the other world, Rattle dice for 5 or 10 cr, a Codex lore tip), Tithe Office (pay off Heat at 3 cr per point), Outfitters (stun baton for escaping muggers, smoke pellets for an instant escape), Warehouse B (12 more crates: Parts, Medicine, old charts), Clinic (heal bruises, donate Medicine for Folk Hero), School (Codex lessons, donate Parts to fix the roof).
- **Codex** in the Menu (5 original lore entries).
- **Flight between Hollow Rock and Brasshaven.** W thrust, A/D turn, S brake, Shift boost (1 fuel), Space stun, E dock; touch buttons; Autopilot (goes round the sun, dodges rocks). Rock belt, the sun, Tithe patrols (comply, bluff with Comms tier 2, or run), raiders that steal 2 crates. Edge arrow shows the destination (no line). Hull 0 crash-lands at the destination instead of a game over. Reloading mid-flight puts you back at the departure world with the fuel refunded.
- **Muggings**: losing one now bruises Nova (slower walk) until the Clinic fixes him.
- **Nova's face** reads at sprite size: camera at 32 deg, chin lifted slightly, hair drawn charcoal instead of ink black.
- Save schema 2. Version 1 saves upgrade automatically.

Tests (all passed): `src/test_game.js` (full loop with two autopilot flights), `src/test_bld.js` (every building, gear, mugging with bank, scanner, mid-flight reload, phone flight), `src/test_fly.js` (10 autopilot flights with patrol choices), `src/test_mig.js` (v1 save migrates), `src/test3.js` (save export/import), `src/test_mug.js` (muggers wander, notice, chase, grab with headlock or prod, escape, flee, outrun to a safe street; desktop and phone). Not checked: sound, real touch devices.

Still not in: Brasshaven streets, ship interior, warp, crew systems, tier 3-4 parts, Operations, Contracts, Runs.

## Not in the first slice (some now built, see above)
Closed buildings (Parts Shop, Bank, Tavern, Tithe Office, Outfitter, Warehouse B, Clinic, School), Brasshaven streets, ship interior and flight, warp, crew systems and loyalty, Heat changes, Operations, Contracts, Runs, Cargo Pod, Zev's music menu, gamepad, text scaling/colourblind options, final art for city and Nova's face.

## Known limits
- Nova's face reads dark at sprite size (hair + ink lines). Front/back views are fine; tune in the studio later.
- Up/down walking slightly over-travels the feet (the sprite camera is 40 deg, the city is drawn flat).
- Muggers: Sluggo and Mugger One (the lizard) are 3D models rendered to cel sprite sheets the same way as Nova (8 directions, 20-frame walk, 48-frame idle). Each mugger on the street gets a kind; Sluggo chases slower (lumbering). Mugger Two is waiting on its 3D shape; the old drawn figure is the fallback if a sheet is missing.
- Music only starts after a tap or key (browser rule).

## Rebuild
- Sprites: serve a copy of `studio/nova-cel-studio.html` (importmap pointed at local three@0.160) with the GLB, then `node src/render_nova.js sprites/` (Playwright + Chrome, SwiftShader). Output PNG -> lossless WebP.
- Game: `python3 src/build_game.py src/game.src.html . index.html` (run in this folder; see "Seven worlds").
- Tests: `node src/test_game.js <abs path to html> <shot dir>`, `src/test2.js`, `src/test3.js` (full loop, pod once, phases, mugging, reload, corrupt save, phone, save import/export).

## Muggers (2026-12-22)
- Models: characters/sluggo/sluggo_v1_rigged.glb, characters/mugger_one/mugger_one_v1_rigged.glb (scripts in each scripts/ folder; build order cut -> gen -> dec -> paint -> mbuild).
- Sprites: `node src/render_char.js <outdir> <name> /<name>_rigged.glb` with OVR = elev 32, fl 0.4, locked palette of the model's colours, `__ppu` 46.34 so every character shares Nova's world scale. Serve /tmp/st with a copy of the studio that exposes `window.__X` (rstudio.html). PNG -> lossless WebP in sprites/.
- build_game.py inlines any `<name>_meta.json` + walk/idle/alert WebP for sluggo, mugger_one, mugger_two.
- Tuning in MUG_TYPE (game.src.html): leg (stride), chase (share of Nova's speed), arm colour for the headlock arm.
- Mugger eyes: idle sheets blink and glance; the alert sheet (wide eyes) plays while a mugger notices or grabs Nova. Render with src/render_mug.js (OVR `__eyes` points at the eye-state PNGs).

## Painted city (2026-12-25)
- Hollow Rock is repainted with our own art: buildings, homes, props, asphalt roads, tarmac landing pad, pavers, an animated river with bridges, psychedelic ground, sky (title), nebula and planets (flight). The older notes above about "cut-paper buildings" and "~175 KB" are out of date: the file is now about 5.6 MB, still one file with no network calls.
- City is 3400 x 2680 (was smaller). Roads: horizontal y 1150-1235 and 2010-2095, vertical x 780-865 and 2360-2445. The river (y about 1850) is crossed only at bridges.
- **Scale rule (SWoWanders): doorways fit the characters.** Nova is about 75 px tall and doors are 85 px (`DOOR_H`). `DOOR_PX` holds each painted door's height, and the building's size follows from it. Bank and warehouse doors are bigger on purpose (vault and freight).
- Streets still have three muggers. Walking speed is 1.55x the old speed because the city is bigger.
- Art: `art/desert/*.webp` + `art_meta.json`, made by `art/prep/art.py` from the cut-out sprites (`cut.py` splits a painted sheet into single transparent PNGs). Full-size PNGs of every set are in the project's `art/sets/` folder.
- Build: `python3 src/build_game.py src/game.src.html sprites index.html art/desert`. Previous source: `src/game.src.pre_city_art.html`.
- Tests on this build (all passed): test_game, test_bld, test_fly, test_mig, test3, test_mug. `test_game.js` switches street muggers off for its scripted walks. Not checked: real touch devices, sound, memory use on older phones.
- Superseded by the next section for build command and walkable cities.


## Second walkable city: Mosswater (2026-12-26)
- Jungle river town on a new world in the Tallow System. SWoWanders approved the name "Mosswater" on 2026-12-25. It has 11 enterable buildings, a market island, 3 waterways, 7 bridges, plank decks and piers, and 5 standing townspeople who speak when Nova is close. The two kinds of crossing use two pictures: `bridge.webp` with corner lanterns for bridges that run up and down, and `bridge_flat.webp` without them (made by `art/prep/bridge_flat.py`) for bridges that run side to side, because the picture is turned a quarter turn there.
- Townspeople are painted cut-outs that stand and breathe. They have no walk cycle: that needs 3D models.
- New here: its own market prices, the River Kitchen (needs 6 Fuel and 4 Parts, pays Folk Hero), the Boathouse (12 crates), river lessons, two Codex entries. Bank, Parts, Tavern, Hotel, Outfitter, Clinic and Tithe Office work as in Hollow Rock with their own text.
- **Adding a city:** one entry in `CITY` (size, ship, rivers, bridges, paths or roads, decks, buildings, decor, districts, risky streets, people) plus `MARKETS`, `SYS`, `PLANET_R`, `FLAVOUR`, a price default in a save migration, and an art folder listed in `build_game.py`. `setLayout(k)` switches the layout at once; `showCity(k)` decodes and paints that city's art, so only one backdrop is in memory.
- Save schema is now 3; schema 1 and 2 saves upgrade by themselves.
- Art: `art/common` (sky, space, ship), `art/desert`, `art/jungle`, made by `art/prep/art.py` then `art/prep/art2.py`.
- Source from before this city: `src/game.src.pre_mosswater.html`.
- WebP files saved to the project folder gain a content-credentials (C2PA) label of about 6 KB each. The pixels are unchanged.
- Tests run on this version: test_moss (new), test_game, test3, test_bld, test_mug, test_mig, test_fly (6 legs covering all routes; `test_fly.js <html> 0-3` runs part). Not checked: real phones, sound, memory on older phones.

## Seven worlds (2026-12-26)
Six walkable cities now: Hollow Rock, Mosswater and four new ones. Brasshaven is still docks only. SWoWanders approved all five new city names on 2026-12-25.

| Key | Name | Kind | Layout | Pays well for | Sells cheaply | Local aid stop, crate search |
| --- | --- | --- | --- | --- | --- | --- |
| `rime` | Rimefall | ice | road round a frozen lake | Food, Medicine | Fuel | Glasshouse, Cold Store |
| `cinder` | Cindergate | industrial | street grid with a canal | Food, Medicine | Parts | Soup hall, Foundry Yard |
| `vesper` | Vesper City | neon | ring canal round a central island | Medicine, Parts | | Roof Garden Kitchen, Freight Vault |
| `halfway` | Halfway Station | space station | decks joined by gangways over open space | Food, Medicine | Fuel | Hydro Galley, Salvage Bay |

- **The game is now a page plus folders.** `index.html` loads `art/<set>/*.webp` and `sprites/*.webp` from beside it, so they must stay together. `nova-rogues-game.zip` holds everything needed for offline play. Adding `--single` to the build makes one big file (about 24 MB).
- City data lives in `src/cities.js` and is put into the page by `src/build_game.py`. Mosswater and Hollow Rock are in `src/game.src.html`. Source from before this change: `src/game.src.pre_seven_worlds.html`.
- Save schema was 4 here (now 5, see Ship bays); schema 1 to 3 saves upgrade by themselves. Each city's aid and crate progress is in `S.local[city]`.
- Only one city's painted backdrop is in memory. A landing screen shows while the next one is drawn (3 to 7 seconds in the test browser, which has no graphics card).
- Art prep: `art/prep/art2.py` and `art/prep/art3.py`.
- Tests: `test_cities.js <html> <shots> [cities]`, `test_moss.js`, `test_game.js`, `test3.js`, `test_bld.js`, `test_mug.js`, `test_mig.js`, `test_fly.js <html> 0-8` (lands on all seven worlds). All passed on this version. `shot3.js "city@x,y,zoom"` takes a picture and lists doors that cannot be reached.
- Not checked: real phones, sound, slow connections. Townspeople stand still; they have no walk cycle.

## Ship bays: the cloak hunt and worn-out parts (2026-12-26)
SWoWanders's idea: find missing parts in different cities, fit them correctly aboard, and several ship functions work the same way when parts wear out.
- **One system for every function**, in `src/ship.js`. A bay is a grid of sockets. Each part has a wire on each side and every wire must meet its match in the next part or on the frame. The wiring comes from the save's seed and always has exactly one solution (checked in code). Wires differ by shape as well as colour.
- **Cloaking Device** (6 sockets): starts empty. The hunt begins at a rattling panel aboard the Merry Lark, where Nova finds a tuning fork that hums near parts. One part per walkable city, each won differently: dig (Hollow Rock), winch (Mosswater), musical echo (Rimefall), lever puzzle (Cindergate), buy or win a favour (Vesper City), riddle (Halfway Station). Documents already hidden in the search crates now give the better clues.
- **Using it:** "Slip in cloaked" on the system map skips the flight, or press Cloak (C) in flight. It rests 3 days, or takes 1 Parts and 1 Fuel to be ready now. A cloaked landing is not on the landing list, so entering that city's Tithe Office adds 10 Heat.
- **Wear:** engine, scanner, shield and comms parts wear out in turn. The first goes after 4 to 6 landings, later ones 5 to 7 landings after each repair, never two at once. A worn function works badly, never stops the game. Gimbal names the city and district of the spare, the fork finds it, and it is fitted in the same kind of bay (4 sockets).
- Part names are kept (SWoWanders, 2026-12-25). Art: `art/ship`, cut by `art/prep/ship_art.py` from the sheets in the project's `art/ship_parts` folder.
- Save schema was 5 here (now 6, see Disguises); older saves upgrade by themselves. Source from before this: `src/game.src.pre_ship_bays.html`, `src/cities.pre_ship_bays.js`.
- Tests: `test_ship.js <html> <shots> [phone]` plays the whole hunt, the fitting, all four repairs and the cloaked landing. All earlier tests passed again on this version.
- Not built: part wear for Cargo or the Stun Emitter. Not checked: real phones, sound by ear.

## Disguises and Tithe troopers (2026-12-26)
SWoWanders's idea: "Maybe disguises could be a thing when the heat is on." Code: `src/disguise.js`.
- **Troopers** walk the streets of every walkable city: none under Heat 15, one from 15, two from 40, three from 70. The shape on the ground is how far they can spot Nova. Spotted, he can pay (Heat -10), run (Heat +5, going indoors ends it), or answer a question if disguised. Questions are about the city he is standing in.
- **Four disguises**, each good in two kinds of street, fair in one and bad in one. Kinds are listed by district name in `ZONE_OF`; an unlisted district counts as back streets. Dock hand and Travelling trader: Outfitters. Local: a gift from any community kitchen at Folk Hero 10. Tithe clerk: a trunk in any hotel.
- A right answer clears that world for the day. A wrong one spoils that disguise on that world for three days. No changing clothes while a trooper watches. Muggers avoid the clerk's uniform and notice the trader's coat. Dressed as a clerk, Nova can lose his own file in a Tithe Office (Heat -15, every 4 days) and an unlisted cloaked landing goes unnoticed.
- **Sprites:** `art/prep/outfits.py <sprites> <out>` dresses every frame of Nova's finished walk and idle sheets, and makes the trooper from the same moves, so all of them keep the smooth 24 fps walk. Run it again if Nova's sheets change.
- Save schema was 6 here (now 7, see Meeting Big Jon); older saves upgrade by themselves. Source from before this: `src/game.src.pre_disguises.html`.
- Tests: `test_guise.js <html> <shots> [phone]`. Earlier tests passed again on this version, except `test_mug.js`, whose outrun step fails at random on this and the previous version when the mugger happens to catch Nova (passed 3 of 3 on the final reruns).
- Not checked: real phones, sound by ear. Brasshaven is docks only, so it has no troopers.

## Townspeople who walk (2026-12-26)
- `src/folk.js` moves and draws them. Each person strolls near a home spot (within about 520 px), stands a while, then sets off again. When Nova is close they stop, turn to him and talk; only the nearest one speaks. They are not obstacles.
- Sprites are in `sprites/folk/` (walk 8 x 20 frames, idle 5 x 48, 24 fps) with sizes in `folk_meta.json`. Models, larger sprites and the method are in `characters/townsfolk/`.
- Hollow Rock now has four people outdoors. Lines and home spots are in the `npc` lists of `src/cities.js` and `src/game.src.html`.
- The Tithe trooper on the street is now rendered from his own model instead of from Nova's sheets.
- Test: `node test_folk.js <index.html> <screenshot folder> [phone] hollow moss rime cinder vesper halfway`.

## Shopkeepers outdoors (2026-12-26)
- `KEEPERS` in `src/folk.js` lists who keeps which shop in each city and what they say. They stay within about 230 px of their own door. Shops still open as usual while they are out.
- Hollow Rock has ten: Dorrit, Dr. Teodor Varga, Ines Marlowe and Mother Ansel, plus the bank teller, broker, hotel keeper, outfitter, tavern keeper and Tithe clerk. The other five cities have the last six, each with their own clothes, hair and skin (`characters/townsfolk/scripts/recolour.py`).
- Parts shops, clinics, schools and kitchens outside Hollow Rock have no keeper yet. Those four are named people who live in Hollow Rock.
- Sprites load when Nova is near and are let go further off, to save memory on phones.

## Meeting Big Jon (2026-12-26)
- Big Jon stands in the Hollow Rock Starport with a crate of flour. Talk to him, and walk with him to the Food Cupboard. He leads, waits if Nova falls behind, and muggers near the pair turn and leave.
- Arriving gives Folk Hero +4 (once) and clears a bruise. After that he stays near the Food Cupboard and can be talked to again.
- If asked aboard early, he says to ask again when the Cupboard's shelves are full (Phase 1 complete). See the next section.
- Code is `src/jon.js`. Portraits are cropped from his model sheet (`sprites/folk/face_big_jon_*.webp`).
- Save schema was 7 here (`S.jon`; now 13, see Phase 3); older saves upgrade by themselves. Source from before this: `src/game.src.pre_big_jon.html`.
- Test: `node test_jon.js <index.html> <screenshot folder> [phone]`.

## Big Jon joins the crew (2026-12-26)
- Once Hollow Rock's Phase 1 is complete, talk to Big Jon by the Food Cupboard and offer him the bunk. He is the first of the six principal crew aboard.
- The hold carries 8 more crates with him aboard.
- He either walks behind Nova in every city or minds the ship by the landing pad. Switch from the Merry Lark's panel, or by talking to him at the pad.
- Beside Nova, muggers near the pair leave, but Tithe troopers notice them from 35% further off.
- Not built: pay and food for crew, his personal quest, breaking walls, towing and the Grapple.
- `S.jon.st` is 'crew' and `S.jon.with` says which job he has; the save schema did not change. Code is `src/jon.js`.
- Test: `node test_jon_crew.js <index.html> <screenshot folder> [phone]`.

## Brother Benny (2026-12-26)
- He is outside the Soup Hall on Soot Row, Cindergate, beside a whistling soup boiler. Once Big Jon is aboard, the hint bar points there; Benny can also be met first.
- The boiler game: hold the button to let steam out, let go to let it build, and keep the needle in the teal band. If it blows, it starts again; after two blows Benny can do it himself. Winning gives Folk Hero +4 once and clears a bruise. The easy setting for escaping muggers also makes this easier.
- Bring him 2 Parts and he joins the crew, the second of the six principal crew.
- Aboard, his cooking clears bruises and mends 8% hull on every landing. When a ship part wears out he can make the spare from 3 Parts, instead of a search.
- He stays by the landing pad and does not walk with Nova. Not built: pay, food stores, and Operation 07.
- Code is `src/benny.js`. Save schema is 8 (`S.benny`); older saves upgrade by themselves. Source from before this: `src/game.src.pre_benny.html`.
- Test: `node test_benny.js <index.html> <screenshot folder> [phone]`.

## Will, the scout (2026-12-26)
- Will is picking an Authority-locked locker beside the Roof Garden Kitchen in Vesper City. Once Benny is aboard, the hint bar points there; Will can also be met first.
- The lock: five pins stay up only in the right order, and a wrong one drops them all. After three drops the known pins get chalk numbers. No timer.
- The locker holds the kitchen's grow lamps and an Authority cash tin. Giving it all away: Folk Hero +7. Keeping the tin: Folk Hero +3, 40 credits, Heat +6. Then Will offers to join.
- Aboard, Will scouts every city. The Map button (or M) opens a picture of the city with useful things chalked on it: crates still worth opening, what the kitchen needs, crew not yet aboard, and a wide circle round any hidden ship part. Tap the map or a line and Nova walks there; no route is drawn.
- Each landing also leaves one small stash (1 or 2 of one good) somewhere in the city.
- Not built: pay, skiing, lock picking elsewhere, and Operation 08.
- Code is `src/will.js`. Save schema was 9 here (`S.will`; now 13, see Phase 3); older saves upgrade by themselves. Source from before this: `src/game.src.pre_will.html`.
- Test: `node test_will.js <index.html> <screenshot folder> [phone]`.

## Zev and his songs (2026-12-26)
- Zev is arguing with a clerk in Halfway Station's Star Market: one person playing is loitering, two are a registered ensemble. Once Will is aboard, the hint bar points there; Zev can also be met first.
- The duet: notes slide to a ring, and Nova taps an empty fuel can on the beat (button, lane or Space). 9 of 14 is enough. It can be read by eye with the sound off, the easy escape setting widens the timing, and after two misses Nova can nod along instead.
- The encore: loud gives Folk Hero +7 and Heat +5, quiet gives Folk Hero +3 and 20 credits. Then Zev offers to join.
- Aboard, he walks behind Nova (also behind Big Jon, in single file) or waits by the landing pad.
- Songs, each once a day, from the Songs button, the J key (hold either for the last song again) or the ship. Distraction Song: troopers within 640 stop for 10 seconds and a chase ends; Zev must be walking with Nova. Fuel Song: the next hop takes 1 less fuel. Colony Hymn: the next gift to a kitchen or colony earns double Folk Hero. The last two wait until used.
- All tunes are original, played by Web Audio in the low and middle range. The background pad dips while a song plays.
- "Veyra" is still a provisional name, and the story jokes about it changing.
- Not built: pay, busking for money, songs for beasts or broadcasts.
- Code is `src/zev.js`; following is shared in `src/jon.js` (`followNova`). Save schema was 10 here (`S.zev`; now 13, see Phase 3); older saves upgrade by themselves. Source from before this: `src/game.src.pre_zev.html`.
- Sprites: `src/render_zev.js` renders walk, idle and play from `characters/zev/zev_v1_wearing_veyra.glb`. Colours of the instrument and trousers are lifted a little so they read at street size.
- Test: `node test_zev.js <index.html> <screenshot folder> <phone|desk> <meet|songs>`.

## Lady Maren, navigator and engineer (2026-12-26)
- She is mending the landing beacon on Rimefall, on the road just east of the landing field. The Authority turned its star chart so ships drift toward a cutter. Once Zev is aboard, the hint bar points there; she can also be met first.
- The chart puzzle: one drawing of the sky cut into three rings, 8 positions each. The outer ring drags the middle one, the middle drags the inner. Turn with the buttons or by tapping either side of a ring. No timer. Maren pins the outer ring after 18 turns and the middle after 32; the easy escape setting starts with the outer pinned.
- Then a choice: tell every ship (Folk Hero +7, Heat +5) or a few pilots (Folk Hero +3, up to 4 fuel). She offers to join either way.
- Aboard, she minds the ship, and the system map offers lanes for each hop. Open: as before. Quiet: no raiders, half the patrols, 1 more fuel. Short: starts a little over half way there, with a certain patrol.
- Ship parts wear out 3 landings later than before. Bluffing a patrol works without upgraded comms (7 in 10), or 9 in 10 with them; it was 6 in 10.
- With her, all six crew from the archive are in the game.
- Not built: pay, and her part in the ice expedition.
- Code is `src/maren.js`. Save schema is 11 (`S.maren`); older saves upgrade by themselves. Source from before this: `src/game.src.pre_maren.html`.
- Test: `node test_maren.js <index.html> <screenshot folder> <phone|desk>`.

## Crew loyalty (2026-12-26)
- Each of the five who join (Big Jon, Benny, Will, Zev, Lady Maren) has a loyalty from 0 to 100, starting at 60. Nova's choices move it, each kind of choice counts once a day, and only a mess left lying aboard wears it down by itself (see "Gimbal at work"). The table of likes and dislikes is `CREW[..].care` in `src/loyalty.js`; the hooks are the `feel('...')` calls.
- A small notice at the top of the screen names what happened and who is pleased or not. The crew page (Merry Lark, or Menu) shows portraits, a bar, likes and dislikes, and the last three reasons.
- At 25 or less they ask for a word. Listening gives +10; standing by the choice gives nothing. Loyalty is held at 1 until that talk has happened, so nobody leaves without warning.
- At 0 they leave: their benefits stop, they take up to 4 crates, and they leave a clue (a worn part's place, then a cloak part's, then a good price). They wait in their home city, and one task each brings them back at 55.
- At 90 they say thank you once, with up to 3 crates.
- Not built: pay, food stores and hunger, mutiny, full personal quests, and crew who dislike each other. The pod recruit (Orla Venn) has no loyalty.
- Code is `src/loyalty.js`. Save schema was 12 here (`S.loyal`; now 13, see Phase 3); older saves upgrade by themselves, and crew already aboard start at 60. Source from before this: `src/game.src.pre_loyalty.html`.
- Test: `node test_loyalty.js <index.html> <screenshot folder> <phone|desk>`.
- Passed 2026-12-26: loyalty on both sizes, and the Jon, Benny, Will, Zev, Maren, townspeople (Rimefall), ship, disguise, Mosswater, flight, save upgrade and full game tests. Not tried on a real phone. The street mugger test was not rerun.

## Phase 3: Stasis Pods and Liberation (2026-12-26)
- The story: six people signed Hollow Rock's charter. The Authority froze five and sold the pods for scrap; Mother Ansel, the sixth, hid. Five of six awake make the charter law again, so Nova needs any four of the five pods. The fifth can be fetched later.
- The signers go by their trades: the Baker (Mosswater), the Well Digger (Rimefall), the Lamplighter (Cindergate), the Bell Ringer (Vesper City) and the Surveyor (Halfway Station).
- Each pod stands on its city's map, used as a bench, a shelf, a drinks cooler, a sculpture or lost property. Each has at least two ways to get it, plus one from a crew member. A pod takes the space of 3 cargo.
- They wake at the Food Cupboard, with something they would get up for. The clue is on the pod's plate, and a wrong pick can be tried again. Each tells Nova one fact.
- The signing: Warden Kess lands with patrols. Nova fetches four signers and walks them to the Food Cupboard. They follow in a line, and a longer line is noticed from further off. Being stopped sends the last in line home; nothing is lost for good and there is no timer.
- The standoff: Kess makes three claims, and the facts from the signers answer them. A wrong answer costs 4 Heat and a signer gives the right one.
- Prosperity and Oppression are worked out from what has been done, not saved (`meters()`). Free means at least 80 and under 20, as in the archive.
- The Hollow Rock News has three front pages: Heat 40 or more, Folk Hero 60 or more, or neither. Then the game goes on.
- Afterwards Hollow Rock has no patrols or muggers, free hull repairs, one free tank of fuel a day, flags on the houses, a closed Tithe Office, and the signers living in town.
- Not built: the other colonies' liberations, and the end of the whole story. Director Voss is only mentioned.
- Code is `src/liberty.js`. Save schema is 13 (`S.lib`); older saves upgrade by themselves. Source from before this: `src/game.src.pre_liberty.html`. Art: `art/story/`.
- Test: `node test_liberty.js <index.html> <screenshot folder> <phone|desk> <pods|sign>`. `sim_escort.js` plays the escort six times with live patrols: a walker who ignores the troopers needs about 90 to 160 seconds and is stopped 0 to 3 times.
- Passed 2026-12-26: both halves on both sizes, and the loyalty, Jon's crew, Benny, Will, Zev (meeting), Maren, townspeople (Hollow Rock), ship, disguise, flight, save upgrade and full game tests. Not tried on a real phone. Not rerun: Mosswater aid, Zev's songs, Jon's first meeting and the street mugger test.

## Walk-in interiors (2026-12-26)
- Every building in the six walkable cities (67 rooms) and the Merry Lark are now painted rooms Nova walks around in. Tap a building or press E at its door to go in; walk out of the bottom door, or use the button, to leave. At Brasshaven he can board the ship from the docks.
- A room belongs to its city: the same floor plan per kind of shop, painted for desert, jungle, ice, industrial, neon or station. The counter (or the person beside it) opens the same shop window as before. Other furniture can be looked at, and some of it works: jukebox (music on or off), hotel stairs (bed), changing booth (wardrobe), school books (Codex).
- Shopkeepers stand inside, with a customer on most days.
- Merry Lark: cockpit (controls, system map), music nook (tapes, Zev's songs, wardrobe trunk), cargo hold (shows the crates and Stasis Pods really aboard), sickbay (1 Medicine mends a bruise), galley, brig, bunks (sleep ends the day, like the hotel), engine room (ship bays). Crew who have joined stand in their own rooms, and Gimbal floats after Nova with something to say in each one. The deck hatch in the hub is the way out.
- **Asleep in his bunk (2026-12-30, SWoWanders's idea).** "Turn in for the night" shows Nova in the bunk that was tapped, top or bottom, under the quilt with his eyes closed, breathing, with Zs rising, for 5 seconds. A tap or a key wakes him early; the day turns and the game saves when he wakes. Walking up and using the button picks the bottom bunk, and once Orla is aboard the top one is hers. Hotels still go straight to the next day, because their paintings have no bed. Code: `src/sleep.js`. Pictures: `art/sleep`, made without an image model by `python3 src/sleep_art.py . <work folder>` from the ship painting and a head drawn after his model sheet. Test: `node src/test_sleep.js index.html <shots> <phone|desk>`.
- Ship plan: SWoWanders's round interior plan (cockpit, cargo, kitchen, bunks, engine, repair) combined with the archive's sickbay, brig and music nook, fitted inside the rocket hull around a round hub.
- Menu, "Walk inside buildings: off" goes back to opening the shop windows straight from the street. If a painting cannot load, the window opens instead.
- Time stands still outside while Nova is in a room. Saves keep the street door, so Continue starts outside. No save change (schema stayed at 13).
- Code is `src/rooms.js` (scene `room`): `ROOM_PLAN` holds the furniture boxes, `LOOK` and `SHIP_LOOK` the actions and lines. Art is `art/rooms/<city>_<building>.webp` and `ship.webp`; the plans they were painted over come from `art/prep/room_layout.py`. Gimbal's sprites are `sprites/gimbal_idle.webp` (48 frames, 8 directions), made by `src/render_gimbal.js` and `src/pack_gimbal.py`.
- Tests: `node src/test_rooms.js <html> <shots> <desk|phone> <city|ship> [city,city]`. Older tests switch walk-in rooms off, because they open the windows directly.
- Not built: Orla Venn has no sprite yet, so she is only mentioned aboard. Crew stand in one place. Homes cannot be entered.

## Mosswater's story: the river that was turned down (2026-12-26)
Mosswater is the second town that can be freed. It starts after the River Kitchen aid (6 Fuel, 4 Parts) and can be played before or after Hollow Rock's ending.
- **Phase 2, the gates.** The Tithe Office bills the town for its river, then shuts it off with an iron gate. Town water drops and dulls. The Lock Keeper at the gate needs 4 Parts and 4 Medicine, then Nova turns three wheels: red fills the gauge pool and moss beds, blue empties the gauge into the town pools, yellow tips the moss beds into the town pools. Start 1/1/0, goal 1/4/5. If the gauge reaches 3 the turn is undone and Heat rises by 2. "Ask the Lock Keeper" always gives the next right move.
- **Phase 3, the night run.** Six jars of living moss go down the river in a rowing boat. Steer with A/D or a held finger, slow down with S, hurry with W. Logs, rocks, turtles and buoys cost a jar; a lamp that stays on the boat costs a jar and 2 Heat; lily beds hide a slow boat. At least 3 jars must arrive. After two failed runs the Ferryman offers to row it for Nova. About 67 seconds at normal speed.
- **Choices.** Warning the Tithe clerk costs 5 Heat, means one patrol launch fewer and changes how he turns up later. Who sits in front changes the run: Gimbal warns of launches, Big Jon fends off two bumps, Benny packs two more jars, Will makes lamps slower to catch the boat, Zev can put the lamps out once, Lady Maren makes the boat turn faster.
- **Free Mosswater.** The river rises and the Tithe Office floats off its hill with the clerk in it; it can be visited on the river from the south bank. No patrols or muggers, free hull repairs, 2 Medicine a day from the Lock Keeper, lanterns on the water, a newspaper (The Mosswater Drip) and two Codex pages.
- People are named by trade (the Lock Keeper, the Ferryman, the clerk, the cook). The two new street characters are recoloured from the jungle townspeople, so they have the same quality of walk.
- Save schema 14 adds `S.river`; older saves upgrade by themselves.
- Code is `src/moss.js` (scene `boat` for the run). Art is in `art/story/`; the painted originals are in `art/packs/mosswater_story.zip` of the project, cut by `art/prep/moss_art.py <originals> <game folder> <model sheets>`.
- Tests: `node src/test_river.js <html> <shots> <desk|phone> <story|run|bows|will|maren|jon|benny|zev>`. The run is played by a simple automatic rower.
- Not built: Stasis Pods in Mosswater (Hollow Rock has them), and stories for Cindergate, Vesper City and Halfway Station. Not checked: a real phone, sound by ear.

## Rimefall's story: the town kept warm by a shipwreck (2026-12-26)
Rimefall is the third town that can be freed. It starts after the Glasshouse aid (8 Food, 3 Medicine) and does not depend on the other two endings.
- **What happened.** The survey ship that founded Rimefall froze into the lake, and her heart has heated the town ever since. The Tithe Office takes the heart as payment owed, and the town goes cold (blue light, falling snow, dark portholes in the old ship).
- **Phase 2, the heat pipes.** The Boiler Keeper, on the south shore beside the ship, needs 5 Parts and 3 Medicine. Then 20 pipes are turned so that one stove warms the Glasshouse, School, Clinic and Homes and leaves the Tithe Office cold. Three pipes are frozen until a pipe beside them is warm. "Ask the Boiler Keeper" always points at a pipe that is turned the wrong way. Turns are saved.
- **Phase 3, the whiteout.** The Sledge Driver, at the east end of Aurora Row, lends Nova skis. Two huts north, then the Authority's depot, then home with the heart. Ski with WASD or a held finger; Space, or a finger close to Nova, goes gently. Warmth runs down, faster in gusts, when the snow closes in and the compass wanders. Lamps in the huts show through the snow. Huts refill warmth and are checkpoints. Thin ice cracks only under speed, crevasses and rocks cost warmth, snowmobile patrols cost warmth and 3 Heat, a sleeping beast warms anyone who stands close, and old sledges hold a Fuel cell. A straight run is about 50 seconds each way. After two failed tries the Sledge Driver offers to go.
- **Choices.** At the depot Nova can take only Rimefall's heart, or also post the other eleven home (Folk Hero +10, Heat +5, a colder start for the way back, a different newspaper). The helper changes the run: Gimbal warns of ice, cracks and engines, Big Jon carries so the heart does not slow Nova, Benny's soup slows the cold, Will's wax adds speed, Zev has one flare that clears the snow, Lady Maren keeps the compass true.
- **Free Rimefall.** The ship wakes, and the overflow melts the ice under the Tithe Office, which sinks to its roof in a hot spring and becomes the public baths. No patrols or muggers, free hull repairs, 2 Food a day from the gardener, steam and aurora light, a newspaper (The Rimefall Flake) and two Codex pages.
- People go by trade (the Boiler Keeper, the Sledge Driver, the gardener, the clerk). The two new street characters are recoloured from the ice townspeople. Nova on skis is a new pose set: rendered from the 3D model in 8 directions with 20 frames each, then repainted.
- Save schema 15 adds `S.thaw`; older saves upgrade by themselves.
- Code is `src/thaw.js` (scene `ski` for the run). The painted originals are in `art/packs/rimefall_story.zip` of the project, cut by `src/thaw_art.py <originals> <game folder> <model sheets>`. The ski poses and packing scripts are in `characters/nova/ski/`.
- Tests: `node src/test_thaw.js <html> <shots> <desk|phone> <story|look|sim>`. `sim` skis the whole run 24 times with a simple automatic skier and no drawing.
- Not built: the archive's full 45 to 75 minute expedition (this is a short version), Stasis Pods in Rimefall. Not checked: a real phone, sound by ear.

## Cindergate's story: the town that lost its Sunday (2026-12-26)
Cindergate is the fourth town that can be freed. It starts after the Soup Hall aid (6 Food, 5 Medicine) and does not depend on the other endings.
- **What happened.** The city used to stop work once a week, when the Sunday Bell rang. The Citadel billed the town for the lost hours and took the bell's clapper as payment. It has gone from Saturday to Monday for eleven years, and everybody is asleep on their feet (red haze, drifting soot).
- **Phase 2, under the Citadel.** The Tunneller, by the old shaft on Soot Row, needs 3 Fuel and 4 Parts. Then come three dug-out rooms of ore carts, in the way of a warehouse puzzle: push a cart onto every round plate and the next gate opens. Room three adds a square plate that holds an iron gate open. Hints are worked out live from wherever the carts are, and say so when a cart is stuck for good. Every push can be taken back. Finished rooms are saved; a half-finished room starts again. In the strongroom the clapper turns out to have been melted down into a paperweight, but the wooden pattern is still there.
- **Phase 3, the Foundry Games.** The only day anyone may forge "anything you like". Nova plays three rounds of about 40 seconds, hammering and pulling the bellows chain in time with the hall (D or right arrow, A or left arrow; right and left half of a touch screen). Good timing keeps the iron hot, misses cool it. The Overseer cheats: steam hides the marks, and round three speeds up. A lost round restarts that round only. After two lost rounds the Bell Founder offers to do it. "Foundry Games" is an Operation title from the archive; this is a short version made for Cindergate.
- **Choices.** The helper changes the Games: Gimbal gives more time, Big Jon makes misses cheaper, Benny has one soup, Will sees the steam coming, Zev rewards long runs, Lady Maren stops the speeding up. The prize is one day off for one person, which Nova can make out to a person called Cindergate (Folk Hero +10, Heat +5), or a purse of 900 credits. The newspaper changes.
- **Free Cindergate.** The bell rings, the furnaces go out, and nobody in the Citadel knows who is allowed to end a Sunday. The Citadel gets deck chairs, washing and a kite, the eyes on the billboards close, there are picnics and a bandstand. No patrols or muggers, free hull repairs, 2 Parts a day, a newspaper (The Cindergate Clinker) and two Codex pages.
- People go by trade (the Tunneller, the Bell Founder, the Overseer, the cook). The two new street characters are recoloured from the painted industrial townspeople. Nova's hammer blow and chain pull are new poses: 20 frames each from the 3D model, then repainted (`characters/nova/forge/`).
- Save schema 16 adds `S.forge`; older saves upgrade by themselves.
- Code is `src/forge.js` (scenes `dig` and `forge`). The painted originals are in `art/packs/cindergate_story.zip` of the project, cut by `src/forge_art.py <originals> <game folder> <model sheets>` with the face boxes in `src/forge_faces.json`.
- Tests: `node src/test_forge.js <html> <shots> <desk|phone> <story|sim>`. `sim` plays the Games 720 times without drawing, with every helper and four kinds of player: careful and fair timing always win, a shaky beginner wins about 6 to 10 rounds in 10, and somebody pressing at random loses.
- Not built: Stasis Pods in Cindergate. Not checked: a real phone, sound by ear, how the timing feels with Bluetooth headphones (they delay sound).

## Vesper City's story: the town that lost its dark (2026-12-26)
Vesper City is the fifth town that can be freed. It starts after the Roof Garden Kitchen aid (6 Food, 4 Fuel) and does not depend on the other endings.
- **What happened.** The city is named after the evening star, and nobody in it has seen a star for forty years. The Tithe Office sent a bill for looking at the sky, nobody could pay, and the sky was rented out as one enormous advert. SALE ENDS SOON lies across every street, and the tomatoes cannot sleep.
- **Phase 2, the Sky Office.** The Astronomer, outside the Observatory School, needs 3 Medicine and 4 Parts. Then come three floors where one step is one turn: sweeper robots, turning lamps and ceiling lights all move after Nova does, always the same way, and he must not end a turn in the light. Squares with a dotted edge will be lit next turn. Being seen only sends him back to the lift. Every turn can be taken back, and the Hint button works out the quickest way from wherever he stands (18, 23 and 35 turns from the start). Finished floors are saved. At the top there is no off switch, but there is a cartridge slot.
- **Phase 3, the moth.** The oldest machine in the Upper Arcade is plugged into the sky, and the player is a moth, drawn in lines of light like an old vector arcade game, that eats the advert. Behind every bite there is a little of the real night. Three rounds of about 15 to 50 seconds: the sale (price tags that halve when dusted, down to FREE), the moon (bug lamps that pull, and a rolled newspaper), and the eye (a stare that has to be sidestepped, and a pencil that draws the advert back in). WASD or arrows, or hold and drag; space or the Dust button. A lost round restarts that round only. After two lost rounds the Arcade Keeper offers to play.
- **Choices.** The helper changes the arcade game: Gimbal adds a wing, Big Jon doubles the reach of the dust, Benny's crumbs grow a wing back, Will gives earlier warnings, Zev slows the prices, Lady Maren weakens the lamps. The sky must have a tenant, by the rules: Nova can sign for Everybody (Folk Hero +10, Heat +5), or let one very small corner to an advert for 900 credits. The newspaper changes.
- **Free Vesper City.** It is night at last: lanterns, night flowers, fireflies, stars lying in the canal, dark billboards with a sleeping moon, and the Tithe Office on its own roof with six telescopes. No patrols or muggers, free hull repairs, 2 Medicine a day, a newspaper (The Vesper Flicker, a provisional title) and two Codex pages.
- People go by trade (the Astronomer, the Arcade Keeper, the cook). The two new street characters are recoloured from the painted neon townspeople.
- Save schema 17 adds `S.dark`; older saves upgrade by themselves.
- Code is `src/dark.js` (scenes `sky` and `moth`). The painted originals are in `art/packs/vesper_story.zip` of the project, cut by `src/dark_art.py <originals> <game folder> <model sheets>` with the face boxes in `src/dark_faces.json`.
- Tests: `node src/test_dark.js <html> <shots> <desk|phone> <story|sim>`. `sim` plays the arcade game without drawing, with every helper and four kinds of player: a careful one and a fair one always win, a slow beginner wins about 5 to 8 rounds in 8, and somebody steering at random loses.
- Not built: Stasis Pods in Vesper City. Not checked: a real phone, sound by ear.

## Halfway Station's story: the town with a parking ticket (2026-12-26)
Halfway Station is the sixth and last town that can be freed. It starts after the Hydro Galley aid (6 Food, 5 Parts) and does not depend on the other endings.
- **What happened.** Six ships stopped here for one night, forty years ago, each one to help the one before. In the morning there was a parking ticket for two credits, and a wheel clamp. Nobody has been allowed to leave since. The cook's daughter packs a suitcase every birthday.
- **Phase 2, the outside.** The Salvage Diver, by the Salvage Bay, needs 4 Parts and 3 Fuel. Then come three decks of the outer hull without gravity: one push floats Nova in a straight line until a vent, a dish or a crate stops him. He has to float across three yellow clamp pins on each deck and get back to the hatch. Bumped crates float off too. Floating off the edge only means that the Diver fetches him. Every push can be taken back, and the Hint button works out the shortest way from wherever he is (8, 12 and 13 pushes from the start). Finished decks are saved.
- **Phase 3, the names and the drive.** The engines only start when they are called by their old names. The Registrar, by the School, has a flight recorder on which a calm voice reads them out. Then the player flies the whole city out of the car park, in three stretches of about 30 to 35 seconds: rows of parked ships (and one backing out without looking), toll barriers whose lanes take turns (a barrier stays up while the city is under it), and open space with drifting rocks and clamps that snap from one side. The city is long and slow to turn, and there is soup on the stove: hard turns slop it, bumps slop a lot, and an empty pot ends the stretch. A or D, or hold the left or right side of the screen; both, or W, to go faster. A lost try restarts that stretch, and each of the first three makes bumps spill a little less. After two the Registrar offers to drive.
- **Choices.** The helper changes the drive: Gimbal holds the lid on, Big Jon stops the first knock of each stretch, Benny tops the pot up halfway, Will gives earlier warnings, Zev slows the rocks, Lady Maren makes the city turn quicker. Then the keys need an owner on a form: Nova can write "whoever needs it" (Folk Hero +10, Heat +5), or sell the Authority one parking bay back, meter and all, for 900 credits. The newspaper changes.
- **Free Halfway Station.** The city goes once round and comes home, on purpose, and parks across two bays. The Tithe Office was never a ship, so it is in the overflow car park with a ticket on its window. In its place there is a swing carousel called Departures. The clamps are flower beds, the parking meters have birds in them, and torn-up tickets are still coming down. No patrols or muggers, free hull repairs, 2 Fuel a day, a newspaper (The Halfway Drift, a provisional title) and two Codex pages.
- People go by trade (the Salvage Diver, the Registrar, the cook). The two new street characters are recoloured from the painted station townspeople. The six old ships are called Second Thoughts, The Patient Goat, Aunt Philippa, Nobody's Fault, The Long Way Round and Soup of the Day (provisional).
- Save schema 18 adds `S.away`; older saves upgrade by themselves.
- Code is `src/away.js` (scenes `hull` and `away`). The painted originals are in `art/packs/halfway_story.zip` of the project, cut by `src/away_art.py <originals> <game folder> <model sheets>` with the face boxes in `src/away_faces.json`. `src/hull_gen.js` is the search that made the three decks.
- Tests: `node src/test_away.js <http address> <shots> <desk|phone> <story|sim>`. `sim` drives the city without drawing, with every helper and four kinds of driver: a careful one won all of 24 stretches, a fair one 7 or 8 of 8, a slow beginner 2 to 7 of 8, and somebody steering at random none.
- Not built: Stasis Pods on Halfway Station. The carousel does not turn. Not checked: a real phone, sound by ear.

## Vesperhold, part 1: Operation 08, the Drain Lines (2026-12-26)
The first part of Operation 08 (Dome City), a top-down crawl with its structure taken from old party dungeon games and all of its content original. The names locked on 2026-12-19 are used: Corrow, Vesperhold, Governor Selwyn Dray, the Meridian Combine, the Long Dusk, the Hush, the Founding Hymn, Lamplight Hall and the Drain Lines.
- **The call.** Once Will is crew, landing in any town can bring a call from Vesperhold, on Corrow: the dome has been sealed for two months and it has been dusk the whole time. Corrow then appears on the system map and in flight (it is hidden before). It has no Exchange or town to walk; landing puts the Merry Lark on the apron outside the dome.
- **Will is taken.** Will goes down the storm drain to scout, chalking the way, and is caught by Dray's Wardens. Until he is out he does not walk with the crew or count as aboard.
- **The party.** Up to three of Big Jon, Brother Benny, Zev and Lady Maren follow Nova in single file. Jon can lift the scavengers' barricade, Benny mends drones in a shorter pattern and can wake the Speaking Panel without a power cell, Zev can play the scavengers a tune, and Lady Maren draws a map of what has been seen (Map button or M).
- **The crawl.** A 30 by 14 tile map: tap a tile or use WASD or the arrows to walk, E, Space or the yellow button to act. What has never been seen is black. Warmth runs down (faster in cold water) and steam vents fill it; at zero the crew climbs out and keeps everything found and opened. Three rogue drones patrol: touching one costs Warmth and pushes Nova back, and standing beside one lets him mend it by copying a wire pattern (or switch it off after two misses). The first one mended follows and lights the way further.
- **Things to find.** A power cell in the cold water, Will's chalk marks, a Speaking Panel with a riddle (a wrong answer shuts it until the next day) that opens an emergency cupboard with 2 Medicine, Will's satchel and notebook, the Valve Key, and the ladder up. The scavenger Nell Culvert lets the crew past her barricade for Jon's strength, Zev's tune, 30 credits or 2 Food, and points out a loose grate into a long, cold flooded bypass that is always free, so nobody can get stuck.
- **Lamplight Hall.** Hester Wick, who runs the soup kitchen, explains the Long Dusk, the Hush, the Cold Vault under the Lantern Spire and the three lost verses of the Founding Hymn. She smuggles Will out in the Spire's laundry cart. That ends part 1: Folk Hero +5, four Codex pages, and the Hall stays open from the apron.
- **Not built yet:** the Glass Orchard, the Pump Cathedral (its sluice gate is there and says so), the Bell Archive, the Lantern Spire, the Cold Vault, Marshal Brann, the Founding Hymn and Dray's ending. Freeing Will at the end of part 1 is a stand-in until the Spire is built. Vesperhold cannot be freed yet and has no trade.
- Names that are Claude's and provisional: Nell Culvert, Hester Wick, the Speaking Panels, the Harbour Bell.
- Save schema 19 added `S.dome` (and Corrow's price row); older saves upgrade by themselves.
- Code is `src/dome.js` (scenes `apron` and `drain`). The painted originals (the dome, the Hall, a tile sheet and a sheet of things) are in `art/packs/dome_story.zip` of the project, cut by `src/dome_art.py <originals> <game folder>`. Four OpenArt pictures.
- Tests: `node src/test_dome.js <http address> <shots> <desk|phone>` plays part 1 from the call to the Hall, with a cold retreat, a mended drone, a reload in the drains and the ending. On the accelerated test path at phone size the crawl ran at 60 frames a second. Not checked: a real phone, sound by ear, a player new to the game.

## Vesperhold, part 2: the Glass Orchard (2026-12-27)
The second site of Operation 08, opened from Lamplight Hall once part 1 is done. All its pictures are reused from earlier sets (no new paintings): frozen trees, bushes, ice and braziers from Rimefall, thawed trees, bushes, ferns and paths from Mosswater, the Tithe trooper outfit for Dray's Wardens and a mended drone for the Gardener.
- **Getting there.** Hester Wick explains the Orchard when asked. "Up to the Glass Orchard" in the Hall picks up to three crew, now including Will. Will makes the Wardens see one tile less and talks the first one who spots Nova round, once per visit. Big Jon keeps the seedling warm, Brother Benny mends the Gardener, Zev learns the verse's tune, Lady Maren draws the map.
- **The crawl.** A 28 by 16 map of three glasshouses and a long walk below them, all walls glass. Three heat lamps: the first melts the ice in the doorway to the middle house, the second the doorway to the east house, and with all three lit the frost slides off the Mother Tree's glass. Lit lamps thaw the plants around them, warm whoever stands beside them, and light the dark.
- **Wardens.** Three Wardens walk set routes with lanterns, and the tiles they can see are lit yellow. They see up to four tiles ahead in a widening cone, straight through glass but not through beds, trees, ice or lamps. Being seen means being walked politely back to the Hall, Heat +2; lit lamps and everything else stay done.
- **The Gardener.** An old gardening machine asks for the founders' last apple seedling, carried from the middle house to its nursery bed once that house's lamp is lit (Warmth runs down faster while Nova carries it, unless Big Jon does). It gives its Bell Archive keycard for that, or at once if Brother Benny mends its back. Once all three lamps are lit it gives up to 3 Food.
- **The first verse.** The verse of the Founding Hymn cut into the glass is original: "Where the sea runs grey and the wind runs long...". With Zev in the party the tune is kept as well as the words (`S.dome.orch.tune`), for the seal later. Folk Hero +3 and two Codex pages; Hester reads it out in the Hall.
- **Not built yet:** the Pump Cathedral, the Bell Archive (the keycard is ready for it), the Lantern Spire, the Cold Vault, Marshal Brann, the rest of the Hymn and the ending. Without Zev there is not yet any later way to learn the tune.
- The Gardener, its keycard, the Mother Tree and the verse's words are Claude's and provisional.
- Save schema 20 added `S.dome.orch`; older saves upgrade by themselves. The crawl engine in `src/dome.js` now runs either map (`crawlStart('drain')` or `crawlStart('orch')`).
- Tests: `node src/test_orchard.js <http address> <shots> <desk|phone>` plays the Orchard from Hester's directions to the verse, with Will's one pass, being walked out, the seedling, the keycard, the fruit and a reload. 60 frames a second on the accelerated test path at phone size. Not checked: a real phone, sound by ear, how hard the Wardens feel to a new player.

## Vesperhold, part 3: the Pump Cathedral (2026-12-27)
The third site of Operation 08. Like the Orchard it uses only reused art: the Drain Lines tiles, vents, lanterns and drones, with the valve wheels, flooded doors, organ pipes and spares cupboard drawn in code.
- **Getting there.** Once Will is out (part 1 done), the Valve Key opens the sluice at the east end of the Drain Lines, and the apron then offers "Through the sluice to the Pump Cathedral" directly. The sluice no longer says "later build".
- **The crawl.** A 24 by 12 map: three pump halls in a row and the organ loft. Each hall's way on is a doorway full of black water with a brass plate naming its valve wheel. Opening wheel I drains the door into the second hall, II the door into the third, III the door into the loft. Shutting a wheel floods its door again (stand in it and Warmth drops 30). Two pump drones patrol and are mended or switched off the same way as in the drains. Steam vents and cold shallow water as before.
- **The organ.** It sounds only with I and II open and III shut, and says so on its gauge. Wheel III stands in the wall between the third hall and the loft, so the trick is to open it, walk through, and shut it again from the loft side (46 moves at best, found by a search over every tile and wheel setting). The organ then plays the second verse by itself, with the words cut into its biggest pipe (original: "When the dark comes down and the cold comes in..."). Zev in the party keeps the tune (`S.dome.pump.tune`). Folk Hero +3. A spares cupboard behind the organ holds up to 3 Parts, and a service ladder goes up to Lamplight Hall.
- Either verse can be found first. The note lists whichever of the Orchard and the Cathedral are still to do.
- **Not built yet:** the Bell Archive (the Gardener's keycard is ready for it), the Lantern Spire, the Cold Vault, Marshal Brann, the seal and the ending.
- Save schema 21 added `S.dome.pump`; older saves upgrade by themselves. `crawlStart('pump')` runs the map in `src/dome.js`.
- Tests: `node src/test_pump.js <http address> <shots> <desk|phone>` goes from the drains through the sluice, opens the three wheels, reads the gauge, empties the cupboard, shuts III from the loft, hears the verse, climbs to the Hall and reloads. `test_dome.js` and `test_orchard.js` were brought up to date. Not checked: a real phone, sound by ear.

## Vesperhold, parts 4 and 5: the Bell Archive, the Lantern Spire and the ending (2026-12-27)
Operation 08 can now be played to its end, and Vesperhold freed. Again only reused art: Vesper City's office tiles, desks, cabinets, switches and doors for the Archive, the Tithe trooper portrait for Marshal Brann, and the dome and Hall paintings (the dome brightened by code for the morning).
- **The Bell Archive** (from Lamplight Hall, once the Gardener's keycard is in hand). A 24 by 14 map. The keycard opens the staff door. Three loudspeakers play the Hush: near one (purple rings) Wits run down, and at nothing Nova nods off and wakes by the door with everything kept. Zev halves that. A wall switch silences each speaker. Three index cards point to one of six cabinets (Anchor, Wave, Lamp, Bell, Fish, Star); wrong ones only hold oddments. The Bell cabinet has the founders' wax cylinder, and the player in the long room plays it once its speaker is off (or with Zev humming over it): the bell, a crowd singing, and the third verse (original: "So we sang it out where the harbour lay..."). Folk Hero +3.
- **Marshal Brann** waits at the staff door on the way out. Playing him the cylinder makes him an ally (his mother sang it; Folk Hero +2). Running for it costs Heat +8 and shuts the Spire's front door.
- **The Lantern Spire.** From the Hall once all three verses are found. With Brann as an ally he walks the crew in; Hester's laundry cart always works too. At the top, the seal's console: Zev plays the whole Hymn into the Hush transmitter if he is aboard and heard at least one verse played, or Nova radios the Hall and the Pump Cathedral's organ plays it while the Hall sings. So the ending can always be reached.
- **The Cold Vault.** Governor Dray is signing the vault and its sleeping founders over to the Meridian Combine. Nova either wakes the founders (Folk Hero +12) or brings the city down to see (Folk Hero +10). Either way Dray loses, the dome opens and the sun comes up; 250 credits from the city. Brann keeps the contract if he is an ally.
- **After:** the apron and the Hall show the morning, and the note has nothing left for Vesperhold. The crew loyalty notice for freeing a town now reads "A town set free" (it said "Hollow Rock is free" for every town).
- **Not built:** Vesperhold as a walkable town, an Exchange or trade there, a newspaper, Stasis Pods, and any lasting change to other worlds. Dray, the Combine and Brann appear only in pages, not as walking characters.
- Claude's provisional names and words: the verses, the cabinets and cards, the founders' wake, Nell Culvert, Hester Wick, the Gardener.
- Save schema 22 adds `S.dome.arch` and `S.dome.end`, and the city state `free`; older saves upgrade by themselves. Code: `crawlStart('arch')` and the `sp*` pages in `src/dome.js`.
- Tests: `node src/test_archive.js <http address> <shots> <desk|phone>` plays the Archive (door, a nap in the Hush, switches, a card, a wrong cabinet, the cylinder), Brann, the Spire, the seal, the Vault and the morning, then reloads. All the Vesperhold tests and the older story, save, opening and main tests passed on this build (`test_game.js` lost its save once on a `file://` reload, as noted under "Saves in the automatic tests", and passed on the next run). Not checked: a real phone, sound by ear.

## Gimbal at work: minor repairs, chores and his brain plate (2026-12-28)
SWoWanders's idea: click Gimbal, and he asks in beeps what he can do for you.
- **Talking to him.** Aboard the Merry Lark, tap Gimbal (or press E with nothing else in reach). He chirps, the words are shown beside it, and there are four choices: chat, minor repairs, ship chores, and open his brain plate. The ship's plain window has a button for him too.
- **Minor repairs.** A small fault turns up every 3 days (every 2 if two or more chores are well overdue), at most 4 at a time. It sparks, steams or drips in its own room under a warning sign, and stands in the list of things to do. With nobody on it for 4 days it becomes a breakdown: engine, shield, scanner or comms loses a part (the same hunt as "Ship bays" above, still never two at once), or the hull loses 20%, or up to 3 fuel is lost, though never the last hop. While Hollow Rock is in its first phase nothing breaks this way.
- **Who mends.** Gimbal does it for free and starts at 80 seconds a job. Lady Maren (140 seconds) and Brother Benny (200 seconds) can do it too, for 1 Parts each time, and walk over to the fault. Give them one while Gimbal is busy with another.
- **Chores and mess.** Sweeping, dishes, laundry, cockpit dust and bunks each come due every 2 to 4 days, and the mess lies about the ship until it is done: a small pile when due, a big one 2 days later, out of hand after 4. Tap a pile to send Gimbal, and it shrinks while he works. A clean ship breaks less often, and when nothing is due Jon, Benny and Maren are pleased.
- **Morale.** From the second stage on, each kind of mess costs loyalty every day (SWoWanders, 2026-12-28): dishes bother Benny and Jon, laundry Zev, Will and Maren, dirt Maren, Jon and Benny, unmade bunks Zev and Will. The amounts are `dishes`, `laundry`, `dirt` and `beds` in the `care` tables of `src/loyalty.js`. This is the one thing that lowers loyalty without a choice by Nova.
- **Pictures.** `mess_*` and `broke_*` in `art/ship`: three sizes of dishes, laundry and dirt, two of bedding, a cobweb, and one broken part for each of the eight faults. Painted with OpenArt; `art/prep/mess_art.py` cuts them from the sheets in the project's `art/ship_mess/raw` folder.
- **Time.** Work goes on while Nova walks in town or flies, not while a window is open. A day going by is worth 90 seconds of work. Gimbal takes a list, repairs first. He flies to each job, comes back when the list is done and says so; if Nova is in town a small notice says it, and he reports again aboard.
- **Brain plate.** The lid opens on his live brain display, which has five sockets on each half: repairs on the left (80 down to 14 seconds), chores on the right (60 down to 10). Wires cost 25, 50, 90, 150 and 225 credits on each side (half the first prices, SWoWanders, 2026-12-30). Every wire adds rings, lit cells, links and sparks, and makes them faster. His faulty left eye is not something that can be upgraded.
- **Stand-by (2026-12-30).** Under the brain display is a button that puts him on stand-by, for players who want some peace. He flies to his charging pad in the corner before the engine room, closes his eyes and stays there: no following, no remarks, no sounds of his own. New faults still show a silent notice, and a job he is sent to is still done, after which he goes back to the pad. Tap him or the pad to wake him. Saved as `S.gim.rest`; older saves need no upgrade.
- **His own mute and volume.** In the same place. They cover only his sounds (voice, chirps, and his beat in the Cindergate forge), are settings of the device like Sound and Music, and moving the slider also unmutes.
- The pad is `art/ship/pad.webp`, drawn by `node art/prep/gimbal_pad.js .`; its lights and his closed eyes are drawn live in `src/gimbal.js`.
- Code is `src/gimbal.js`; the tables at its top hold the faults, chores, prices and lines. Save schema is 23 (`S.gim`); older saves upgrade by themselves. New pictures: `gimbal_open` and `gimbal_sleepy` in `art/ship`, cut from his model sheet.
- Test: `node src/test_gimbal.js <index.html> <screenshot folder> <desk|phone>`.
- Not built: Orla Venn repairing. Not checked: a real phone.
- **His voice.** 17 recorded robot sounds in `sounds/gimbal`: the ten phrases of one recording, plus seven short pieces cut from them. `VOICE` in `src/gimbal.js` lists which ones belong to each mood (hello, ask, happy, curious, worried, sleepy, story, done, sad, wow, warn, murmur). He picks one at random, never the same twice running, at a slightly different pitch each time. He also murmurs on entering a part of the ship for the first time on a visit, and calls out before launches (Mosswater) and thin ice (Rimefall). The older chirps are kept for the moment before the sounds are unpacked.
- The sounds were sorted by the shape of their pitch, not by ear, so a name may not suit every one. To move a sound, edit `VOICE` and rebuild. To cut again: `python3 src/gimbal_voice.py <robot-noises.wav> .`
- Source: "Robot Noises" by Dekpi, https://freesound.org/people/Dekpi/sounds/403903/, Creative Commons 0 (public domain), checked 2026-12-29.

## Footsteps on snow (2027-01-01)
- In Rimefall, Nova's steps are recorded ones, and the ground decides which: `deep` off the paths, `packed` on the paths and doorsteps, `ice` close to the lake and its river, and `wet` slush on the paths and round the public baths once the town is free. Everywhere else has steps of its own, see the next section.
- 36 short steps in `sounds/snow`, built into the page like Gimbal's voice. They play on the two frames where a foot lands, never the same one twice running, with small changes of pitch and loudness. Code is `src/snow.js` (`snowAt` says what is underfoot, `SNOW_VOL` sets how loud).
- To cut them again: `python3 src/snow_steps.py <folder with the unpacked recordings> .`
- Sources, all Creative Commons 0 (public domain) by their own notes and their pages, checked 2027-01-01: "4 dry snow steps" (https://opengameart.org/content/4-dry-snow-steps) and "9 wet snow steps" (https://opengameart.org/content/9-wet-snow-steps) by Iwan "qubodup" Gabovitch, and "42 Snow and Gravel Footsteps" (https://lpc.opengameart.org/content/42-snow-and-gravel-footsteps), recorded by Corsica_S and cut by Iwan Gabovitch. Two more clips, SnowWalk.zip, name no author; SWoWanders confirmed them as CC0. They are the crisp crunch laid over each `deep` step, because those thuds are too low for a phone's speaker.
- Test: `node src/test_snow.js <http address> <output folder> <desk|phone>`. It also writes a sound file to listen to: the ordinary step, then packed, deep, ice and wet.
- Only Nova's steps sound, as before; muggers, crew and townspeople are silent. Not checked: sound by ear, a real phone.

## Sci-fi sound effects (2027-01-01)
- Recorded sounds for flying (launch, boost, jets, brake, hits, alarms, cutters and raiders, landing), the ship (hatches, hum, bays, cloak, the console), sliding doors in Rimefall, Vesper City and Halfway Station, radios and Speaking Panels, and the special places: the river, the ice, the arcade, the Sky Office, the flying car, Vesperhold. Theremin sparkles go with discoveries, rewards, the cloak and deep space. The sparkle where Nova will walk makes no sound, as SWoWanders asked. Retro computer bleeps belong to the ship's console (when Nova stands beside it), the system map, the arcade machine, the Sky Office and the old starship.
- **Gimbal's voice is untouched.** He uses only `sounds/gimbal`. The console's computer waits while he is speaking, so that nobody takes it for him.
- Code is `src/scifi.js`: `SCI` says which sounds and how loud for each event, `sciPlace` which ones go on in each place. `sci(name)` answers false until the sounds are unpacked; then the older synthesized sound plays. Everything obeys the sound button and stops in a hidden tab.
- The sounds are in `sounds/scifi` (1.5 MB) and are built into the page, which grows by 2 MB. To prepare them again: `python3 src/scifi_sounds.py <folder with the unpacked packs> .` It trims them, makes them equally loud to the ear and closes the loops without a seam.
- Sources, all Creative Commons 0 (public domain): "50 Free SciFi Sound FX" by Black Lodge Games, LLC (its readme); "Sci-Fi Sounds 1.0" by Kenney, kenney.nl (its licence file); "60 CC0 Sci-Fi SFX" by rubberduck (https://opengameart.org/content/60-cc0-sci-fi-sfx); "Theremin Sci-Fi Sparkles" by Zane Little Music (OpenGameArt); `computer-noise.mp3`, author unknown, confirmed as CC0 by SWoWanders. Checked 2027-01-01.
- Chosen by name and by the shape of the sound in a spectrogram, not by ear. To swap one, edit its line in `SCI` and rebuild. The laser sounds are not used yet: nobody fires one.
- Test: `node src/test_scifi.js <http address> <output folder> <desk|phone>`. `desk` also measures loudness and writes a sound file with every effect. Not checked: sound by ear, a real phone.

## Footsteps on every other ground (2027-01-01)
- `groundAt` in `src/snow.js` says what is underfoot, following the painted ground: `stone` (roads, pavers, most rooms), `gravel` (desert, cinders, Mosswater's paths), `grass` (jungle floor), `wood` (Mosswater's decks, bridges and rooms, the Merry Lark), `metal` (Halfway Station, metal bridges and pads, the ship's round hatch), `tile` (rooms in Vesper City and Halfway Station) and `water` (Mosswater's river edges, dry while the river is low). `STEP_VOL` sets how loud each one is. The old synthesized step only plays until the recordings are unpacked.
- 59 short steps in `sounds/steps`, prepared by `python3 src/ground_steps.py <folder with the unpacked footsteps.zip> .`
- **Credits are needed.** The notes inside the pack name its sources, and their Freesound pages (checked 2027-01-01) ask for attribution: footstep-concrete, footstep-wood and footstep-grass by swuing (CC BY 4.0, freesound.org/s/38873, 38876, 38874), "boots on aluminum ladder 01" by Eelke (CC BY 4.0, freesound.org/s/462598), "Water Footsteps" by EminYILDIRIM (CC BY 4.0, freesound.org/s/608663) and "Squeaky footstep" by ceberation (CC BY 3.0, freesound.org/s/235524). The gravel is from "Gravel Footsteps" by Ali_6868, CC0 by the pack's note. The game names them under Menu, Sound credits (`STEP_CREDITS`); keep that page as long as the sounds are used.
- Not used from the pack: dog, mech and bones.
- Test: `node src/test_steps.js <http address> <output folder> <desk|phone>`. It also writes a sound file to listen to. Not checked: sound by ear, a real phone.

## The opening for new players (2026-12-26)
- **One job at a time.** The note under the status bar shows a single next step until Hollow Rock's first phase is complete: sell the Medicine, meet Big Jon, buy Parts, fly to Brasshaven, sell them, buy a little Medicine and then Food and Fuel, fly home, deliver. `nextStep()` in `src/guide.js` works it out from the state of the game, so it also has an answer for a player who is broke, in debt, out of fuel or on another world.
- **Tap the note and Nova walks there** (G on a keyboard). It is the ordinary tap-to-walk with its brief sparkle; no line or leash is drawn. Inside a room it walks him to the counter or the ship's controls.
- **Other jobs wait behind "+2 more"**, which turns yellow when something in the list has changed. Later in the game the note leads with the story of the town Nova is in.
- Windows for trading, the docks and the system map repeat the step in a yellow box and light up the button it means. On narrow phones each good now has its four buttons in one row, so all four goods fit on the screen.
- Tank, Hull, Heat and Folk Hero appear in the status bar when they start to matter.
- The first flight has no patrol or raider, and offers the autopilot first. The first patrol explains the tithe. Muggers are at work from day 1 (they used to wait for day 5 or the first gift, which looked like a fault); the first mugging is slower, says what to press, and takes at most 1 crate if Nova has no credits.
- Loading: the muggers' sheets (7 MB) now come after the title is up, and the title counts all its pictures. On a simulated 20 Mbit line, loaded side by side with the older page, New Game was ready after 7 seconds instead of 10.
- The title hides Continue when there is no save. The menu has How to play.
- No save change (schema stays 18). Source from before this: `src/game.src.pre_opening.html`.
- Tests: `node src/test_opening.js <http address> <shots> <desk|p360|p390>` plays the opening by doing only what the note says. `node src/test_opening_sim.js <http address>` follows the note by numbers through 300 games: all reach phase 2, on day 5 as a rule and day 12 at worst (day 37 at worst when Nova is robbed on a third of his trips).
- Tested in Chrome at phone and desktop sizes, not on a real phone or by somebody new to the game.
- `test_cities.js` reports "halfway cross" and "halfway wet" on the build from before this too.

### Saves in the automatic tests
Chrome under Playwright often drops the whole storage of a page opened as a loose file (`file://`) on a reload, including keys the game never touched (4 of 6 long runs), which looks like a lost save. Over http, as the live link is, every save was kept (8 of 8). So the story tests take an http address: run `python3 -m http.server` in this folder and pass `http://127.0.0.1:8000/index.html`. It is not known whether an ordinary Chrome does the same to somebody who opens the downloaded page from disk; Copy text in the save menu is the safe way to keep a save there.

The rowing test (`test_river.js ... run`) steers in real time and misses about one run in three, on older builds too.

### File count
An artifact version holds at most 512 files. `build_game.py` puts every picture under 24 KB (`SMALL`, raised from 15 KB with Cindergate) inside the page and leaves the rest as files, 469 in all with Halfway Station, two more with Vesperhold. It ignores the origin label that the shared folder adds to pictures (about 6 KB each), so a build from this folder gives the same result as one from a clean copy. The small pictures stay in `art/` and `sprites/` as sources.

## Repainted cast (2026-12-26)
- The crew, story characters, Tithe clerk (every city), trooper and three muggers use AI-repainted sheets at twice the old detail. Sources, scripts and method: `characters/repaint/README.md`. `scripts/togame.py` there puts the sheets and their numbers into this folder. Townspeople, shopkeepers in all six cities, the four recoloured story people and Gimbal are repainted too: `characters/repaint/town/`.
- Do not run the people part of `art/prep/moss_art.py` or `src/thaw_art.py` again: it was made for the old sheets. Use `characters/repaint/town/scripts/extras.py`.
- The idle sheets are now too big to sit inside the page, which used up most of the 512 files an artifact version can hold; see "File count" above for the answer.
- A mugger's idle sheet holds each different drawing once. `idleMap` in `sprites/<name>_meta.json` says which column each of the 72 frames shows.
- Passed on this build: full game, muggers, disguises, Jon, Benny, Will, Zev (songs and phone meeting), Maren, townspeople, loyalty and rooms. Not tried on a real phone.
- Passed after the townspeople were added: full game, townspeople in all cities, rooms (ship, Hollow Rock, Rimefall), and the Mosswater, river and Rimefall stories.

**Old page, new pictures.** `build_game.py` writes the size of every sheet into the page (`__SHEETS__`), and `blitCell` cuts by that size. If a browser holds an older picture or page, the game asks for the picture once more with its size in the address; if it still differs, it cuts by the frame count it can work out and shows "This game has just been updated. Save, then refresh the page". Always rebuild the page after changing any sheet.

**Big Jon's crate.** While he carries the flour he is drawn from `big_jon_crate_walk` and `big_jon_crate_idle`, painted with both arms round the crate; `crate_flour.webp` is the same crate on the ground. Sources: `characters/repaint/jon_crate/`.

**Walks.** The far leg is shaded slightly cooler, using a render of the 3D model with each leg in its own flat colour, because two legs in the same grey seemed to swap when they crossed. Nova's feet are also held level when he walks toward us. Robes and long coats are left as painted. Scripts: `characters/repaint/walkfix/`.

## Speed on phones (2026-12-26)
Two things made the game slow, in every city:
- **The painted city floor was copied out of the graphics chip on every frame** whenever the river or the ground beyond the city's edge was in view. Chrome does this when a repeating pattern made straight from a picture file is drawn in the same frame as a large canvas. A pattern made from a canvas does not cause it.
- **Every picture was shrunk again, with the slow 'high' smoothing, each time it was drawn**, and the big sheets were unpacked again in the middle of play when the browser let them go.

`src/fit.js` cures both, on the game canvas itself. `cx.drawImage` draws from a ready copy near the size shown, made in the background the first time (never smaller than shown; Nova keeps nearly his whole sheet, for his face), and skips what is off the screen. `cx.createPattern` goes through a canvas. The copies share a limit of about 200 MB (110 MB on phones that report 4 GB or less), and the ones unused for longest go first. `fitAhead` gets people near the screen ready before they walk in.

For new scenes: call `cx.drawImage` as usual, do not set `cx.imageSmoothingQuality='high'`, and make patterns with `cx.createPattern`. `rawPattern` is only for scenes that draw no big canvas (the ski run).

Measured in Chrome with a phone-sized screen and no real graphics chip: the game's own work per city frame went from 43 to 71 ms down to about 1 to 4 ms, and frames per second on a walk through Hollow Rock went from 14 to 30, where the test machine's software graphics become the limit. No animation frames were dropped. Not measured on a real phone.

## Moving light over still pictures (2026-12-28)
- Fire, lanterns, neon, steam, scanner screens, jukeboxes and warning beacons now move, in all 68 painted rooms, on the streets, at the Foundry Games, in the dug-out rooms and in Vesperhold's drains. The paintings themselves are unchanged: soft see-through shapes are laid over them.
- `src/glow.js` draws it, one small function per kind (open fire, fire behind bars, coals, flame lamp, steady lamp, neon, beacon, starry window, steam, radar, body scanner, jukebox, fountain). `src/glow_spots.py <game folder> [check folder]` holds the places, takes each colour from the paint, and writes `src/glow_data.json`. A new picture with a flame in it needs one line there, then a build.
- Movement is a smooth function of the clock, with no steps and no hard flashing. A device set to "reduce motion" gets it standing still. Nothing is saved, so the save version is unchanged.
- Still not moving: the full-page story paintings (such as Lamplight Hall's hearth), lit windows on buildings, and the merry-go-round on Halfway Station, which would need new frames rather than light.
- Tests: `node src/test_glow.js <html> <shots> <desk|phone> [cities]` holds the clock and checks that the fire moves and the floor beside it does not. Not tried on a real phone.

## Theme song and sing along (2026-12-29)
- `music/nova-rogues-theme.mp3` is SWoWanders's main theme (34 seconds, sung). It loops on the title screen. New Game and Continue let the pass that is playing finish, then the town music comes in. If New Game is the very first tap, before the browser allows any sound, the theme plays through once. `src/theme.js` has the rules.
- **Sing along**, on the title screen, fills the screen with the lyrics. They crawl upward, each word lights up as it is sung and a star hops from word to word. The title's own panel shows the line being sung whenever the theme plays.
- `src/karaoke.js` is made for more songs: add an entry to `SING` with a clock, a way to play it, and its lines written as `4.00 Nova 5.08 Rogues! 5.75` (the second each word starts, then the end). `singOpen('name')` opens it.
- The word times were read from the recording's spectrogram and checked with a speech aligner, not by ear.
- A device set to "reduce motion" gets the words without the tilt, the crawl or the hop. The words wait for wireless headphones where the browser reports their delay.
- Opened by double-click from a folder, browsers block the song file, so the older music plays instead. On the website and in the apps it works.
- Test: `node src/test_theme.js <http address> <shots> <desk|phone>`. Not checked: real phones, sound by ear.

## Muggers at work, nobody walks in place, Outfitters (2026-12-29)
- **Muggers hunt.** While Nova is on a risky street they walk his way in short legs (`mugLeg`), and a chase opens with a short sprint (1.2 s, about Nova's speed) before settling to the old pace. A head start or a safe street still gets away. Constants are at the top of the "street muggers" block in `src/game.src.html`.
- **Nobody walks in place.** Muggers used to push straight at walls while the walk played. They now follow found paths, like townspeople and troopers, and the walk advances only by ground covered (`mugWalk`). Nova's steps also slow down when he slides along a wall.
- Routes are short and have a search limit, because one across the whole city took up to 137 ms in a single frame.
- **The shop is called Outfitters.** The name is one constant, `OUTFITTERS`, in `src/game.src.html`.
- Test: `node src/test_streets.js <http address of index.html> [seconds per city]` checks all six cities by the numbers: walking in place, chases and grabs.

## Muggings acted by two characters together (2026-12-29)
- **One wrestling hold for each mugger, no weapons.** The big thug's choke hold, the lizard's body lock, Sluggo's bear hug that lifts Nova off the ground. A hold is something to struggle out of; a weapon is not. Every hold has a start, a struggle that loops, an ending where Nova breaks free and an ending where the mugger wins. 24 frames a second, never on twos. (A crowbar, a stun prod and a cosh were made too and taken out the same day; `art/mugging/` can still draw them, the game does not use them.)
- **How they are made.** Nova and the mugger are posed together in one 3D scene, so hands and bodies meet, and painted with the colours of the finished game sprites. Scripts: `art/mugging/` (needs the rigged models, three.js r170 in `package/`, Python with numpy and Pillow, and Chrome). `bake.html` takes the paint from the sprites, `clips.js` holds the moves, `props.js` the weapons and hats, `sheet.html` draws every frame, `pack.py` crops and packs. No credits were used.
- **Files.** `sprites/mug/<mugger>_hold.webp` is the pair, `..._<disguise>.webp` is Nova alone in that disguise, drawn over it; numbers in `sprites/mug_pair_meta.json`. 15 files. The three holds load right after the muggers themselves, and a mugger does not go for Nova until his hold is here, so a mugging never runs without its animation.
- **Game code:** `src/mugging.js`, with small hooks in `src/game.src.html`. Pulling left and right speeds up the struggle. Each move has its own line of speech. Nova stays put until the ending has played.
- **Decisions.** (1) Before a move the mugger checks there is room; if not he uses the other side, so nobody is mugged inside a wall. This replaces the fixed 36 px position. (2) A chasing mugger may start from 44 px when he is level with Nova with clear ground between, instead of 24 px, so he does not have to back away first. Left alone, that caught a player who ran after 0.8 s about 45% of the time (8% before), so the opening sprint is now 1.1 times Nova's speed for 1.2 s, down from 1.3 for 1.6 s. (3) There is no drawn fallback any more.
- Passed 2026-12-29: all six moves with both endings and on both sides, desktop and phone size; 240 muggings across six cities with nobody inside a wall; real chases; all four disguises; missing pictures; nobody walks in place in any city. Not tried on a real phone. If the escape panel closes some other way, or the mugger is taken off the street, Nova is let go.

## Nobody vanishes (2026-12-29)
- **Never a shadow alone.** A character's walking and standing pictures download separately. When one failed on a phone it was never asked for again, and the game drew the shadow and the speech bubble without the person. Now `loadSheet` in `src/fit.js` asks again until it comes, for townspeople, shopkeepers, crew, troopers, disguises and muggers; meanwhile the other picture stands in, and with neither there is no shadow and no speech.
- **Nobody fades or pops up in view.** A mugger who runs off keeps running until he is out of the picture (`onScreen`). If he can't get away in 9 seconds he slows to a walk and leaves Nova alone for 25. New muggers and troopers start out of view, on wide screens too.
- Test: `node src/test_vanish.js <http address of index.html> [seconds per city] [folder for pictures]`.

## Dialogue that makes sense in context (2027-01-02)

Every line of dialogue and story text in the game was read through in the place where it is said, and the ones that only worked as a riddle were rewritten. It started with Zev's "You have hands" on Halfway Station: he was asking Nova to play along, because two players count as an ensemble, and now he says so.

- **The rule for new lines.** A player who has just arrived should understand what is being asked, by whom, and why. A joke comes on top of the meaning, never instead of it.
- **Lines that were wrong where they were said.** Nobody mentions the Citadel on Hollow Rock any more (it is in Cindergate). In Vesperhold, Big Jon and Zev are only mentioned in those scenes when they came along. Hester lists the hymn verses that are really still missing (`dmStill` in `src/dome.js`), in whatever order they are found, and no longer says that finished parts "come in later builds".
