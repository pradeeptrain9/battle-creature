# Bramblebound

A creature-collecting battle game that runs inside Reddit posts, built on Devvit Web (React + Hono + Redis).

Explore four regions, meet wild creatures, fight them in quick turn-based battles, or weaken them and throw a snare to catch them. Raise a party of four, evolve them into stronger forms, beat each region's boss, fill your Bramblebook with all 23 creatures, and come back every day for the **gleaming** creature that everyone in the community hunts together.

- **Play:** https://www.reddit.com/r/Bramblebound/
- **App listing:** https://developers.reddit.com/apps/bramblebound

## How to play

1. **Open any Bramblebound post** and tap the button on the card.
2. **Pick a starter:** Cindrel (Ember), Mossup (Moss) or Splooch (Brine). Your first wild battle starts right away.
3. **Battle.** On your turn, tap a move:
   - **Bonk:** a plain hit, never misses.
   - **Light elemental move:** stronger, 95% accurate.
   - **Heavy elemental move:** unlocks at Lv 5, hits hardest, 75% accurate.
   Each move button tells you if it is *strong* or *weak* against the wild creature. The faster creature goes first.
4. **Catch it.** Tap **Snare** to throw a bramble snare. The button shows your catch chance, and it rises as the creature's HP falls. If it wriggles free, the wild creature gets a turn.
5. **Swap or run.** Tap a creature on your bench to swap it in (this uses your turn), or **Run** to leave the fight. If your active creature faints, the next healthy one jumps in.
6. **Win to grow.** Winning gives XP to everyone who fought and half XP to the rest of your party. Catching gives half XP. Your team is fully healed after each battle.
7. **Back at camp**, tap any creature to make it your lead. The first four creatures in your list are your party.
8. **Evolve.** At **Lv 12** every base creature evolves into a stronger form (1.25× stats, new look).

### Keeper level

You have your own **keeper level**, shown at the top of camp. Keeper XP comes from everything you do: 10 per win, 50 per species in your Bramblebook, 15 per creature you own and 200 per region conquered. Reaching Lv N takes 10·(N−1)² XP in total, so Lv 20 takes 3,610. Keeper level unlocks regions.

### Regions, bosses and rarity

Pick a region at camp before you wander. Each region opens at a keeper level and has its own creatures.

| Region | Keeper Lv | Creatures | Boss |
| --- | --- | --- | --- |
| Bramble Hollow | 1 | Mossup, Splooch, Pebblin, Puffwing, Cindrel, Thornlet | Hollow Warden (Mossgrove) |
| Ember Ridge | 5 | Pebblin, Cindrel, Wickit, Grumbo, Thornlet, Blazevale, Bouldrum | Ridge Tyrant (Blazevale) |
| Gale Shoals | 10 | Puffwing, Splooch, Whirlee, Glubb, Wickit, Galefeather, Tidesplash, Cyclorn | Tide Sovereign (Tidesplash) |
| Elder Thicket | 15 | Grumbo, Thornlet, Whirlee, Glubb, Mossgrove, Briarback, Cragmaw, Bubblemaw, Lanternox | Thicket Ancient (Cragmaw) |
| Starfall Peak | 20 | **Lumoth, Coralyth, Pyrelisk** (ancient, found only here), Galefeather, Cyclorn, Cragmaw | Starfall Wyrm (Pyrelisk) |

**Bosses.** Every region has a boss: its signature creature, at least 3 levels above your team (and 6 above the region), with **triple HP**. Bosses can't be snared. A boss only fights once you've caught **every common creature of its region** (its most common rank: D-ranks in Bramble Hollow, Ember Ridge and Gale Shoals; C-ranks in Elder Thicket; A-ranks in Starfall Peak). Camp shows which ones you still need. Beating one **conquers** the region: it's marked ♛ Conquered, you get double battle XP and 200 keeper XP. You can rematch any time.

Every creature has a **rank** from **D** (most common) to **S** (rarest): D, C, B, A, S. A D-rank shows up about 13 times as often as an S-rank, and higher ranks are harder to snare (catch odds ×1, ×0.9, ×0.8, ×0.65, ×0.5 from D to S). Evolved forms are A or S rank. The **Bramblebook** shows every creature, with silhouettes and region hints for the ones you haven't found.

### Status effects

Heavy moves (Lv 5) have a 30% chance to leave an effect on the target for 3 rounds. A creature can only carry one effect at a time.

| Move element | Effect | What it does |
| --- | --- | --- |
| Ember | 🔥 Burned | loses 1/12 of its max HP each round |
| Moss | 🌿 Rooted | always moves last |
| Stone | 🪨 Cracked | takes 1.33× damage |
| Gust | 🌪 Dizzy | its moves hit 30% less often |
| Brine | 🌊 Soaked | deals 0.75× damage |

### Creature details

Tap any creature, in your den or in the Bramblebook, to open its details: element, rank, stats (live at its level if you own it), every move with its power, accuracy, effect and unlock level, what it's strong and weak against, its evolution, where it lives and whether it's a region boss. Creatures you haven't found stay a silhouette with only their element, rank and home regions. From your own creature's details you can make it your lead.

### Elements

Five elements in a ring. Each one beats the next:

**Ember › Moss › Stone › Gust › Brine › Ember**

- Strong against the next element: **1.5×** damage
- Weak against the previous element: **0.67×** damage
- A move that matches the creature's own element gets a **1.2×** bonus

### Daily gleam

Every day at 00:00 UTC a new post appears, and one **gleaming** creature is spotted in a random region (evolved forms included). It is the same species for everyone that day, and never one from the previous three days. It is two levels above your team and twice as hard to snare, and **you only get one try**. The post shows how many keepers caught it today.

### Top keepers

The **Keepers** board ranks players by species discovered, then by wins.

## Creatures

| Creature | Element | Rank | Evolves into (Lv 12) |
| --- | --- | --- | --- |
| Cindrel | Ember | C | Blazevale (S) |
| Wickit | Ember | B | Lanternox (S) |
| Mossup | Moss | D | Mossgrove (A) |
| Thornlet | Moss | C | Briarback (A) |
| Pebblin | Stone | D | Bouldrum (A) |
| Grumbo | Stone | B | Cragmaw (S) |
| Puffwing | Gust | D | Galefeather (A) |
| Whirlee | Gust | B | Cyclorn (S) |
| Splooch | Brine | D | Tidesplash (A) |
| Glubb | Brine | C | Bubblemaw (A) |
| Lumoth | Gust | A | ancient, doesn't evolve |
| Coralyth | Brine | A | ancient, doesn't evolve |
| Pyrelisk | Ember | S | ancient, doesn't evolve |

All creatures, names, art and moves are original to this project.

## Reddit features

- **Daily post** created by the scheduler at 00:00 UTC, plus a "Post today's Bramblebound" mod menu item.
- **Feed card (splash)** shows today's gleaming creature and continues your saved team in one tap.
- **Saves to your Reddit account** in Redis, so progress follows you across posts and devices.
- **Community counter** for today's gleam and a **Top keepers** leaderboard (Redis sorted set).

## Project layout

- `src/shared/game.ts`: rules and battle math (elements, species, evolution, regions, rarity, moves, damage, catch chance, XP, daily gleam, save validation)
- `src/shared/game.test.ts`: unit tests for the battle math and type chart
- `src/client/Critter.tsx`: the creature drawings, animated with CSS (idle bob, blink, flame flicker, wing flap, lunge, hit flash, faint, capture)
- `src/client/game.tsx`: starter, camp and battle screens
- `src/client/splash.tsx`: feed card
- `src/server/`: Hono routes for init, save, gleam, the daily post and the mod menu

## Development

```bash
npm install
npm run test:unit      # battle math + type chart
npm run build && node --experimental-strip-types tools/mock-server.ts   # local preview on :5182
npm run dev            # playtest on r/bramblebound_dev
./tools/shots.sh       # re-render the Devpost gallery images into devpost-images/
```

Known limit: battles resolve in the player's browser, and the server only validates the shape of saves, so the leaderboard could be inflated by a determined cheater.
