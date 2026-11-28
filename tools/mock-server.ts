// Local UI harness only: serves dist/client with a fake in-memory /api so Bramblebound can be played outside Reddit.
// SAVE=0 starts as a new player; the fake board is seeded with a few keepers.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import {
  cleanSave,
  gleamFor,
  todayUTC,
  type Save,
} from '../src/shared/game.ts';

const root = join(import.meta.dirname, '../dist/client');
let save: Save | null = null;
let caughtBy = 3;
let tried = false;
const board = [
  { name: 'mossy_mira', dex: 7, wins: 41 },
  { name: 'tidepool_tom', dex: 5, wins: 22 },
];
const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  const json = (o: unknown, s = 200) => {
    res.writeHead(s, { 'content-type': 'application/json' });
    res.end(JSON.stringify(o));
  };
  const body = async () => {
    let b = '';
    for await (const c of req) b += c;
    return JSON.parse(b || '{}');
  };
  if (url.pathname === '/api/init') {
    const me = save
      ? [{ name: 'tester', dex: save.dex.length, wins: save.wins }]
      : [];
    return json({
      username: 'tester',
      save,
      gleam: { date: todayUTC(), sp: gleamFor(todayUTC()), caughtBy },
      board: [...board, ...me].sort((a, b) => b.dex - a.dex || b.wins - a.wins),
    });
  }
  if (url.pathname === '/api/save') {
    const s = cleanSave((await body()).save);
    if (!s) return json({ ok: false }, 400);
    save = s;
    return json({ ok: true });
  }
  if (url.pathname === '/api/gleam') {
    const { caught } = await body();
    if (!tried && caught) caughtBy++;
    tried = true;
    return json({ ok: true, caughtBy });
  }
  if (url.pathname === '/api/reset') {
    save = null;
    tried = false;
    return json({ ok: true });
  }
  if (url.pathname.startsWith('/api/')) return json({ ok: true });
  try {
    const p = join(root, url.pathname === '/' ? 'game.html' : url.pathname);
    const buf = await readFile(p);
    res.writeHead(200, {
      'content-type': types[extname(p)] ?? 'application/octet-stream',
    });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(Number(process.env.PORT ?? 5182), () =>
  console.log('bramblebound mock on', process.env.PORT ?? 5182)
);
