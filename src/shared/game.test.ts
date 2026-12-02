import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RING,
  STRONG,
  WEAK,
  MOVES,
  catchChance,
  cleanSave,
  damage,
  gainXp,
  gleamFor,
  makeMon,
  maxHp,
  movesFor,
  typeMult,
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

test('daily gleam rotates through every species with no back-to-back repeats', () => {
  const day = (n: number) =>
    new Date(Date.UTC(2026, 11, 2) + n * 86_400_000).toISOString().slice(0, 10);
  for (let n = 1; n <= 400; n++)
    assert.notEqual(gleamFor(day(n)), gleamFor(day(n - 1)), day(n));
  for (let c = 0; c < 5; c++) {
    const seen = new Set(
      Array.from({ length: 10 }, (_, i) => gleamFor(day(1 + c * 10 + i)))
    );
    assert.equal(seen.size, 10);
  }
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
});
