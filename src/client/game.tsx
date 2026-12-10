import './index.css';

import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import type { GleamResponse, InitResponse } from '../shared/api';
import {
  ALL_SPECIES,
  bossFor,
  bossKeys,
  bossMissing,
  ELEMENT_LABEL,
  EVOLVE_AT,
  EVOLVES,
  EVOLVED_FROM,
  HEAVY_AT,
  MAX_KEEPER,
  STATUS_CHANCE,
  STATUS_INFO,
  STATUS_TURNS,
  MAX_MONS,
  PARTY,
  REGIONS,
  RING,
  type Region,
  STARTERS,
  catchChance,
  foeMove,
  gainXp,
  gleamRegionFor,
  keeperLevel,
  keeperXp,
  keeperXpFor,
  makeMon,
  maxHp,
  stats,
  MAX_LEVEL,
  movesFor,
  moveStatus,
  tickStatus,
  newUid,
  playerFirst,
  rarityOf,
  region,
  regionUnlocked,
  regionsOf,
  species,
  strike,
  teamLevel,
  todayUTC,
  typeMult,
  wildFor,
  xpReward,
  xpToNext,
  type Mon,
  type Move,
  type MoveElement,
  type Save,
} from '../shared/game';
import { Critter, type Anim } from './Critter';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const nameOf = (m: Mon) => species(m.sp).name;

const El = ({ el }: { el: MoveElement }) => (
  <span className={`el el-${el}`}>{ELEMENT_LABEL[el]}</span>
);

const Rar = ({ sp }: { sp: string }) => {
  const r = rarityOf(sp);
  return (
    <span className={`rar rar-${r}`} aria-label={`Rank ${r}`}>
      {r} rank
    </span>
  );
};

const St = ({ m }: { m: Mon }) =>
  m.status ? (
    <span
      className={`rar st st-${m.status.kind}`}
      title={STATUS_INFO[m.status.kind].what}
    >
      {STATUS_INFO[m.status.kind].icon} {STATUS_INFO[m.status.kind].label}{' '}
      {m.status.turns}
    </span>
  ) : null;

const Hp = ({ m }: { m: Mon }) => {
  const f = Math.max(0, m.hp) / maxHp(m);
  return (
    <div className="hp-row" aria-label={`HP ${m.hp} of ${maxHp(m)}`}>
      <b aria-hidden>HP</b>
      <div className="hp">
        <i
          style={{ width: `${f * 100}%` }}
          className={f < 0.25 ? 'low' : f < 0.5 ? 'mid' : ''}
        />
      </div>
    </div>
  );
};

type Side = 'me' | 'foe';
type Pop = {
  id: number;
  side: Side;
  text: string;
  kind: 'dmg' | 'super' | 'weak' | 'miss';
};
type End = {
  kind: 'win' | 'caught' | 'lost' | 'fled';
  title: string;
  lines: string[];
  next: Save;
  evo: { from: string; to: string } | null;
};
type BS = { party: Mon[]; foe: Mon; active: number };

let popId = 0;

const Battle = ({
  save,
  foe0,
  gleam,
  bossAt,
  onDone,
}: {
  save: Save;
  foe0: Mon;
  gleam: boolean;
  bossAt: Region | null;
  onDone: (s: Save, caught: boolean) => void;
}) => {
  const [view, setView] = useState<BS>(() => ({
    party: save.mons.slice(0, PARTY).map((m) => ({ ...m, hp: maxHp(m) })),
    foe: foe0,
    active: 0,
  }));
  // async turn code reads the ref; render reads `view`
  const S = useRef(view);
  const commit = (next: BS) => {
    S.current = next;
    setView(next);
  };
  const fought = useRef(new Set([save.mons[0]!.uid]));
  const over = useRef(false);
  const [anim, setAnim] = useState<Record<Side, Anim>>({
    me: 'enter',
    foe: 'enter',
  });
  const [log, setLog] = useState(
    (bossAt
      ? `The ${bossAt.boss.title}, ${nameOf(foe0)}, blocks the way! Bosses can't be snared.`
      : `${gleam ? 'A gleaming' : 'A wild'} ${nameOf(foe0)} appeared!`) +
      // first battle of a new player: say what to do without blocking the fight
      (save.wins === 0 && save.mons.length === 1
        ? ' Tap a move below to attack. Lower its HP to win, or Snare it for your collection.'
        : '')
  );
  const [busy, setBusy] = useState(true);
  const [fx, setFx] = useState<{
    id: number;
    side: Side;
    el: MoveElement;
  } | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [snare, setSnare] = useState<'' | 'throw' | 'shake' | 'lock' | 'burst'>(
    ''
  );
  const [end, setEnd] = useState<End | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setAnim({ me: 'idle', foe: 'idle' });
      setBusy(false);
    }, 700);
    return () => clearTimeout(t);
  }, []);

  const label = (side: Side, m: Mon) =>
    side !== 'foe'
      ? nameOf(m)
      : bossAt
        ? `The ${bossAt.boss.title}`
        : `${gleam ? 'Gleaming' : 'Wild'} ${nameOf(m)}`;
  const pop = (side: Side, text: string, kind: Pop['kind']) => {
    const p = { id: ++popId, side, text, kind };
    setPops((ps) => [...ps, p]);
    setTimeout(() => setPops((ps) => ps.filter((x) => x.id !== p.id)), 1100);
  };
  const setOne = (side: Side, a: Anim) => setAnim((x) => ({ ...x, [side]: a }));

  /** One attack with its animation. Returns true if the defender fainted. */
  const hitStep = async (from: Side, move: Move) => {
    const s = S.current;
    const to: Side = from === 'me' ? 'foe' : 'me';
    const a = from === 'me' ? s.party[s.active]! : s.foe;
    const d = from === 'me' ? s.foe : s.party[s.active]!;
    setLog(`${label(from, a)} used ${move.name}!`);
    setOne(from, 'lunge');
    await sleep(280);
    const r = strike(a, d, move, Math.random);
    if (!r.hit) {
      pop(to, 'Miss', 'miss');
      setLog(`${label(from, a)}'s ${move.name} missed!`);
    } else {
      setFx({ id: ++popId, side: to, el: move.element });
      setOne(to, 'hit');
      const hit: Mon = {
        ...d,
        hp: Math.max(0, d.hp - r.dmg),
        ...(r.effect
          ? { status: { kind: r.effect, turns: STATUS_TURNS } }
          : {}),
      };
      commit(
        to === 'foe'
          ? { ...s, foe: hit }
          : {
              ...s,
              party: s.party.map((m, i) => (i === s.active ? hit : m)),
            }
      );
      pop(to, `-${r.dmg}`, r.mult > 1 ? 'super' : r.mult < 1 ? 'weak' : 'dmg');
      if (r.mult > 1)
        setLog(
          `${move.name} is strong against ${ELEMENT_LABEL[species(d.sp).element]}!`
        );
      if (r.mult < 1) setLog(`${move.name} barely scratched ${label(to, d)}.`);
    }
    await sleep(700);
    setAnim({ me: 'idle', foe: 'idle' });
    const now =
      to === 'foe' ? S.current.foe : S.current.party[S.current.active]!;
    if (now.hp > 0) {
      if (r.effect) {
        const st = STATUS_INFO[r.effect];
        setLog(
          `${st.icon} ${label(to, now)} is ${st.label.toLowerCase()}: it ${st.what}.`
        );
        await sleep(900);
      }
      return false;
    }
    setOne(to, 'faint');
    setLog(`${label(to, now)} fainted!`);
    await sleep(900);
    return true;
  };

  const finish = (kind: End['kind']) => {
    over.current = true;
    const s = S.current;
    const foe = s.foe;
    const lines: string[] = [];
    let mons = save.mons;
    const dex = new Set(save.dex);
    let evo: End['evo'] = null;
    if (kind === 'win' || kind === 'caught') {
      const xp =
        kind === 'caught'
          ? Math.floor(xpReward(foe) / 2)
          : xpReward(foe) * (bossAt ? 2 : 1);
      lines.push(`+${xp} XP to fighters, half to the rest of the party`);
      mons = mons.map((m, i) => {
        if (i >= PARTY) return m;
        const { mon, gained } = gainXp(
          m,
          fought.current.has(m.uid) ? xp : Math.floor(xp / 2)
        );
        if (gained) lines.push(`${nameOf(m)} grew to Lv ${mon.level}!`);
        if (m.level < HEAVY_AT && mon.level >= HEAVY_AT)
          lines.push(`${nameOf(m)} learned ${movesFor(mon)[2]!.name}!`);
        if (mon.sp !== m.sp) {
          lines.push(`${nameOf(m)} evolved into ${nameOf(mon)}!`);
          evo ??= { from: m.sp, to: mon.sp };
          dex.add(mon.sp);
        }
        return mon;
      });
    }
    if (kind === 'caught') {
      if (mons.length < MAX_MONS)
        mons = [...mons, { ...foe, uid: newUid(), hp: maxHp(foe), xp: 0 }];
      else lines.push('Your den is full, so it wandered home.');
      if (!save.dex.includes(foe.sp))
        lines.unshift(`New species in your Bramblebook!`);
      dex.add(foe.sp);
    }
    if (kind === 'lost')
      lines.push('Your team limped back to camp and is resting up.');
    const bosses = save.bosses ?? [];
    const conquered = kind === 'win' && !!bossAt && !bosses.includes(bossAt.id);
    if (conquered) lines.unshift(`You conquered ${bossAt.name}!`);
    const next: Save = {
      ...save,
      bosses: conquered ? [...bosses, bossAt.id] : bosses,
      mons,
      wins: save.wins + (kind === 'win' ? 1 : 0),
      dex: [...dex],
      gleamDate: gleam ? todayUTC() : save.gleamDate,
    };
    const kl0 = keeperLevel(save);
    const kl1 = keeperLevel(next);
    if (kl1 > kl0) {
      lines.push(`Keeper level up! You're now Lv ${kl1}.`);
      for (const r of REGIONS)
        if (r.keeper > kl0 && r.keeper <= kl1)
          lines.push(`New region open: ${r.name}!`);
    }
    const title = {
      win: conquered ? 'Region conquered!' : 'Victory!',
      caught: `${gleam ? 'Gleaming ' : ''}${nameOf(foe)} caught!`,
      lost: 'Your team fainted',
      fled: 'Got away safely',
    }[kind];
    setEnd({ kind, title, lines, next, evo });
  };

  /** Bring in the next healthy creature, or lose. */
  const meFainted = async () => {
    const s = S.current;
    const next = s.party.findIndex((m) => m.hp > 0);
    if (next < 0) return finish('lost');
    commit({ ...s, active: next });
    fought.current.add(s.party[next]!.uid);
    setLog(`Go, ${nameOf(s.party[next]!)}!`);
    setOne('me', 'enter');
    await sleep(650);
    setOne('me', 'idle');
  };

  /** End of a round: burn damage and status countdown for both creatures on the field. */
  const endRound = async () => {
    for (const side of ['me', 'foe'] as const) {
      if (over.current) return;
      const s = S.current;
      const m = side === 'foe' ? s.foe : s.party[s.active]!;
      if (!m.status || m.hp <= 0) continue;
      const { mon, dmg } = tickStatus(m);
      commit(
        side === 'foe'
          ? { ...s, foe: mon }
          : { ...s, party: s.party.map((x, i) => (i === s.active ? mon : x)) }
      );
      if (dmg) {
        pop(side, `-${dmg}`, 'dmg');
        setLog(`🔥 ${label(side, m)} is hurt by its burn!`);
        setOne(side, 'hit');
        await sleep(650);
        setOne(side, 'idle');
      } else if (!mon.status) {
        setLog(
          `${label(side, m)} is no longer ${STATUS_INFO[m.status.kind].label.toLowerCase()}.`
        );
        await sleep(600);
      }
      if (mon.hp > 0) continue;
      setOne(side, 'faint');
      setLog(`${label(side, mon)} fainted!`);
      await sleep(900);
      if (side === 'foe') return finish('win');
      return meFainted();
    }
  };

  const foeTurn = async () => {
    const s = S.current;
    if (await hitStep('foe', foeMove(s.foe, s.party[s.active]!, Math.random)))
      await meFainted();
  };

  const act = async (fn: () => Promise<void>) => {
    if (busy || end) return;
    setBusy(true);
    await fn();
    setBusy(false);
  };

  const attack = (move: Move) =>
    act(async () => {
      const s = S.current;
      const order: Side[] = playerFirst(s.party[s.active]!, s.foe)
        ? ['me', 'foe']
        : ['foe', 'me'];
      for (const side of order) {
        if (side === 'me') {
          if (await hitStep('me', move)) return finish('win');
        } else if (
          await hitStep(
            'foe',
            foeMove(
              S.current.foe,
              S.current.party[S.current.active]!,
              Math.random
            )
          )
        ) {
          return meFainted();
        }
      }
      await endRound();
    });

  const tryCatch = () =>
    act(async () => {
      const foe = S.current.foe;
      const ok = Math.random() < catchChance(foe);
      setLog('You toss a bramble snare…');
      setSnare('throw');
      await sleep(500);
      setOne('foe', 'caught');
      setSnare('shake');
      await sleep(ok ? 1600 : 1000);
      if (ok) {
        setSnare('lock');
        setLog(`Gotcha! ${nameOf(foe)} joined your team!`);
        await sleep(800);
        return finish('caught');
      }
      setSnare('burst');
      setOne('foe', 'enter');
      setLog(`${nameOf(foe)} wriggled free!`);
      await sleep(700);
      setSnare('');
      setOne('foe', 'idle');
      await foeTurn();
      await endRound();
    });

  const swap = (i: number) =>
    act(async () => {
      setOne('me', 'gone');
      await sleep(300);
      commit({ ...S.current, active: i });
      fought.current.add(S.current.party[i]!.uid);
      setLog(`Go, ${nameOf(S.current.party[i]!)}!`);
      setOne('me', 'enter');
      await sleep(600);
      setOne('me', 'idle');
      await foeTurn();
      await endRound();
    });

  const run = () =>
    act(async () => {
      setOne('me', 'gone');
      setLog('You slipped back into the bramble.');
      await sleep(500);
      finish('fled');
    });

  const me = view.party[view.active]!;
  const foe = view.foe;
  const meEl = species(me.sp).element;
  const foeEl = species(foe.sp).element;
  const locked = busy || !!end;

  return (
    <div className="screen battle">
      <div className={`arena bg-${foeEl}`}>
        <div className="info foe-info">
          <div className="info-top">
            <b>
              {gleam ? '✦ ' : bossAt ? '♛ ' : ''}
              {nameOf(foe)}
            </b>
            <span>Lv {foe.level}</span>
          </div>
          <div className="tags">
            <El el={foeEl} />
            {bossAt ? (
              <span className="rar rar-boss">Boss</span>
            ) : (
              <Rar sp={foe.sp} />
            )}
            <St m={foe} />
          </div>
          <Hp m={foe} />
        </div>
        <div className={`spot foe-spot ${bossAt ? 'boss-spot' : ''}`}>
          <Critter
            sp={foe.sp}
            anim={anim.foe}
            flip
            size={128}
            gleam={foe.gleam}
          />
          {snare && <div className={`snare s-${snare}`} aria-hidden />}
        </div>
        <div className="spot me-spot">
          <Critter sp={me.sp} anim={anim.me} size={144} />
        </div>
        <div className="info me-info">
          <div className="info-top">
            <b>{nameOf(me)}</b>
            <span>Lv {me.level}</span>
          </div>
          <div className="tags">
            <El el={meEl} />
            <St m={me} />
          </div>
          <Hp m={me} />
          <div className="hp-num">
            {me.hp}/{maxHp(me)}
          </div>
        </div>
        {fx && (
          <div
            key={fx.id}
            className={`fx fx-${fx.side} el-bg-${fx.el}`}
            aria-hidden
          />
        )}
        {pops.map((p) => (
          <div key={p.id} className={`pop pop-${p.side} pop-${p.kind}`}>
            {p.text}
            {p.kind === 'super' && <small>strong!</small>}
            {p.kind === 'weak' && <small>weak</small>}
          </div>
        ))}
      </div>

      <div className="log" aria-live="polite">
        {log}
      </div>

      <div className="actions">
        {movesFor(me).map((m) => {
          const mult = typeMult(m.element, foeEl);
          const eff = moveStatus(m);
          return (
            <button
              key={m.id}
              className={`move el-edge-${m.element}`}
              disabled={locked}
              onClick={() => attack(m)}
            >
              <b>{m.name}</b>
              <span>
                <El el={m.element} />{' '}
                <span className="stat">
                  Power {m.power} · {Math.round(m.acc * 100)}% hit
                </span>
                {mult > 1 && <em className="good"> strong</em>}
                {mult < 1 && <em className="bad"> weak</em>}
                {eff && (
                  <span className="stat">
                    {' '}
                    · {Math.round(STATUS_CHANCE * 100)}% {STATUS_INFO[eff].icon}
                  </span>
                )}
              </span>
            </button>
          );
        })}
        <button
          className="move catch"
          disabled={locked || !!bossAt}
          onClick={() => void tryCatch()}
        >
          <b>Snare</b>
          <span>
            {bossAt
              ? "Bosses can't be snared"
              : `${Math.round(catchChance(foe) * 100)}% catch chance`}
          </span>
        </button>
      </div>
      <div className="bench">
        {view.party.map((m, i) => (
          <button
            key={m.uid}
            className={`bench-mon ${i === view.active ? 'on' : ''}`}
            disabled={locked || i === view.active || m.hp <= 0}
            onClick={() => swap(i)}
            aria-label={`Swap to ${nameOf(m)}`}
          >
            <Critter sp={m.sp} size={34} anim={m.hp <= 0 ? 'gone' : 'idle'} />
            <i style={{ width: `${(m.hp / maxHp(m)) * 100}%` }} />
          </button>
        ))}
        <button className="run" disabled={locked} onClick={() => void run()}>
          Run
        </button>
      </div>

      {end && (
        <div className="overlay">
          <div className={`sheet end-${end.kind}`}>
            {end.evo ? (
              <div className="evolve" aria-hidden>
                <div className="evo-old">
                  <Critter sp={end.evo.from} size={110} />
                </div>
                <div className="evo-new">
                  <Critter sp={end.evo.to} size={110} />
                </div>
              </div>
            ) : (
              end.kind === 'caught' && (
                <Critter sp={foe.sp} size={110} gleam={foe.gleam} />
              )
            )}
            <h2>{end.title}</h2>
            {end.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <button
              className="btn big"
              onClick={() => onDone(end.next, end.kind === 'caught')}
            >
              Back to camp
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const STAT_MAX = { hp: 140, atk: 70, def: 70, spd: 70 };

/** Everything about one creature: stats, moves, evolution, matchups and where it lives. Unfound creatures stay a mystery. */
const CreatureSheet = ({
  sp: id,
  mon,
  seen,
  dex,
  kl,
  isLead,
  onLead,
  onClose,
}: {
  sp: string;
  mon: Mon | undefined;
  seen: boolean;
  dex: string[];
  kl: number;
  isLead: boolean;
  onLead: () => void;
  onClose: () => void;
}) => {
  const sp = species(id);
  const level = mon?.level ?? 1;
  const st = stats(sp, level);
  const strongVs = RING.find((e) => typeMult(sp.element, e) > 1)!;
  const weakTo = RING.find((e) => typeMult(e, sp.element) > 1)!;
  const evoTo = EVOLVES[id];
  const evoFrom = EVOLVED_FROM[id];
  const bossOf = REGIONS.find((r) => r.boss.sp === id);
  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="sheet creature-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={seen ? sp.name : 'Unknown creature'}
      >
        <div className={seen ? '' : 'unseen'}>
          <Critter sp={id} size={104} gleam={mon?.gleam} />
        </div>
        <h2>
          {seen ? sp.name : '???'}
          {mon && <span className="meta"> Lv {mon.level}</span>}
        </h2>
        <div className="tags center">
          <El el={sp.element} />
          <Rar sp={id} />
        </div>
        {seen ? (
          <>
            <p className="blurb">{sp.blurb}</p>
            {mon && (
              <div
                className="xp"
                aria-label={`XP ${mon.xp} of ${xpToNext(mon.level)}`}
              >
                <i
                  style={{
                    width: `${(mon.xp / xpToNext(mon.level)) * 100}%`,
                  }}
                />
              </div>
            )}
            <h3>{mon ? `Stats at Lv ${level}` : 'Stats at Lv 1'}</h3>
            <div className="statbars">
              {(
                [
                  ['HP', 'hp'],
                  ['Attack', 'atk'],
                  ['Defence', 'def'],
                  ['Speed', 'spd'],
                ] as const
              ).map(([label, k]) => (
                <div key={k} className="statbar">
                  <span>{label}</span>
                  <div className="xp">
                    <i
                      style={{
                        width: `${Math.min(100, (st[k] / STAT_MAX[k]) * 100)}%`,
                      }}
                    />
                  </div>
                  <b>{st[k]}</b>
                </div>
              ))}
            </div>
            <h3>Moves</h3>
            <ul className="movelist">
              {movesFor({ sp: id, level: MAX_LEVEL }).map((m, i) => {
                const eff = moveStatus(m);
                const at = i === 2 ? HEAVY_AT : 1;
                return (
                  <li key={m.id} className={level < at && mon ? 'locked' : ''}>
                    <b>{m.name}</b>
                    <El el={m.element} />
                    <span className="meta">
                      Power {m.power} · {Math.round(m.acc * 100)}% hit
                      {eff &&
                        ` · ${Math.round(STATUS_CHANCE * 100)}% ${STATUS_INFO[eff].icon} ${STATUS_INFO[eff].label.toLowerCase()}`}
                      {' · '}from Lv {at}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="meta">
            Not found yet. Catch one to learn its stats and moves.
          </p>
        )}
        <h3>Facts</h3>
        <ul className="facts">
          <li>
            Strong against <El el={strongVs} /> · weak to <El el={weakTo} />
          </li>
          <li>
            {evoTo
              ? `Evolves into ${dex.includes(evoTo) ? species(evoTo).name : '???'} at Lv ${EVOLVE_AT}`
              : evoFrom
                ? `Evolves from ${species(evoFrom).name} at Lv ${EVOLVE_AT} (1.25× stats)`
                : 'Ancient: does not evolve'}
          </li>
          <li>
            Found in:{' '}
            {regionsOf(id)
              .map((r) => `${regionUnlocked(r, kl) ? '📍' : '🔒'} ${r.name}`)
              .join(' · ')}
          </li>
          {bossOf && (
            <li>
              ♛ Boss of {bossOf.name} ({bossOf.boss.title})
            </li>
          )}
        </ul>
        <div className="sheet-actions">
          {mon && !isLead && (
            <button className="btn" onClick={onLead}>
              Make lead
            </button>
          )}
          <button className="btn ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const Starter = ({ onPick }: { onPick: (sp: string) => void }) => (
  <div className="screen center">
    <div className="brand big">Bramblebound</div>
    <p className="sub center-text">
      Creatures hide in the bramble. Pick a first companion, and your first
      fight starts right away.
    </p>
    <div className="starters">
      {STARTERS.map((id) => {
        const s = species(id);
        return (
          <button key={id} className="starter" onClick={() => onPick(id)}>
            <Critter sp={id} size={92} />
            <b>{s.name}</b>
            <El el={s.element} />
          </button>
        );
      })}
    </div>
  </div>
);

const Ring = () => (
  <div className="ring">
    {RING.map((el, i) => (
      <span key={el}>
        <El el={el} />
        {i < RING.length - 1 && <span className="arrow">›</span>}
      </span>
    ))}
    <span className="arrow">›</span>
    <El el={RING[0]!} />
  </div>
);

const Camp = ({
  init,
  save,
  where,
  onWhere,
  onWander,
  onBoss,
  onGleam,
  onLead,
}: {
  init: InitResponse;
  save: Save;
  where: string;
  onWhere: (id: string) => void;
  onWander: () => void;
  onBoss: () => void;
  onGleam: () => void;
  onLead: (uid: string) => void;
}) => {
  const [modal, setModal] = useState<'help' | 'board' | 'book' | null>(null);
  const [bookAt, setBookAt] = useState<string>('all');
  const [detail, setDetail] = useState<{ sp: string; uid?: string } | null>(
    null
  );
  const detailMon = detail?.uid
    ? save.mons.find((m) => m.uid === detail.uid)
    : undefined;
  const kl = keeperLevel(save);
  const kx = keeperXp(save);
  const nextRegion = REGIONS.find((r) => r.keeper > kl);
  const won = save.bosses ?? [];
  const here = region(where);
  const missing = bossMissing(here, save.dex);
  const gleamAt = gleamRegionFor(init.gleam.date);
  const lead = save.mons[0]!;
  const ls = species(lead.sp);
  const tried = save.gleamDate === init.gleam.date;
  return (
    <div className="screen camp">
      <div className="top">
        <div className="brand">Bramblebound</div>
        <div className="top-right">
          <button className="chip-btn" onClick={() => setModal('board')}>
            Keepers
          </button>
          <button
            className="help"
            onClick={() => setModal('help')}
            aria-label="How to play"
          >
            ?
          </button>
        </div>
      </div>

      <div
        className="keeper"
        aria-label={`Keeper level ${kl}, ${kx} of ${keeperXpFor(kl + 1)} XP`}
      >
        <b>Keeper Lv {kl}</b>
        <div className="xp">
          <i
            style={{
              width: `${kl >= MAX_KEEPER ? 100 : ((kx - keeperXpFor(kl)) / (keeperXpFor(kl + 1) - keeperXpFor(kl))) * 100}%`,
            }}
          />
        </div>
        <small>
          {nextRegion
            ? `Next: ${nextRegion.name} opens at keeper Lv ${nextRegion.keeper} (${keeperXpFor(nextRegion.keeper) - kx} XP to go)`
            : `All ${REGIONS.length} regions open`}
        </small>
      </div>

      <div className={`hero bg-${ls.element}`}>
        <Critter sp={lead.sp} size={120} gleam={lead.gleam} />
        <div className="hero-info">
          <div className="meta">Leading your party</div>
          <h2>
            {ls.name} <span>Lv {lead.level}</span>
          </h2>
          <El el={ls.element} />
          <div
            className="xp"
            aria-label={`XP ${lead.xp} of ${xpToNext(lead.level)}`}
          >
            <i
              style={{ width: `${(lead.xp / xpToNext(lead.level)) * 100}%` }}
            />
          </div>
          <p className="blurb">{ls.blurb}</p>
          {EVOLVES[lead.sp] && (
            <p className="blurb">
              <b>Evolves at Lv {EVOLVE_AT}</b>
            </p>
          )}
        </div>
      </div>

      <div className="section-head">
        <b>Where to explore</b>
        <span className="meta small">Tap a region</span>
      </div>
      <div className="regions" role="radiogroup" aria-label="Region">
        {REGIONS.map((r) => {
          const open = regionUnlocked(r, kl);
          const found = r.pool.filter((sp) => save.dex.includes(sp)).length;
          return (
            <button
              key={r.id}
              role="radio"
              aria-checked={r.id === where}
              className={`region bg-${r.element} ${r.id === where ? 'on' : ''}`}
              disabled={!open}
              onClick={() => onWhere(r.id)}
            >
              <b>
                {open ? '' : '🔒 '}
                {r.name}
              </b>
              <small>
                {!open
                  ? `Needs keeper Lv ${r.keeper}`
                  : `${found}/${r.pool.length} creatures found${won.includes(r.id) ? ' · ♛ Conquered' : ''}`}
              </small>
            </button>
          );
        })}
      </div>

      <div className="wander-row">
        <button className="btn big wander" onClick={onWander}>
          Wander {here.name}
        </button>
        <button
          className="btn boss-btn"
          onClick={onBoss}
          disabled={missing.length > 0}
          aria-label={
            missing.length
              ? `Boss locked: catch ${missing.map((sp) => species(sp).name).join(', ')}`
              : `Challenge the ${here.boss.title}`
          }
        >
          <span>
            ♛{' '}
            {missing.length
              ? 'Locked'
              : won.includes(here.id)
                ? 'Rematch'
                : 'Boss'}
          </span>
          <small>
            {missing.length
              ? `${missing.length} to catch first`
              : here.boss.title}
          </small>
        </button>
      </div>
      {missing.length > 0 && (
        <p className="meta small boss-hint">
          ♛ The {here.boss.title} fights once you&apos;ve caught:{' '}
          <b>{missing.map((sp) => species(sp).name).join(', ')}</b>
        </p>
      )}

      <button
        className={`gleam-card ${tried ? 'done' : ''}`}
        onClick={onGleam}
        disabled={tried}
      >
        <Critter sp={init.gleam.sp} size={54} gleam />
        <span>
          <b>
            {tried
              ? "You tracked today's gleam"
              : `A gleaming ${species(init.gleam.sp).name} was spotted${gleamAt ? ` in ${gleamAt.name}` : ''}`}
          </b>
          <small>
            {init.gleam.caughtBy}{' '}
            {init.gleam.caughtBy === 1 ? 'keeper has' : 'keepers have'} caught
            one today · one try each
          </small>
        </span>
      </button>

      <div className="section-head">
        <b>Your creatures</b>
        <button className="chip-btn" onClick={() => setModal('book')}>
          Bramblebook {save.dex.length}/{ALL_SPECIES.length} · {save.wins} wins
        </button>
      </div>
      <div className="den">
        {save.mons.map((m, i) => (
          <button
            key={m.uid}
            className={`den-mon ${i < PARTY ? 'party' : ''}`}
            onClick={() => setDetail({ sp: m.sp, uid: m.uid })}
            aria-label={`Details for ${nameOf(m)}`}
          >
            <Critter sp={m.sp} size={48} gleam={m.gleam} />
            <b>{nameOf(m)}</b>
            <span>Lv {m.level}</span>
          </button>
        ))}
      </div>
      <p className="meta small center-text">
        First {PARTY} fight. Tap a creature for its details or to make it your
        lead.
      </p>
      {!init.username && (
        <p className="meta small center-text">
          Log in to Reddit to keep your progress.
        </p>
      )}

      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            {modal === 'help' ? (
              <>
                <h2>How to play</h2>
                <p>
                  Wander to meet a wild creature. Fight it, or weaken it and
                  throw a snare: lower HP means a better catch.
                </p>
                <p className="meta">
                  <b>HP</b> is health: at zero a creature faints. <b>Power</b>{' '}
                  is how hard a move hits, and <b>% hit</b> is the chance it
                  lands. Collect all {ALL_SPECIES.length} creatures to fill your
                  Bramblebook.
                </p>
                <p className="meta">
                  Your <b>keeper level</b> rises with every win, every new
                  species and every creature you raise. <b>Regions</b> unlock as
                  it grows, and each has its own creatures. Each creature has a{' '}
                  <b>rank</b> from D (common) to S (rarest): higher ranks show
                  up less often and are harder to snare. At Lv {EVOLVE_AT} every
                  creature <b>evolves</b> into a stronger form. Each day&apos;s
                  gleam comes from a random region.
                </p>
                <p className="meta">
                  Every region has a <b>boss</b>: a very strong creature with
                  triple HP that can&apos;t be snared. It only fights once
                  you&apos;ve caught every common creature of its region (open
                  the Bramblebook and tap the region: they&apos;re marked ♛).
                  Beat it to conquer the region for a big keeper XP bonus.
                </p>
                <Ring />
                <p className="meta">
                  Each element beats the next one (1.5×) and is weak to the one
                  before (0.67×). Moves of a creature’s own element hit 1.2×
                  harder. Big moves unlock at Lv {HEAVY_AT}.
                </p>
                <p className="meta">
                  Big moves have a {Math.round(STATUS_CHANCE * 100)}% chance to
                  leave an <b>effect</b> for {STATUS_TURNS} rounds:{' '}
                  {Object.values(STATUS_INFO)
                    .map((x) => `${x.icon} ${x.label} (${x.what})`)
                    .join(', ')}
                  .
                </p>
              </>
            ) : modal === 'book' ? (
              <>
                <h2>Bramblebook</h2>
                <p className="meta">
                  {save.dex.length} of {ALL_SPECIES.length} found. Tap a region
                  to see who lives there.
                </p>
                <div className="book-tabs" role="tablist">
                  {[{ id: 'all', name: 'All' }, ...REGIONS].map((r) => (
                    <button
                      key={r.id}
                      role="tab"
                      aria-selected={bookAt === r.id}
                      className={`chip-btn ${bookAt === r.id ? 'on' : ''}`}
                      onClick={() => setBookAt(r.id)}
                    >
                      {r.id !== 'all' && !regionUnlocked(region(r.id), kl)
                        ? '🔒 '
                        : ''}
                      {r.name}
                    </button>
                  ))}
                </div>
                {bookAt !== 'all' &&
                  (() => {
                    const r = region(bookAt);
                    const open = regionUnlocked(r, kl);
                    const need = bossMissing(r, save.dex);
                    return (
                      <div className={`book-region bg-${r.element}`}>
                        <b>{r.name}</b>
                        <span>{r.blurb}</span>
                        <span>
                          {open
                            ? '✅ Open to explore'
                            : `🔒 Opens at keeper Lv ${r.keeper} (you're Lv ${kl})`}
                        </span>
                        <span>
                          ♛ Boss: {r.boss.title}
                          {won.includes(r.id)
                            ? ' · Conquered'
                            : need.length
                              ? ` · catch the ♛-marked creatures to unlock`
                              : ' · ready to fight'}
                        </span>
                      </div>
                    );
                  })()}
                <div className="book">
                  {(bookAt === 'all'
                    ? ALL_SPECIES
                    : region(bookAt).pool.map((id) => species(id))
                  ).map((sp) => {
                    const seen = save.dex.includes(sp.id);
                    const key =
                      bookAt !== 'all' &&
                      bossKeys(region(bookAt)).includes(sp.id);
                    return (
                      <button
                        key={sp.id}
                        className={`book-mon ${seen ? '' : 'unseen'}`}
                        onClick={() => setDetail({ sp: sp.id })}
                        aria-label={`Details for ${seen ? sp.name : 'unknown creature'}`}
                      >
                        <Critter sp={sp.id} size={44} anim="idle" />
                        <b>{seen ? sp.name : '???'}</b>
                        <Rar sp={sp.id} />
                        {key && (
                          <small className="boss-key">
                            ♛ {seen ? 'caught' : 'needed for boss'}
                          </small>
                        )}
                        {bookAt === 'all' && (
                          <small>
                            {regionsOf(sp.id).map((r) => (
                              <span key={r.id}>📍 {r.name}</span>
                            ))}
                          </small>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <h2>Top keepers</h2>
                {init.board.length === 0 && (
                  <p className="meta">No one yet. Be the first.</p>
                )}
                <ol className="board-list">
                  {init.board.map((r) => (
                    <li
                      key={r.name}
                      className={r.name === init.username ? 'me' : ''}
                    >
                      <span>u/{r.name}</span>
                      <span className="meta">
                        {r.dex} species · {r.wins} wins
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <button className="btn" onClick={() => setModal(null)}>
              Close
            </button>
          </div>
        </div>
      )}
      {detail && (
        <CreatureSheet
          sp={detail.sp}
          mon={detailMon}
          seen={save.dex.includes(detail.sp)}
          dex={save.dex}
          kl={kl}
          isLead={detailMon?.uid === save.mons[0]!.uid}
          onLead={() => {
            if (detailMon) onLead(detailMon.uid);
            setDetail(null);
          }}
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  );
};

type Fight = { key: number; foe: Mon; gleam: boolean; boss?: string };

const App = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [save, setSave] = useState<Save | null>(null);
  const [fight, setFight] = useState<Fight | null>(null);
  const [where, setWhere] = useState(REGIONS[0]!.id);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetch('/api/init')
      .then((r) => r.json() as Promise<InitResponse>)
      .then((d) => {
        setInit(d);
        setSave(d.save);
      })
      .catch(() => setErr(true));
  }, []);

  const persist = (s: Save) => {
    setSave(s);
    if (!init?.username) return;
    fetch('/api/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ save: s }),
    })
      .then((r) => {
        if (!r.ok) showToast('Could not save progress');
      })
      .catch(() => showToast('Could not save progress'));
  };

  if (err)
    return (
      <div className="screen center">
        Could not reach the bramble. Try again in a moment.
      </div>
    );
  if (!init)
    return <div className="screen center meta">Rustling the bushes…</div>;

  if (!save)
    return (
      <Starter
        onPick={(sp) => {
          const s: Save = {
            v: 1,
            mons: [makeMon(sp, 3)],
            wins: 0,
            dex: [sp],
            gleamDate: null,
          };
          persist(s);
          setFight({
            key: Date.now(),
            foe: wildFor(2, Math.random),
            gleam: false,
          });
        }}
      />
    );

  if (fight)
    return (
      <Battle
        key={fight.key}
        save={save}
        foe0={fight.foe}
        gleam={fight.gleam}
        bossAt={fight.boss ? region(fight.boss) : null}
        onDone={(s, caught) => {
          persist(s);
          setFight(null);
          if (fight.gleam && init.username)
            fetch('/api/gleam', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ caught }),
            })
              .then((r) => r.json() as Promise<GleamResponse>)
              .then((g) =>
                setInit((i) =>
                  i ? { ...i, gleam: { ...i.gleam, caughtBy: g.caughtBy } } : i
                )
              )
              .catch(() => {});
        }}
      />
    );

  return (
    <Camp
      init={init}
      save={save}
      where={
        regionUnlocked(region(where), keeperLevel(save))
          ? where
          : REGIONS[0]!.id
      }
      onWhere={setWhere}
      onWander={() => {
        const tl = teamLevel(save);
        const r = region(where);
        setFight({
          key: Date.now(),
          foe: wildFor(
            tl,
            Math.random,
            regionUnlocked(r, keeperLevel(save)) ? r : REGIONS[0]!
          ),
          gleam: false,
        });
      }}
      onBoss={() => {
        const r = region(where);
        if (
          !regionUnlocked(r, keeperLevel(save)) ||
          bossMissing(r, save.dex).length
        )
          return;
        setFight({
          key: Date.now(),
          foe: bossFor(r, teamLevel(save)),
          gleam: false,
          boss: r.id,
        });
      }}
      onGleam={() =>
        setFight({
          key: Date.now(),
          foe: makeMon(
            init.gleam.sp,
            Math.min(30, Math.round(teamLevel(save)) + 2),
            true
          ),
          gleam: true,
        })
      }
      onLead={(uid) => {
        const m = save.mons.find((x) => x.uid === uid)!;
        persist({
          ...save,
          mons: [m, ...save.mons.filter((x) => x.uid !== uid)],
        });
      }}
    />
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
