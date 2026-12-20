/* Starts a game: registers the shared screens (plus any the game adds) and opens its home. */
import { register, go } from './router.js';
import { hub } from './screens/hub.js';
import { players } from './screens/players.js';
import { learn } from './screens/learn.js';
import { quiz } from './screens/quiz.js';
import { results } from './screens/results.js';
import { memory } from './screens/memory.js';
import { rush } from './screens/rush.js';
import { tug } from './screens/tug.js';
import { album } from './screens/album.js';
import { classSetup, classPick, classBoard } from './screens/classmode.js';

export function start(extra = {}, first = 'hub') {
  register({ hub, players, learn, quiz, results, memory, rush, tug, album, classSetup, classPick, classBoard, ...extra });
  /* every screen's ⌂ button goes to the game's home */
  document.getElementById('app').addEventListener('click', e => {
    if (e.target.closest('[data-act=home]')) { e.stopPropagation(); go('hub'); }
  }, true);
  go(first);
}
