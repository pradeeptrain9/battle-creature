import { Hono } from 'hono';
import { redis, reddit } from '@devvit/web/server';
import type {
  BoardRow,
  GleamRequest,
  GleamResponse,
  InitResponse,
  SaveRequest,
} from '../../shared/api';
import {
  cleanSave,
  gleamFor,
  scoreOf,
  todayUTC,
  type Save,
} from '../../shared/game';

export const api = new Hono();

const LB = 'lb:keepers';

const getSave = async (username: string | null): Promise<Save | null> => {
  if (!username) return null;
  const raw = await redis.get(`save:${username}`);
  return raw ? cleanSave(JSON.parse(raw)) : null;
};

const getBoard = async (): Promise<BoardRow[]> => {
  const top = await redis.zRange(LB, 0, 9, { by: 'rank', reverse: true });
  return top.map(({ member, score }) => ({
    name: member,
    dex: Math.floor(score / 100_000),
    wins: score % 100_000,
  }));
};

const caughtBy = async (date: string) =>
  Number((await redis.get(`gleam:${date}:caught`)) ?? 0);

api.get('/init', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? null;
  const date = todayUTC();
  const [save, board, n] = await Promise.all([
    getSave(username),
    getBoard(),
    caughtBy(date),
  ]);
  return c.json<InitResponse>({
    username,
    save,
    board,
    gleam: { date, sp: gleamFor(date), caughtBy: n },
  });
});

// shortcut: battles run on the client, so the server only sanity-checks saves; a determined cheater can inflate their board row. Move battle resolution server-side if the leaderboard ever matters.
api.post('/save', async (c) => {
  const username = await reddit.getCurrentUsername();
  if (!username) return c.json({ ok: false, error: 'Log in to save' }, 401);
  const text = await c.req.text();
  if (text.length > 20_000)
    return c.json({ ok: false, error: 'Save too large' }, 413);
  let body: SaveRequest | null = null;
  try {
    body = JSON.parse(text) as SaveRequest;
  } catch {
    /* fallthrough */
  }
  const save = cleanSave(body?.save);
  if (!save) return c.json({ ok: false, error: 'Bad save' }, 400);
  await redis.set(`save:${username}`, JSON.stringify(save));
  await redis.zAdd(LB, { member: username, score: scoreOf(save) });
  return c.json({ ok: true });
});

// one gleam attempt per player per day; catches bump the community counter
api.post('/gleam', async (c) => {
  const username = await reddit.getCurrentUsername();
  const date = todayUTC();
  if (!username)
    return c.json<GleamResponse>(
      { ok: false, caughtBy: await caughtBy(date) },
      401
    );
  const body = await c.req.json<GleamRequest>().catch(() => null);
  const first =
    (await redis.hSetNX(
      `gleam:${date}:tried`,
      username,
      body?.caught ? '1' : '0'
    )) === 1;
  if (first && body?.caught === true)
    await redis.incrBy(`gleam:${date}:caught`, 1);
  return c.json<GleamResponse>({ ok: first, caughtBy: await caughtBy(date) });
});
