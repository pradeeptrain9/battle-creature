# Bramblebound

A creature-collecting battle game that runs inside Reddit posts, built on Devvit Web (React + Hono + Redis).

Wander the bramble, meet wild creatures, fight them in quick turn-based battles, or weaken them and throw a snare to catch them. Raise a party of four, fill your Bramblebook with all 10 species, and come back every day for the **gleaming** creature that everyone in the community hunts together.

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

### Elements

Five elements in a ring. Each one beats the next:

**Ember › Moss › Stone › Gust › Brine › Ember**

- Strong against the next element: **1.5×** damage
- Weak against the previous element: **0.67×** damage
- A move that matches the creature's own element gets a **1.2×** bonus

### Daily gleam

Every day at 00:00 UTC a new post appears, and one **gleaming** creature is spotted. It is the same species for everyone that day. It is two levels above your team and twice as hard to snare, and **you only get one try**. The post shows how many keepers caught it today.

### Top keepers

The **Keepers** board ranks players by species discovered, then by wins.

## Creatures

| Creature | Element | Notes |
| --- | --- | --- |
| Cindrel | Ember | Fast fox-like starter with a tail that never goes out |
| Wickit | Ember | A wandering candle that hits hard |
| Mossup | Moss | Sturdy sprout starter |
| Thornlet | Moss | Prickly and tough |
| Pebblin | Stone | High defence |
| Grumbo | Stone | Biggest HP, slowest |
| Puffwing | Gust | Fastest creature |
| Whirlee | Gust | Quick and sharp |
| Splooch | Brine | Balanced droplet starter |
| Glubb | Brine | Bulky bubble-blower |

All creatures, names, art and moves are original to this project.

## Reddit features

- **Daily post** created by the scheduler at 00:00 UTC, plus a "Post today's Bramblebound" mod menu item.
- **Feed card (splash)** shows today's gleaming creature and continues your saved team in one tap.
- **Saves to your Reddit account** in Redis, so progress follows you across posts and devices.
- **Community counter** for today's gleam and a **Top keepers** leaderboard (Redis sorted set).

## Project layout

- `src/shared/game.ts`: rules and battle math (elements, species, moves, damage, catch chance, XP, daily gleam, save validation)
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
