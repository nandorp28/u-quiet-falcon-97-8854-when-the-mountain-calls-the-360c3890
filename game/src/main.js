// main.js — bootstrap and keyboard. One keypress, one turn. Reads ?seed= and
// ?shot= so screenshots are real renders of this same code path.

import { newRun, move, choose } from './rules.js';
import { render } from './render.js';
import { stagedRun } from './shots.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = params.get('seed') || '4217';
const shot = params.get('shot');

let state = shot ? stagedRun(shot, seed) : newRun(seed);
render(ctx, state);

const MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
  y: [-1, -1], u: [1, -1], b: [-1, 1], n: null,
};

addEventListener('keydown', (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === 'n' && (state.over || event.shiftKey)) {
    state = newRun(String(Math.floor(Math.random() * 90000) + 1000));
  } else if (['1', '2', '3', '4', '5'].includes(key)) {
    choose(state, key);
  } else if (key === 'e') {
    if (state.rations > 0 && state.hp < state.maxHp) {
      state.rations--; state.hp = Math.min(state.maxHp, state.hp + 4);
      state.log.push('You eat a ration (+4 health). One less bait, one more morning.');
    }
  } else if (MOVES[key]) {
    move(state, MOVES[key][0], MOVES[key][1]);
    event.preventDefault();
  } else {
    return;
  }
  render(ctx, state);
});
