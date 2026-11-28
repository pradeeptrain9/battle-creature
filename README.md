# Bramblebound

Original creature-collecting battle game for Reddit (Devvit Web + React + Hono + Redis).

Wander the bramble, meet a wild creature, fight it in turn-based battles or weaken it and throw a snare to catch it. Your party of four levels up and unlocks heavy moves at Lv 5. A daily **gleaming** creature (same for everyone) gets one catch attempt per player, with a community counter, plus a "Top keepers" board.

- 10 original creatures, 5 elements in a ring: Ember › Moss › Stone › Gust › Brine › Ember (1.5× strong, 0.67× weak, 1.2× same-element bonus).
- Animated SVG creatures (`src/client/Critter.tsx`): idle bob, blink, flame flicker, wing flap; lunge, hit flash, faint, snare capture.
- Rules and battle math: `src/shared/game.ts`, tests in `src/shared/game.test.ts`.

## Dev

```bash
npm run test:unit      # battle math + type chart
npm run build && node --experimental-strip-types tools/mock-server.ts   # local preview on :5182
npx devvit init --force   # once: registers the app (browser step)
npm run dev               # playtest on Reddit
```
