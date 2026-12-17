# Map of the code: open only the part you need

This repo holds two sites. **Before changing anything, find the part below and open only its file(s).**
Do not read whole games, index.html files or other folders "for context". Every file starts with a
one-line comment saying what it is, so `head -1` is enough to confirm you have the right one.
If a change truly needs another part, open that one file too, not the folder.

When you add, rename or split a file, update this map in the same commit (on both branches if it
covers both sites).

| Site | Branch | Folder | Deploys to (Render, on push) |
|---|---|---|---|
| Frostbound (the game) | `main` | repo root: `index.html`, `css/`, `js/` | static site `frostbound` → frostbound-tdph.onrender.com |
| Frostbound online server | `main` | `server/` | web service `frostbound-api` |
| Carter's Clubhouse (hub, Golf, Battleships) | `clubhouse` | `clubhouse/` | web service `carters-clubhouse` → carters-clubhouse.onrender.com |

The two branches are separate sites, not to be merged. This file is the same on both.

## How the front-end files fit together (both sites)

Each page loads plain `<script src>` files in a fixed order (listed in the page's HTML). They share
top-level names like one big script would. Rules that keep that working:
- A file may **declare** things (functions, constants, tables) that use names from any file.
- Code that **runs immediately** when a file loads may only use names from files loaded *earlier*.
  The code that starts each game is in the last file listed.
- A new file goes into the page's script list at the right spot, plus a line in this map.

---

## Frostbound (`main` branch)

`index.html` is just the page layout and the list of scripts. Styles: `css/frostbound.css`.

**Animals: each one's look is its own file** in `js/animals/`: `owl.js`, `wolf.js`, `penguin.js`,
`sheep.js`, `cow.js`, `pig.js`, `hen.js`, `fox.js` (arctic fox), `leopard.js` (snow leopard),
`ram.js`, `yeti.js`, `bat.js`, `bird.js` (snowbird), `vulture.js`, `crab.js`, `spider.js`, `slime.js`,
`beetle.js`, `mole.js`, `crawler.js`, `golem.js` (ice golem), `monkey.js`, `gorilla.js`,
`frostbitten.js` (zombie), `vinefang.js`.
To change how an animal looks, open only its file. Other animal facts:

| Part | File |
|---|---|
| Animal stats: size, health, speed, damage | `js/creatures/mobs.js` (`MOB` table) |
| What animals eat / drop, chest loot | `js/items/loot.js` |
| Wolves, bats, vultures behavior; babies growing up | `js/creatures/behavior.js` |
| Birds and owls flying/perching; hitting a creature; prey fleeing | `js/creatures/birds-and-hits.js` |
| Moving all creatures each frame; when and where they spawn | `js/creatures/update-and-spawning.js` |
| Animal sounds | `js/audio/sound-and-music.js` (`MSND`) |
| Shared drawing step for creatures (calls the animal files) | `js/creatures/mob-art.js` |
| Villagers and trading | `js/world/villages.js` |

| Bosses | File |
|---|---|
| Boss list, summoning, spawning, attacks | `js/bosses/bosses.js` |
| Weak spots, hazards, damage numbers | `js/bosses/boss-mechanics.js` |
| Alpha Wolf | `js/bosses/alpha-wolf.js` |
| Glacier Titan | `js/bosses/glacier-titan.js` |
| Frost Wyrm (dragon, id `wraith`) | `js/bosses/frost-wyrm.js` |
| How bosses look, boss health bar | `js/bosses/boss-art.js` |

| World and items | File |
|---|---|
| Block types and properties (hardness, drops, light) | `js/world/blocks.js` |
| Block textures | `js/art/textures.js` |
| Items (tools, weapons, armor, food) | `js/items/items.js` |
| Item icons and held sprites | `js/art/icons.js` |
| World generation (terrain, biomes, trees, ores) | `js/world/world-gen.js` |
| Caves (crystals, ruins, caches) | `js/world/caves.js` |
| Items on the ground, breaking blocks | `js/items/drops.js` |

| Player | File |
|---|---|
| Movement, health, hunger, warmth, armor, death | `js/player/player.js` |
| Mining and melee | `js/player/mining-and-melee.js` |
| Right-click actions (doors, rope, placing, eating) | `js/player/using-blocks.js` |
| Bow, arrows, grappling hook | `js/player/bow-and-hook.js` |
| Fishing | `js/player/fishing.js` |
| Inventory slots | `js/player/inventory.js` |
| Player look, other players, name tags | `js/render/characters.js` |

| Screens, look and sound | File |
|---|---|
| Inventory, crafting, furnace, chest, map screens | `js/ui/inventory-screen.js` |
| HUD (hearts, food, hotbar) | `js/ui/hud.js` |
| Goal hint | `js/ui/goals.js` |
| Toasts | `js/ui/helpers.js` |
| Touch controls | `js/ui/touch-controls.js` |
| Title scene (igloo at dawn) | `js/title/title-scene.js` |
| Title menus, save/load, starting a world | `js/core/save-and-start.js` |
| Sky, stars, moon, clouds | `js/render/sky.js` |
| Background mountains | `js/render/mountains.js` |
| Trees, drawing blocks | `js/render/trees-and-tiles.js` |
| Lighting | `js/render/lighting.js` |
| Drawing one frame, weather | `js/render/render.js` |
| Sound effects and music | `js/audio/sound-and-music.js` |
| Page styles | `css/frostbound.css` |
| Page layout (menus, panels) | `index.html` |

| Core and online | File |
|---|---|
| Helpers, settings, world size | `js/core/utils.js` |
| Game state, canvas size | `js/core/state.js` |
| Keyboard and mouse | `js/core/input.js` |
| Collision helpers | `js/core/physics.js` |
| Main loop | `js/core/loop.js` |
| Achievements | `js/progress/achievements.js` |
| Account, stats sync, in-game Friends panel | `js/online/friends-and-stats.js` |
| Co-op multiplayer | `js/online/coop.js` |
| **Carter's Clubhouse bridge** (hub opens your world to a friend / joins theirs). Keep it. | `js/clubhouse-bridge.js` |
| Online server (accounts, friends, co-op relay) | `server/index.js` |

---

## Carter's Clubhouse (`clubhouse` branch, folder `clubhouse/`)

Node server (`node server.js`, no framework) plus static pages in `clubhouse/public/`.

### Hub (the home page, `public/index.html`)

| Part | File |
|---|---|
| Game list: names, blurbs, pictures, order (`casino:1` = played for chips) | `public/hub/core.js` (`GAMES`) |
| Shared helpers and state | `public/hub/core.js` |
| Google sign-in button | `public/hub/google-signin.js` |
| Home page: account chip, player card, game cards, scoreboard, badges, patch notes | `public/hub/home.js` |
| Player profile page | `public/hub/player-page.js` |
| Switching pages, opening a game or live match, Frostbound co-op bridge | `public/hub/routing.js` |
| Results sent by games, XP / level-up toasts, triggers the "+N coins" win animation | `public/hub/game-results.js` |
| "+N coins" win animation (`coinWin(n)`, shared by all games; casino games call it via `games/casino/cards.js`) | `public/hub/chips.js`, styles in `public/hub/app.css` |
| Loading data, startup | `public/hub/data.js` |
| Friends page and friend button | `public/hub/friends-page.js` |
| Friends panel inside a game (friends board, challenges, live invites) | `public/hub/friends-in-game.js` |
| Notifications bell | `public/hub/notifications.js` |
| Trooper creator | `public/hub/trooper-creator.js` |
| Hub styles | `public/hub/app.css` |
| Chips: top-bar balance, weekly chips board, how to get chips, my chip history | `public/hub/chips.js` |
| Chip picture (gold planet coin) | `public/img/chip.svg` |
| Shop page (#shop): card backs, felts and trooper gear | `public/hub/shop.js` |
| Patch notes text | `public/notes.json` |
| Trooper pictures (shared by all pages); shop gear art and rarity borders live in `GEAR` in `heroes.js` | `public/heroes.js`, `public/mytrooper.js` |
| Game card pictures | `public/img/` |

### Golf (`public/golf.html`, code in `public/games/golf/`)

| Part | File |
|---|---|
| Card names, values, settings | `setup.js` |
| Live match with a friend | `live.js` |
| Deck, scoring, dealing, turns | `rules.js` |
| Computer players | `bots.js` |
| Clicking deck, pile, cards | `input.js` |
| Drawing the table, cards, scores | `render.js` |
| Pop-ups (setup, rules, end of hole) | `menus.js` |
| Buttons and starting the game | `start.js` |
| Styles | `golf.css` |

### Battleships (`public/broadside.html`, code in `public/games/broadside/`)

Shown to players as **Battleships**. Its code name is still `broadside` (file names, URLs, saved
scores, the `broadside` game id in the database), so old scores carry over. Don't rename those.

| Part | File |
|---|---|
| Grid, ship list, settings | `setup.js` |
| How ships are drawn | `ship-art.js` |
| Sound effects and music | `sound.js` |
| Board model, game state | `model.js` |
| Live match with a friend | `live.js` |
| Turn timer | `timer.js` |
| Explosions, splashes, smoke | `effects.js` |
| Firing and turns | `turns.js` |
| Computer admiral (Easy/Normal/Hard) | `bot.js` |
| End screen (combat log was removed) | `end.js` |
| Right-hand side panel: radar, ammo, rules, empty chat container `#battleship-chat-slot` (a chat fills it) | `public/broadside.html`, `broadside.css` |
| Drawing boards, fitting to screen | `render.js` |
| Controls, then starts the game | `input.js` |
| Styles | `broadside.css` |

### Blackjack (`public/blackjack.html`, code in `public/games/blackjack/`)

Played for chips with friends against the dealer. The server deals and pays; the page only shows it.

| Part | File |
|---|---|
| Table screen: dealer, seats, timer, bet and move buttons | `table.js` |
| Lobby (open or join a table), invite friends, leave, rules | `lobby.js` |
| Sounds (Web Audio), flying chips, card deal/flip tracking, mute | `fx.js` |
| Blackjack-only styles: casino chips, bigger cards (dealer's are largest), rules printed on the felt, deal/flip/glow animations | `bj.css` |
| Rules printed in an arc on the felt (SVG in the middle of the table) | `public/blackjack.html` |
| Starts the page | `start.js` |
| Rules engine (shoe, dealing, dealer play, payouts, Tie side bet 10:1) | `lib/casino/blackjack.js` |
| API: tables, bets, moves, invites | `routes/blackjack.js` |

### Poker (`public/poker.html`, code in `public/games/poker/`)

Texas Hold'em for chips with friends. The server deals, runs the betting and pays; the page only shows it.

| Part | File |
|---|---|
| Table screen: board, pot, seats, timer, fold/call/raise, buy in | `table.js` |
| Lobby (open or join a table), invite friends, cash out, rules | `lobby.js` |
| Starts the page | `start.js` |
| Poker-only styles (board, seat tags, raise slider) | `poker.css` |
| Rules engine (blinds, betting rounds, hand ranking, side pots) | `lib/casino/poker.js` |
| API: tables, buy-in, moves, cash out, invites | `routes/poker.js` |

### Shared by Blackjack and Poker (`public/games/casino/`)

| Part | File |
|---|---|
| Helpers, drawing a card, chip icon, toasts, pop-ups, API calls | `cards.js` |
| Styles: felt, cards, chip buttons, seats, lobby, pop-ups | `casino.css` |
| Shop looks: card backs and felts (also used by the hub shop page) | `looks.css` |
| Chips on a table are held in `club_escrow` and refunded after a restart | `lib/chips.js` (`hold`, `release`) |

### Block Battle (`public/tetris.html`, code in `public/games/tetris/`)

Falling-blocks battle against bots or up to 4 friends in a room. Code name `tetris` (game id). Rooms live in server memory.

| Part | File |
|---|---|
| Settings, colors, pieces | `setup.js` |
| Boards and drawing | `board.js` |
| Rooms and lobby (talks to the hub bridge) | `online.js` |
| Computer players | `bots.js` |
| Play loop, garbage, results | `play.js` |
| Starts the game | `start.js` |
| Styles | `tetris.css` |
| Hub side of the bridge (invites, room polling, clock offset) | `public/hub/blockbattle.js` |
| Room state (max 4 players) | `lib/rooms.js` |
| API: `/api/rooms` | `routes/rooms.js` |

### Chat (shared by every game, `public/chat/`)

One script tag per page: `<script src="/chat/chat.js" data-game="<id>" data-pos="right|bl|into:#selector">`
(optional `data-collapsed="1"`, `data-room`). `window.GameChat.setRoom(id)` switches rooms. Frostbound loads it from here.

| Part | File |
|---|---|
| Chat panel code (polling, sending, docking) | `public/chat/chat.js` |
| Chat panel styles | `public/chat/chat.css` |
| API: `GET/POST /api/chat` | `routes/chat.js` |

### Server (`clubhouse/`)

| Part | File |
|---|---|
| Starts the server, sends each request to a route file | `server.js` |
| Settings from environment | `lib/config.js` |
| Database tables | `lib/db.js` |
| Sign-in cookies, Google token checks | `lib/auth.js` |
| JSON replies, rate limit, input cleaning, static files | `lib/http.js` |
| Badges, XP, levels, stats | `lib/progress.js` |
| Challenges logic | `lib/challenges.js` |
| Adding a notification | `lib/notify.js` |
| Chips: amounts (`C`), wallet, history, allowance, bailout, bot-win caps, weekly payout | `lib/chips.js` |
| Live match bookkeeping, entry fees and prizes | `lib/live/matches.js` |
| Live Battleships rules | `lib/live/broadside.js` |
| Live Golf rules | `lib/live/golf.js` |
| API: config, sign-in, my profile | `routes/account.js` |
| API: game results, Frostbound progress | `routes/results.js` |
| API: friends | `routes/friends.js` |
| API: challenges | `routes/challenges.js` |
| API: live matches, Frostbound co-op invites | `routes/live.js` |
| API: notifications | `routes/notifications.js` |
| API: scoreboard, player pages | `routes/players.js` |
| API: my chips and history, weekly chips board | `routes/chips.js` |
| Shop items, prices, rarities, buying and equipping (worn gear is saved in the hero as `x`) | `lib/shop.js` |
| API: shop | `routes/shop.js` |
| API: game chat (in-memory rooms, one per game; also open to other sites) | `routes/chat.js` |

A route file is `async (req, res, url, p, m, me)`; it answers the paths it knows and ignores the
rest. To add API routes, add a new file in `routes/` and list it in `ROUTES` in `server.js`.

### Adding a new game to the Clubhouse

1. Page `public/<id>.html`, styles and code in `public/games/<id>/` (split into named parts like Golf).
2. Add it to `GAMES` in `public/hub/core.js`, with pictures in `public/img/`.
3. Results: the game posts `{clubhouse:1, game:'<id>', ...}` to the parent; see `public/hub/game-results.js`
   and `routes/results.js`.
4. Add its parts to this map.
