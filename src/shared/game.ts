// Bramblebound core rules: elements, species, moves and battle math. Pure, shared by client, server and tests.

export type Element = 'ember' | 'moss' | 'stone' | 'gust' | 'brine';
export type MoveElement = Element | 'plain';

/** Each element beats the next one in the ring: ember burns moss, moss splits stone, stone walls gust, gust scatters brine, brine douses ember. */
export const RING: Element[] = ['ember', 'moss', 'stone', 'gust', 'brine'];

export const ELEMENT_LABEL: Record<MoveElement, string> = {
  ember: 'Ember',
  moss: 'Moss',
  stone: 'Stone',
  gust: 'Gust',
  brine: 'Brine',
  plain: 'Plain',
};

const beats = (a: Element) => RING[(RING.indexOf(a) + 1) % RING.length]!;

export const STRONG = 1.5;
export const WEAK = 0.67;

/** Damage multiplier for a move of element `atk` hitting a creature of element `def`. */
export const typeMult = (atk: MoveElement, def: Element): number => {
  if (atk === 'plain') return 1;
  if (beats(atk) === def) return STRONG;
  if (beats(def) === atk) return WEAK;
  return 1;
};

export type Move = {
  id: string;
  name: string;
  element: MoveElement;
  power: number;
  acc: number;
};

export const MOVES: Record<string, Move> = {
  bonk: { id: 'bonk', name: 'Bonk', element: 'plain', power: 35, acc: 1 },
  flick: {
    id: 'flick',
    name: 'Spark Flick',
    element: 'ember',
    power: 50,
    acc: 0.95,
  },
  kiln: {
    id: 'kiln',
    name: 'Kiln Burst',
    element: 'ember',
    power: 80,
    acc: 0.75,
  },
  lash: {
    id: 'lash',
    name: 'Thorn Lash',
    element: 'moss',
    power: 50,
    acc: 0.95,
  },
  bloom: {
    id: 'bloom',
    name: 'Bloom Bash',
    element: 'moss',
    power: 80,
    acc: 0.75,
  },
  pelt: {
    id: 'pelt',
    name: 'Pebble Pelt',
    element: 'stone',
    power: 50,
    acc: 0.95,
  },
  drop: {
    id: 'drop',
    name: 'Boulder Drop',
    element: 'stone',
    power: 80,
    acc: 0.75,
  },
  nip: { id: 'nip', name: 'Gust Nip', element: 'gust', power: 50, acc: 0.95 },
  squall: {
    id: 'squall',
    name: 'Squall Spin',
    element: 'gust',
    power: 80,
    acc: 0.75,
  },
  spray: {
    id: 'spray',
    name: 'Salt Spray',
    element: 'brine',
    power: 50,
    acc: 0.95,
  },
  under: {
    id: 'under',
    name: 'Undertow',
    element: 'brine',
    power: 80,
    acc: 0.75,
  },
};

const ELEMENT_MOVES: Record<Element, [string, string]> = {
  ember: ['flick', 'kiln'],
  moss: ['lash', 'bloom'],
  stone: ['pelt', 'drop'],
  gust: ['nip', 'squall'],
  brine: ['spray', 'under'],
};

/** Level at which the heavy elemental move unlocks. */
export const HEAVY_AT = 5;
export const MAX_LEVEL = 30;

type Base = { hp: number; atk: number; def: number; spd: number };
export type Species = {
  id: string;
  name: string;
  element: Element;
  base: Base;
  blurb: string;
};

export const SPECIES: Species[] = [
  {
    id: 'cindrel',
    name: 'Cindrel',
    element: 'ember',
    base: { hp: 20, atk: 13, def: 10, spd: 14 },
    blurb: 'Naps in warm ash. Its tail never quite goes out.',
  },
  {
    id: 'wickit',
    name: 'Wickit',
    element: 'ember',
    base: { hp: 18, atk: 15, def: 9, spd: 12 },
    blurb: 'A candle that wandered off. Drips when nervous.',
  },
  {
    id: 'mossup',
    name: 'Mossup',
    element: 'moss',
    base: { hp: 23, atk: 11, def: 12, spd: 10 },
    blurb: 'Sprouts a new leaf after every win.',
  },
  {
    id: 'thornlet',
    name: 'Thornlet',
    element: 'moss',
    base: { hp: 21, atk: 13, def: 13, spd: 8 },
    blurb: 'Prickly outside, very huggable inside. Probably.',
  },
  {
    id: 'pebblin',
    name: 'Pebblin',
    element: 'stone',
    base: { hp: 22, atk: 11, def: 15, spd: 7 },
    blurb: 'Rolls downhill on purpose. Rolls uphill by accident.',
  },
  {
    id: 'grumbo',
    name: 'Grumbo',
    element: 'stone',
    base: { hp: 27, atk: 14, def: 14, spd: 5 },
    blurb: 'Has been frowning since the last ice age.',
  },
  {
    id: 'puffwing',
    name: 'Puffwing',
    element: 'gust',
    base: { hp: 18, atk: 12, def: 9, spd: 16 },
    blurb: 'Half cloud, half bird, all fluff.',
  },
  {
    id: 'whirlee',
    name: 'Whirlee',
    element: 'gust',
    base: { hp: 19, atk: 14, def: 10, spd: 15 },
    blurb: 'Spins its tuft to steer. Gets dizzy anyway.',
  },
  {
    id: 'splooch',
    name: 'Splooch',
    element: 'brine',
    base: { hp: 22, atk: 12, def: 11, spd: 11 },
    blurb: 'Leaves a salty puddle wherever it sits.',
  },
  {
    id: 'glubb',
    name: 'Glubb',
    element: 'brine',
    base: { hp: 24, atk: 13, def: 12, spd: 9 },
    blurb: 'Blows bubbles when happy, bigger bubbles when angry.',
  },
];

export const STARTERS = ['cindrel', 'mossup', 'splooch'];

/** Level at which a base creature evolves into its stronger form. */
export const EVOLVE_AT = 12;

/** Evolved forms: same element, 1.25x base stats. Keyed by the base species they grow from. */
const EVOLUTIONS: [from: string, id: string, name: string, blurb: string][] = [
  [
    'cindrel',
    'blazevale',
    'Blazevale',
    'Its crown of flame flares brighter after every win.',
  ],
  [
    'wickit',
    'lanternox',
    'Lanternox',
    'A lantern on legs. Lights the way, then trips over it.',
  ],
  [
    'mossup',
    'mossgrove',
    'Mossgrove',
    'A walking garden. Birds nest on it uninvited.',
  ],
  [
    'thornlet',
    'briarback',
    'Briarback',
    'Its back is a hedge nobody dares to trim.',
  ],
  [
    'pebblin',
    'bouldrum',
    'Bouldrum',
    'Drums on its own horns to start a rockslide.',
  ],
  [
    'grumbo',
    'cragmaw',
    'Cragmaw',
    'Older than the mountain it naps on, and grumpier.',
  ],
  [
    'puffwing',
    'galefeather',
    'Galefeather',
    'One wingbeat clears the sky of clouds, itself included.',
  ],
  ['whirlee', 'cyclorn', 'Cyclorn', 'Spins so fast it hums. Still dizzy.'],
  [
    'splooch',
    'tidesplash',
    'Tidesplash',
    'Carries its own little tide wherever it goes.',
  ],
  [
    'glubb',
    'bubblemaw',
    'Bubblemaw',
    'Can trap a whole Wickit in one bubble. Has tried.',
  ],
];

export const EVOLVES: Record<string, string> = Object.fromEntries(
  EVOLUTIONS.map(([from, id]) => [from, id])
);
export const EVOLVED_FROM: Record<string, string> = Object.fromEntries(
  EVOLUTIONS.map(([from, id]) => [id, from])
);

const up = (n: number) => Math.round(n * 1.25);
export const EVOLVED: Species[] = EVOLUTIONS.map(([from, id, name, blurb]) => {
  const b = SPECIES.find((s) => s.id === from)!;
  return {
    id,
    name,
    element: b.element,
    base: {
      hp: up(b.base.hp),
      atk: up(b.base.atk),
      def: up(b.base.def),
      spd: up(b.base.spd),
    },
    blurb,
  };
});

/** Every collectable form, base then evolved: the Bramblebook. */
export const ALL_SPECIES: Species[] = [...SPECIES, ...EVOLVED];

/** Rarity rank: D is the most common, S the rarest. */
export type Rarity = 'S' | 'A' | 'B' | 'C' | 'D';
export const RANKS: Rarity[] = ['S', 'A', 'B', 'C', 'D'];
const RANK_OF: Record<string, Rarity> = {
  mossup: 'D',
  splooch: 'D',
  pebblin: 'D',
  puffwing: 'D',
  cindrel: 'C',
  thornlet: 'C',
  glubb: 'C',
  wickit: 'B',
  grumbo: 'B',
  whirlee: 'B',
  mossgrove: 'A',
  tidesplash: 'A',
  bouldrum: 'A',
  galefeather: 'A',
  briarback: 'A',
  bubblemaw: 'A',
  blazevale: 'S',
  lanternox: 'S',
  cragmaw: 'S',
  cyclorn: 'S',
};
export const rarityOf = (id: string): Rarity => RANK_OF[id] ?? 'D';
/** Encounter weight: a D shows up about 13x as often as an S. */
export const RARITY_WEIGHT: Record<Rarity, number> = {
  S: 0.6,
  A: 1.5,
  B: 3,
  C: 5,
  D: 8,
};
/** Rarer creatures are harder to snare. */
export const RARITY_CATCH: Record<Rarity, number> = {
  S: 0.5,
  A: 0.65,
  B: 0.8,
  C: 0.9,
  D: 1,
};

export type Region = {
  id: string;
  name: string;
  element: Element;
  minLevel: number;
  blurb: string;
  pool: string[];
};

/** Regions unlock by team level; each has its own creatures. Every form lives in at least one region. */
export const REGIONS: Region[] = [
  {
    id: 'hollow',
    name: 'Bramble Hollow',
    element: 'moss',
    minLevel: 1,
    blurb: 'Soft moss and sleepy creatures.',
    pool: ['mossup', 'splooch', 'pebblin', 'puffwing', 'cindrel', 'thornlet'],
  },
  {
    id: 'ridge',
    name: 'Ember Ridge',
    element: 'ember',
    minLevel: 5,
    blurb: 'Warm rocks, smoky vents, hot tempers.',
    pool: [
      'pebblin',
      'cindrel',
      'wickit',
      'grumbo',
      'thornlet',
      'blazevale',
      'bouldrum',
    ],
  },
  {
    id: 'shoals',
    name: 'Gale Shoals',
    element: 'gust',
    minLevel: 9,
    blurb: 'Windy dunes and salty tide pools.',
    pool: [
      'puffwing',
      'splooch',
      'whirlee',
      'glubb',
      'wickit',
      'galefeather',
      'tidesplash',
      'cyclorn',
    ],
  },
  {
    id: 'thicket',
    name: 'Elder Thicket',
    element: 'stone',
    minLevel: 14,
    blurb: 'Ancient roots where evolved creatures roam.',
    pool: [
      'grumbo',
      'thornlet',
      'whirlee',
      'glubb',
      'mossgrove',
      'briarback',
      'cragmaw',
      'bubblemaw',
      'lanternox',
    ],
  },
];

export const region = (id: string): Region =>
  REGIONS.find((r) => r.id === id) ?? REGIONS[0]!;
export const regionUnlocked = (r: Region, tl: number) =>
  Math.floor(tl) >= r.minLevel;
export const regionsOf = (sp: string) =>
  REGIONS.filter((r) => r.pool.includes(sp));

const BY_ID = new Map(ALL_SPECIES.map((s) => [s.id, s]));
export const species = (id: string): Species => BY_ID.get(id) ?? SPECIES[0]!;
export const isSpecies = (id: unknown): id is string =>
  typeof id === 'string' && BY_ID.has(id);

/** A creature you own (or a wild one). `hp` is current HP during a battle. */
export type Mon = {
  uid: string;
  sp: string;
  level: number;
  xp: number;
  hp: number;
  gleam?: boolean;
};

export const stats = (sp: Species, level: number) => ({
  hp: Math.floor(sp.base.hp * (1 + level * 0.15)) + 10,
  atk: Math.floor(sp.base.atk * (1 + level * 0.1)),
  def: Math.floor(sp.base.def * (1 + level * 0.1)),
  spd: Math.floor(sp.base.spd * (1 + level * 0.1)),
});

export const maxHp = (m: Pick<Mon, 'sp' | 'level'>) =>
  stats(species(m.sp), m.level).hp;

export const movesFor = (m: Pick<Mon, 'sp' | 'level'>): Move[] => {
  const [light, heavy] = ELEMENT_MOVES[species(m.sp).element];
  return [
    MOVES.bonk!,
    MOVES[light]!,
    ...(m.level >= HEAVY_AT ? [MOVES[heavy]!] : []),
  ];
};

/** Same-element bonus when a creature uses a move of its own element. */
export const SAME_BONUS = 1.2;

/** Damage before the hit roll. `roll` is the 0.85–1 random spread; pass 1 for the max. */
export const damage = (
  atk: Pick<Mon, 'sp' | 'level'>,
  def: Pick<Mon, 'sp' | 'level'>,
  move: Move,
  roll = 1
): number => {
  const a = species(atk.sp);
  const d = species(def.sp);
  const sa = stats(a, atk.level);
  const sd = stats(d, def.level);
  const raw =
    (((2 * atk.level) / 5 + 2) * move.power * (sa.atk / sd.def)) / 25 + 2;
  const same = move.element === a.element ? SAME_BONUS : 1;
  return Math.max(
    1,
    Math.floor(raw * same * typeMult(move.element, d.element) * roll)
  );
};

export type Rng = () => number;

/** Seeded RNG (mulberry32) so a date always yields the same daily gleam. */
export const seeded =
  (seed: number): Rng =>
  () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

export type Strike = { move: Move; hit: boolean; dmg: number; mult: number };

/** Resolves one attack. Does not mutate; caller subtracts `dmg` from the defender's hp. */
export const strike = (atk: Mon, def: Mon, move: Move, rng: Rng): Strike => {
  const mult = typeMult(move.element, species(def.sp).element);
  if (rng() > move.acc) return { move, hit: false, dmg: 0, mult };
  return {
    move,
    hit: true,
    dmg: damage(atk, def, move, 0.85 + rng() * 0.15),
    mult,
  };
};

/** Wild creatures mostly pick their best move, sometimes a random one so fights aren't scripted. */
export const foeMove = (foe: Mon, target: Mon, rng: Rng): Move => {
  const moves = movesFor(foe);
  if (rng() < 0.25) return moves[Math.floor(rng() * moves.length)]!;
  return moves.reduce((best, m) =>
    damage(foe, target, m) * m.acc > damage(foe, target, best) * best.acc
      ? m
      : best
  );
};

/** Player moves first on a speed tie. */
export const playerFirst = (me: Mon, foe: Mon) =>
  stats(species(me.sp), me.level).spd >= stats(species(foe.sp), foe.level).spd;

/** Weaker wild creatures are easier to snare; gleaming ones are twice as slippery. */
export const catchChance = (foe: Mon): number => {
  const frac = Math.max(0, foe.hp) / maxHp(foe);
  const p = (0.2 + 0.7 * (1 - frac)) * RARITY_CATCH[rarityOf(foe.sp)];
  return Math.min(0.9, Math.max(0.05, foe.gleam ? p / 2 : p));
};

export const xpToNext = (level: number) => level * 10 + 10;
export const xpReward = (foe: Mon) => foe.level * 8 + 6;

/** The form a creature grows into at this level, or undefined if it doesn't evolve (yet). */
export const evolveOf = (m: Pick<Mon, 'sp' | 'level'>): string | undefined =>
  m.level >= EVOLVE_AT ? EVOLVES[m.sp] : undefined;

/** Adds xp, levelling up as many times as it covers, and evolves once past EVOLVE_AT. Returns the new mon and how many levels it gained. */
export const gainXp = (
  m: Mon,
  amount: number
): { mon: Mon; gained: number } => {
  let { level, xp } = m;
  xp += amount;
  let gained = 0;
  while (level < MAX_LEVEL && xp >= xpToNext(level)) {
    xp -= xpToNext(level);
    level++;
    gained++;
  }
  if (level >= MAX_LEVEL) xp = 0;
  const sp = evolveOf({ sp: m.sp, level }) ?? m.sp;
  return { mon: { ...m, sp, level, xp, hp: maxHp({ sp, level }) }, gained };
};

let uidN = 0;
export const newUid = () =>
  `${Date.now().toString(36)}${(uidN++).toString(36)}`;

export const makeMon = (sp: string, level: number, gleam = false): Mon => ({
  uid: newUid(),
  sp,
  level,
  xp: 0,
  hp: maxHp({ sp, level }),
  ...(gleam ? { gleam: true } : {}),
});

/** Weighted pick from a region's pool: commons often, rares seldom. */
export const pickFrom = (pool: string[], rng: Rng): string => {
  const total = pool.reduce((a, id) => a + RARITY_WEIGHT[rarityOf(id)], 0);
  let r = rng() * total;
  for (const id of pool) {
    r -= RARITY_WEIGHT[rarityOf(id)];
    if (r < 0) return id;
  }
  return pool.at(-1)!;
};

/** A random wild creature from a region, near the team's level and never below the region's level. */
export const wildFor = (
  teamLevel: number,
  rng: Rng,
  where = REGIONS[0]!
): Mon => {
  const sp = pickFrom(where.pool, rng);
  const level = Math.min(
    MAX_LEVEL,
    Math.max(where.minLevel, Math.round(teamLevel) + Math.floor(rng() * 3) - 1)
  );
  return makeMon(sp, level);
};

export const todayUTC = () => new Date().toISOString().slice(0, 10);

const dateSeed = (date: string) =>
  [...date].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

// Before the rotation started, the gleam was a raw hash pick; kept so already-posted days stay the same.
const legacyGleam = (date: string): string =>
  SPECIES[Math.floor(seeded(dateSeed(date))() * SPECIES.length)]!.id;

const ROTATION_START = Date.UTC(2026, 11, 3);
const DAY_MS = 86_400_000;

/** Species order for one 10-day cycle, shuffled per cycle and never starting with the previous day's gleam. */
const cycleOrder = (cycle: number): string[] => {
  const rng = seeded(cycle + 1);
  const order = SPECIES.map((s) => s.id);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const prev =
    cycle === 0 ? legacyGleam('2026-12-02') : cycleOrder(cycle - 1).at(-1);
  if (order[0] === prev) [order[0], order[1]] = [order[1]!, order[0]!];
  return order;
};

const rotationGleam = (date: string): string => {
  const day = Math.floor((Date.parse(date) - ROTATION_START) / DAY_MS);
  if (day < 0) return legacyGleam(date);
  return cycleOrder(Math.floor(day / SPECIES.length))[day % SPECIES.length]!;
};

// From Dec 4 2026 the gleam is drawn from a random region's creatures, evolved forms included.
const REGION_GLEAM_START = Date.UTC(2026, 11, 4);
const dayBefore = (date: string) =>
  new Date(Date.parse(date) - DAY_MS).toISOString().slice(0, 10);

const dayIndex = (date: string) =>
  Math.floor((Date.parse(date) - REGION_GLEAM_START) / DAY_MS);
const gleamRng = (date: string) => seeded(dayIndex(date) * 7919 + 101);

/** The region today's gleam was spotted in (undefined for days before regions existed). */
export const gleamRegionFor = (date: string): Region | undefined => {
  if (dayIndex(date) < 0) return undefined;
  return REGIONS[Math.floor(gleamRng(date)() * REGIONS.length)]!;
};

const gleamMemo = new Map<string, string>();

/** The day's gleaming creature: same species for everyone, once per player per day, never one seen in the previous 3 days. */
export const gleamFor = (date: string): string => {
  const where = gleamRegionFor(date);
  if (!where) return rotationGleam(date);
  const hit = gleamMemo.get(date);
  if (hit) return hit;
  const rng = gleamRng(date);
  rng(); // first draw picked the region
  const recent: string[] = [];
  for (let d = dayBefore(date), i = 0; i < 3; i++, d = dayBefore(d))
    recent.push(gleamFor(d));
  const start = Math.floor(rng() * where.pool.length);
  let sp = where.pool[start]!;
  for (let i = 1; recent.includes(sp) && i < where.pool.length; i++)
    sp = where.pool[(start + i) % where.pool.length]!;
  gleamMemo.set(date, sp);
  return sp;
};

/** The player's saved progress. `mons[0..3]` is the active party; mons[0] leads. */
export type Save = {
  v: 1;
  mons: Mon[];
  wins: number;
  dex: string[];
  gleamDate: string | null;
};

export const MAX_MONS = 40;
export const PARTY = 4;

export const teamLevel = (s: Pick<Save, 'mons'>) => {
  const party = s.mons.slice(0, PARTY);
  return party.length
    ? party.reduce((a, m) => a + m.level, 0) / party.length
    : 1;
};

const isInt = (v: unknown, lo: number, hi: number): v is number =>
  Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;

/** Trust-boundary check for saves the client sends. Returns a clean copy or null. */
export const cleanSave = (raw: unknown): Save | null => {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.mons) || r.mons.length < 1 || r.mons.length > MAX_MONS)
    return null;
  const mons: Mon[] = [];
  for (const m of r.mons as Record<string, unknown>[]) {
    if (typeof m !== 'object' || m === null) return null;
    if (
      typeof m.uid !== 'string' ||
      m.uid.length > 24 ||
      !isSpecies(m.sp) ||
      !isInt(m.level, 1, MAX_LEVEL) ||
      !isInt(m.xp, 0, 10_000)
    )
      return null;
    mons.push({
      uid: m.uid,
      sp: m.sp,
      level: m.level,
      xp: m.xp,
      hp: maxHp({ sp: m.sp, level: m.level }),
      ...(m.gleam === true ? { gleam: true } : {}),
    });
  }
  const dex = Array.isArray(r.dex)
    ? [...new Set((r.dex as unknown[]).filter(isSpecies))]
    : [];
  for (const m of mons) if (!dex.includes(m.sp)) dex.push(m.sp);
  const gleamDate =
    typeof r.gleamDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.gleamDate)
      ? r.gleamDate
      : null;
  return {
    v: 1,
    mons,
    wins: isInt(r.wins, 0, 1_000_000) ? r.wins : 0,
    dex,
    gleamDate,
  };
};

/** Leaderboard score: species discovered first, wins break ties. */
export const scoreOf = (s: Save) =>
  s.dex.length * 100_000 + Math.min(s.wins, 99_999);
