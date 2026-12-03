# Bramblebound: Devpost submission

Hackathon: Reddit's Game of the Day (https://redditgameofday2026.devpost.com). Deadline: **Tue Dec 8 2026, 6:00 pm PT**.
This is a **new, separate submission**. Multiple entries are allowed if they are substantially different, so keep the Crease submission as it is.

## Links (paste into the form)
- **App listing:** https://developers.reddit.com/apps/bramblebound
- **Test subreddit (public):** https://www.reddit.com/r/Bramblebound/
- **Demo post:** https://www.reddit.com/r/Bramblebound/comments/1y86f7x/bramblebound_a_gleaming_mossup_was_spotted_today/
- **Source:** https://github.com/pradeeptrain9/battle-creature
- **Video (optional, under 1 minute):** _upload to YouTube as Public or Unlisted and paste the link_

## Project name
Bramblebound

## Tagline (one line)
Catch, raise and battle bramble creatures inside a Reddit post, with one gleaming creature a day for the whole community.

## Image gallery (upload in this order, 3:2, 1500×1000)
1. `devpost-images/1.png`: Feed card + battle (also use as the thumbnail)
2. `devpost-images/2.png`: Pick a starter, fight at once, the element ring
3. `devpost-images/3.png`: Snare throw + catch, D–S ranks
4. `devpost-images/4.png`: Camp with keeper level and regions + evolution
5. `devpost-images/5.png`: Region boss battle + Bramblebook region tab
6. `devpost-images/6.png`: Daily gleam + Top keepers, dark mode

## Built with
devvit, devvit-web, react, typescript, hono, redis, vite, svg, css

---

## About the project (paste into "About the project")

## Inspiration
Creature-collecting battle games are some of the most loved games ever made, but they ask for a big time commitment and usually happen on your own. We wanted the fun of meeting, catching and raising a creature to fit into a two-minute Reddit break. We also wanted one moment each day that the whole community shares: everyone hunting the same rare creature.

## What it does
Bramblebound is a turn-based creature battler that lives inside a Reddit post.

- **One tap to start.** Pick one of three starters, and your first wild battle begins at once. There's no tutorial wall.
- **Wander → battle → catch or win.** Pick a region and tap *Wander* to meet a wild creature from that region, near your team's level. Fight it with your moves, or weaken it and throw a snare. Your catch chance is shown live on the button and rises as its HP falls.
- **A five-element ring.** Ember › Moss › Stone › Gust › Brine › Ember. Each element hits the next 1.5× harder and the previous one 0.67× weaker. Same-element moves get a 1.2× bonus. Every move button labels itself *strong* or *weak* against the current foe, so new players learn the chart just by playing.
- **Your team grows.** A party of four earns XP from every win, levels up, and unlocks a heavy elemental move at Lv 5. At Lv 12 each creature **evolves** into a stronger form with a new look and a glowing evolution scene. If a creature faints, the next one jumps in, and you can swap any time.
- **Keeper level, five regions, five ranks.** Your keeper level grows with every win, species and creature. It opens Bramble Hollow, Ember Ridge, Gale Shoals, Elder Thicket and, at keeper Lv 20, Starfall Peak with three ancient creatures found nowhere else. Each region has its own creatures. Every creature has a rank from D (common) to S (rarest); higher ranks show up less often and are harder to snare. The Bramblebook tracks all 23 creatures, with silhouettes and region hints for the ones still missing.
- **Region bosses.** Each region has a very strong boss with triple HP that can't be snared. It only fights once you've caught every common creature in its region. Beat it to conquer the region.
- **The daily gleam.** Every day at 00:00 UTC a new post appears, and one gleaming creature is spotted in a random region. It's the same species for everyone, two levels above your team and twice as slippery, and you only get **one try**. The post counts how many keepers caught it today.
- **Top keepers.** A community leaderboard ranks players by species discovered, then wins.

## Reddit-native touches
- **A daily post**, created automatically by the scheduler, plus a "Post today's Bramblebound" mod menu item.
- **The feed card** shows today's gleaming creature, the community catch count, and a "Continue with Cindrel · Lv 7" button that picks up your saved team.
- **Saves to your Reddit account** in Redis, so your team follows you across every post and device.
- **Shared daily content:** the gleam is the same for everyone each day, which gives the comments something to talk about ("did anyone get the gleaming Grumbo?").

## Delight and polish
- **Ten original creatures**, each drawn as a hand-built SVG with its own animated feature: a flickering flame tail, a swaying leaf sprout, flapping cloud wings, a spinning tuft, rising bubbles.
- **Battle animation:**
  - idle bob and blinking
  - an attack lunge toward the opponent
  - a white hit-flash with a shake
  - an element-colored impact burst
  - floating damage numbers marked *strong!* or *weak*
  - a sinking faint
  - the snare's throw arc, wobble and lock
- **Phone-first layout** with no horizontal scroll, and full **light and dark themes**. Motion respects the reduced-motion setting.

## How we built it
- **Devvit Web** with a React 19 client and a Hono server.
- **One shared rules file** (`src/shared/game.ts`) holds the element ring, species stats, moves, damage formula, catch chance, XP curve, daily-gleam seed and save validation. Client, server and tests all use it.
- **Redis** stores per-user saves, the daily gleam attempts and counter, a keepers leaderboard (sorted set), and one idempotent daily-post key per day.
- **Server-side validation:** every save the client sends is checked at the trust boundary. Species, levels and XP are bounded, and HP is recomputed from stats.
- **Unit tests** cover the type ring, exact damage values, same-element bonus, move unlocks, catch odds, multi-level XP gains and save validation.
- **A local mock server and a headless-Chrome gallery composer** let us test the whole loop and render these screenshots outside Reddit.

## Challenges
- **Making a battle readable in one glance on a phone.** We kept it to three moves plus Snare and put the type hint on each button. The 2×2 action grid fits under a large arena without scrolling.
- **Animation without a game engine.** Each turn is a short sequence (lunge → impact → HP drain → faint check), timed in React with CSS keyframes on SVG parts.
- **Balancing a catch.** The catch chance has to feel fair at full HP and exciting near zero. It runs from about 20% to 90%, and gleams are halved.

## Accomplishments we're proud of
- The whole core loop of a creature-collecting game in a Reddit post, playable in seconds.
- A daily community moment (the gleam) that turns a solo game into something people talk about together.

## What's next
- Server-side battle resolution, so the leaderboard can't be faked
- Trainer duels against other Redditors' saved teams
- Weekly themed bramble zones that change which elements appear
- Streak flair for daily gleam hunters

---

## Testing instructions (paste into the "testing" field if asked)
1. Open the demo post: https://www.reddit.com/r/Bramblebound/comments/1y86f7x/ (or the newest post in r/Bramblebound).
2. Tap the button on the card, then pick any starter. A battle starts immediately.
3. Use a move, then try **Snare** once the foe's HP is low. After the battle, tap **Back to camp**.
4. In camp, pick a region and tap **Wander** for another fight, or **♛ Boss** once its common creatures are caught, or the gold **gleaming** card for today's one-try rare.
5. Reload the post: your team is still there.

## Video script (under 60 seconds)
| Time | Show | Voice-over |
| --- | --- | --- |
| 0–5s | Feed card in r/Bramblebound | "This is Bramblebound, a creature battler that lives in a Reddit post." |
| 5–12s | Tap → pick Mossup → battle starts | "One tap, pick a buddy, and you're already fighting." |
| 12–25s | Use a strong move, the damage pop, the foe faints | "Five elements in a ring. Every button tells you what's strong." |
| 25–37s | Weaken a foe, Snare, shake, caught | "Weaken it, throw a snare. Lower HP, better odds." |
| 37–47s | Camp, level up, the collection grid | "Your party levels up and your Bramblebook fills in." |
| 47–58s | Gleam card → gleam battle, the Keepers board | "Every day, one gleaming creature for everyone, and just one try. Come hunt with us in r/Bramblebound." |
