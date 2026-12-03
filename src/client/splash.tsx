import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../shared/api';
import { gleamFor, gleamRegionFor, species, todayUTC } from '../shared/game';
import { Critter } from './Critter';

export const Splash = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  useEffect(() => {
    fetch('/api/init')
      .then((r) => r.json() as Promise<InitResponse>)
      .then(setInit)
      .catch(() => {});
  }, []);
  const gleam = init?.gleam.sp ?? gleamFor(todayUTC());
  const lead = init?.save?.mons[0];
  const where = gleamRegionFor(init?.gleam.date ?? todayUTC());

  return (
    <div className="screen splash center">
      <div className="brand big">Bramblebound</div>
      <div className="splash-row">
        <Critter sp="splooch" size={74} />
        <Critter sp={gleam} size={112} gleam />
        <Critter sp="cindrel" size={74} flip />
      </div>
      <p className="sub center-text">
        A <b>gleaming {species(gleam).name}</b> was spotted{' '}
        {where ? `in ${where.name}` : 'today'}. Catch, raise, evolve and battle
        bramble creatures.
      </p>
      <button
        className="btn big"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {lead
          ? `Continue with ${species(lead.sp).name} · Lv ${lead.level}`
          : 'Pick your first creature'}
      </button>
      <div className="meta small">
        {init
          ? `${init.gleam.caughtBy} ${init.gleam.caughtBy === 1 ? 'keeper has' : 'keepers have'} caught today's gleam`
          : ' '}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
