import type { Save } from './game';

export type BoardRow = { name: string; dex: number; wins: number };
export type Gleam = { date: string; sp: string; caughtBy: number };
export type InitResponse = {
  username: string | null;
  save: Save | null;
  gleam: Gleam;
  board: BoardRow[];
};
export type SaveRequest = { save: Save };
export type GleamRequest = { caught: boolean };
export type GleamResponse = { ok: boolean; caughtBy: number };
