import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SPECIES,
  BOSS_HP,
  bossFor,
  bossKeys,
  bossMissing,
  EVOLVE_AT,
  RANKS,
  REGIONS,
  RING,
  STRONG,
  WEAK,
  MOVES,
  STATUS_CHANCE,
  moveStatus,
  playerFirst,
  strike,
  tickStatus,
  catchChance,
  cleanSave,
  damage,
  gainXp,
  gleamFor,
  gleamRegionFor,
  keeperLevel,
  keeperXpFor,
  regionUnlocked,
  makeMon,
  maxHp,
  movesFor,
  pickFrom,
  rarityOf,
  seeded,
  species,
  stats,
  typeMult,
  wildFor,
  xpToNext,
} from './game.ts';

test('type ring: each element beats the next and is weak to the previous', () => {
  RING.forEach((el, i) => {
    assert.equal(typeMult(el, RING[(i + 1) % 5]!), STRONG);
    assert.equal(typeMult(el, RING[(i + 4) % 5]!), WEAK);
    assert.equal(typeMult(el, el), 1);
  });
  assert.equal(typeMult('ember', 'moss'), STRONG);
  assert.equal(typeMult('brine', 'ember'), STRONG);
  assert.equal(typeMult('ember', 'brine'), WEAK);
  assert.equal(typeMult('ember', 'stone'), 1);
  assert.equal(typeMult('plain', 'gust'), 1);
});

test('damage: exact value, same-element bonus and type advantage', () => {
  const cindrel = { sp: 'cindrel', level: 5 };
  const pebblin = { sp: 'pebblin', level: 5 };
  // atk floor(13*1.5)=19, pebblin def floor(15*1.5)=22: (4*35*19/22)/25+2 = 6.836 → 6
  assert.equal(damage(cindrel, pebblin, MOVES.bonk!), 6);
  // same-element 1.2x, neutral vs stone: (4*50*19/22)/25+2 = 8.909 * 1.2 → 10
  assert.equal(damage(cindrel, pebblin, MOVES.flick!), 10);
  const mossup = { sp: 'mossup', level: 5 };
  const splooch = { sp: 'splooch', level: 5 };
  assert.ok(
    damage(cindrel, mossup, MOVES.flick!) >
      damage(cindrel, splooch, MOVES.flick!) * 1.8
  );
  assert.ok(
    damage(cindrel, pebblin, MOVES.flick!, 0.85) <=
      damage(cindrel, pebblin, MOVES.flick!)
  );
  assert.ok(
    damage(
      { sp: 'wickit', level: 1 },
      { sp: 'grumbo', level: 30 },
      MOVES.bonk!
    ) >= 1
  );
});

test('heavy move unlocks at level 5', () => {
  assert.deepEqual(
    movesFor({ sp: 'glubb', level: 4 }).map((m) => m.id),
    ['bonk', 'spray']
  );
  assert.deepEqual(
    movesFor({ sp: 'glubb', level: 5 }).map((m) => m.id),
    ['bonk', 'spray', 'under']
  );
});

test('catch chance rises as the wild creature weakens; gleams are harder', () => {
  const m = makeMon('whirlee', 4);
  const full = catchChance(m);
  const low = catchChance({ ...m, hp: 1 });
  assert.ok(low > full);
  assert.ok(catchChance({ ...m, hp: 1, gleam: true }) < low);
  assert.ok(full >= 0.05 && low <= 0.9);
});

test('xp levels up across several thresholds and refills hp', () => {
  const m = { ...makeMon('mossup', 1), hp: 1 };
  const { mon, gained } = gainXp(m, xpToNext(1) + xpToNext(2) + 3);
  assert.equal(gained, 2);
  assert.equal(mon.level, 3);
  assert.equal(mon.xp, 3);
  assert.equal(mon.hp, maxHp(mon));
});

test('daily gleam is stable per date and keeps already-posted days', () => {
  assert.equal(gleamFor('2026-11-28'), gleamFor('2026-11-28'));
  assert.equal(gleamFor('2026-11-29'), 'mossup');
  assert.equal(gleamFor('2026-12-02'), 'pebblin');
});

test('daily gleam rotates through every species before regions start', () => {
  const day = (n: number) =>
    new Date(Date.UTC(2026, 11, 2) + n * 86_400_000).toISOString().slice(0, 10);
  assert.equal(gleamFor('2026-12-03'), 'whirlee');
  assert.equal(gleamRegionFor('2026-12-03'), undefined);
  assert.notEqual(gleamFor(day(1)), gleamFor(day(0)));
});

test('region gleams: from that region, no repeat within 3 days, every form shows up', () => {
  const day = (n: number) =>
    new Date(Date.UTC(2026, 11, 4) + n * 86_400_000).toISOString().slice(0, 10);
  const seen = new Set<string>();
  for (let n = 0; n < 400; n++) {
    const sp = gleamFor(day(n));
    const where = gleamRegionFor(day(n))!;
    assert.ok(where.pool.includes(sp), day(n));
    for (let k = 1; k <= 3 && n - k >= -1; k++)
      assert.notEqual(sp, gleamFor(day(n - k)), day(n));
    seen.add(sp);
  }
  assert.equal(seen.size, ALL_SPECIES.length);
});

test('creatures evolve at EVOLVE_AT into a stronger form, once', () => {
  const m = makeMon('cindrel', EVOLVE_AT - 1);
  const { mon } = gainXp(m, xpToNext(EVOLVE_AT - 1));
  assert.equal(mon.level, EVOLVE_AT);
  assert.equal(mon.sp, 'blazevale');
  assert.equal(species('blazevale').element, 'ember');
  assert.ok(
    stats(species('blazevale'), 12).atk > stats(species('cindrel'), 12).atk
  );
  assert.equal(mon.hp, maxHp(mon));
  assert.equal(gainXp(mon, 500).mon.sp, 'blazevale');
  assert.equal(gainXp(makeMon('mossup', 3), 5).mon.sp, 'mossup');
  // a creature already past the level evolves on its next xp gain
  assert.equal(gainXp(makeMon('glubb', 20), 0).mon.sp, 'bubblemaw');
});

test('regions: every form lives somewhere, wilds come from the pool at region level', () => {
  const found = new Set(REGIONS.flatMap((r) => r.pool));
  for (const s of ALL_SPECIES) assert.ok(found.has(s.id), s.id);
  const rng = seeded(42);
  for (const r of REGIONS)
    for (let i = 0; i < 50; i++) {
      const w = wildFor(1, rng, r);
      assert.ok(r.pool.includes(w.sp));
      assert.ok(w.level >= r.minLevel);
    }
});

test('rarity: S is met least often and is hardest to catch, D the reverse', () => {
  const pool = ['mossup', 'blazevale'];
  const rng = seeded(7);
  let rare = 0;
  for (let i = 0; i < 8600; i++)
    if (pickFrom(pool, rng) === 'blazevale') rare++;
  assert.ok(rare > 450 && rare < 750, String(rare)); // weight 0.6 of 8.6 = 600
  for (const sp of ALL_SPECIES) assert.ok(RANKS.includes(rarityOf(sp.id)));
  assert.equal(rarityOf('blazevale'), 'S');
  assert.equal(rarityOf('mossup'), 'D');
  const low = (sp: string) => catchChance({ ...makeMon(sp, 12), hp: 1 });
  assert.ok(low('blazevale') < low('mossgrove')); // S < A
  assert.ok(low('mossgrove') < low('wickit')); // A < B
  assert.ok(low('wickit') < low('glubb')); // B < C
  assert.ok(low('glubb') < low('mossup')); // C < D
});

test('keeper level grows with wins, species and creatures, and unlocks regions', () => {
  const save = (wins: number, dex: number, mons: number) => ({
    wins,
    dex: Array.from({ length: dex }, (_, i) => String(i)),
    mons: Array.from({ length: mons }, () => makeMon('mossup', 3)),
  });
  assert.equal(keeperXpFor(20), 3610);
  assert.equal(keeperLevel(save(0, 1, 1)), 3); // a brand-new keeper: 65 xp
  assert.equal(keeperLevel(save(0, 0, 0)), 1);
  // 3610 xp exactly reaches Lv 20 and opens Starfall Peak
  const lv20 = save(216, 20, 30); // 2160 + 1000 + 450 = 3610
  assert.equal(keeperLevel(lv20), 20);
  assert.equal(keeperLevel(save(215, 20, 30)), 19);
  const peak = REGIONS.find((r) => r.id === 'starfall')!;
  assert.ok(regionUnlocked(peak, 20));
  assert.ok(!regionUnlocked(peak, 19));
  assert.ok(regionUnlocked(REGIONS[0]!, 1));
  for (const r of REGIONS) assert.ok(r.keeper >= 1 && r.keeper <= 20);
});

test('region bosses: strong, uncatchable, worth keeper xp, and saved', () => {
  for (const r of REGIONS) {
    const b = bossFor(r, 1);
    assert.equal(b.sp, r.boss.sp);
    assert.ok(b.boss);
    assert.ok(b.level >= r.minLevel + 6);
    assert.equal(b.hp, maxHp({ sp: b.sp, level: b.level }) * BOSS_HP);
    assert.equal(catchChance({ ...b, hp: 1 }), 0);
  }
  assert.equal(bossFor(REGIONS[0]!, 10).level, 13); // team Lv 10 → boss Lv 13
  const base = { wins: 0, dex: [], mons: [] };
  assert.equal(keeperLevel({ ...base, bosses: ['hollow'] }), 5); // 200 xp
  const s = cleanSave({
    mons: [{ uid: 'a', sp: 'glubb', level: 3, xp: 0 }],
    bosses: ['hollow', 'hollow', 'nowhere', 7],
  })!;
  assert.deepEqual(s.bosses, ['hollow']);
  assert.deepEqual(
    cleanSave({ mons: [{ uid: 'a', sp: 'glubb', level: 3, xp: 0 }] })!.bosses,
    []
  );
});

test('a boss only fights once every common creature of its region is caught', () => {
  const hollow = REGIONS.find((r) => r.id === 'hollow')!;
  assert.deepEqual(bossKeys(hollow), [
    'mossup',
    'splooch',
    'pebblin',
    'puffwing',
  ]);
  assert.deepEqual(bossMissing(hollow, ['mossup', 'pebblin']), [
    'splooch',
    'puffwing',
  ]);
  assert.deepEqual(bossMissing(hollow, bossKeys(hollow)), []);
  // Elder Thicket has no D-rank creatures, so its C-ranks are the key
  const thicket = REGIONS.find((r) => r.id === 'thicket')!;
  assert.deepEqual(bossKeys(thicket), ['thornlet', 'glubb']);
  for (const r of REGIONS) assert.ok(bossKeys(r).length > 0, r.id);
});

test('status effects: heavy moves cause them, and each one changes the battle', () => {
  assert.equal(moveStatus(MOVES.kiln!), 'burn');
  assert.equal(moveStatus(MOVES.flick!), undefined);
  assert.equal(moveStatus(MOVES.bonk!), undefined);
  const a = makeMon('cindrel', 10);
  const d = makeMon('pebblin', 10);
  // rolls: hit, damage spread, status roll under STATUS_CHANCE
  const rolls = [0, 1, STATUS_CHANCE - 0.01];
  const hit = strike(a, d, MOVES.kiln!, () => rolls.shift()!);
  assert.equal(hit.effect, 'burn');
  // no second status on top of one
  const burned = { ...d, status: { kind: 'burn' as const, turns: 3 } };
  const again = [0, 1, 0];
  assert.equal(
    strike(a, burned, MOVES.kiln!, () => again.shift()!).effect,
    undefined
  );
  // burn ticks 1/12 max HP and wears off after its turns
  let m = burned;
  for (let i = 0; i < 3; i++) {
    const t = tickStatus(m);
    assert.equal(t.dmg, Math.max(1, Math.floor(maxHp(d) / 12)));
    m = t.mon;
  }
  assert.equal(m.status, undefined);
  // crack and soak change damage; dizzy lowers accuracy; root moves last
  const base = damage(a, d, MOVES.flick!);
  assert.ok(
    damage(a, { ...d, status: { kind: 'crack', turns: 1 } }, MOVES.flick!) >
      base
  );
  assert.ok(
    damage({ ...a, status: { kind: 'soak', turns: 1 } }, d, MOVES.flick!) < base
  );
  assert.equal(
    strike(
      { ...a, status: { kind: 'dizzy', turns: 1 } },
      d,
      MOVES.bonk!,
      () => 0.8
    ).hit,
    false
  );
  const fast = makeMon('puffwing', 10);
  assert.ok(playerFirst(fast, d));
  assert.ok(!playerFirst({ ...fast, status: { kind: 'root', turns: 1 } }, d));
});

test('cleanSave rejects bad input and recomputes hp', () => {
  assert.equal(cleanSave(null), null);
  assert.equal(cleanSave({ mons: [] }), null);
  assert.equal(
    cleanSave({ mons: [{ uid: 'a', sp: 'nope', level: 1, xp: 0 }] }),
    null
  );
  assert.equal(
    cleanSave({ mons: [{ uid: 'a', sp: 'glubb', level: 99, xp: 0 }] }),
    null
  );
  const s = cleanSave({
    mons: [{ uid: 'a', sp: 'glubb', level: 3, xp: 2, hp: 9999 }],
    wins: 4,
    dex: ['wickit', 'bad'],
  })!;
  assert.equal(s.mons[0]!.hp, maxHp({ sp: 'glubb', level: 3 }));
  assert.deepEqual(s.dex, ['wickit', 'glubb']);
  assert.ok(
    cleanSave({ mons: [{ uid: 'b', sp: 'cragmaw', level: 15, xp: 0 }] })
  );
});
