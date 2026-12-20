/* Entry point: registers the screens and opens the first one. */
import { register, go } from './router.js';
import { config } from './questions.js';
import { canSpeak } from './audio.js';
import { hub } from './screens/hub.js';
import { profilesScreen } from './screens/profiles.js';
import { quiz } from './screens/quiz.js';
import { results } from './screens/results.js';
import { memory } from './screens/memory.js';
import { rush } from './screens/rush.js';
import { tug } from './screens/tug.js';
import { album } from './screens/album.js';
import { classSetup, classPick, classBoard, dec } from './screens/classmode.js';

config.canSpeak = canSpeak;
register({ hub, profiles: profilesScreen, quiz, results, memory, rush, tug, album, classSetup, classPick, classBoard });

/* every screen's ⌂ button goes home */
document.getElementById('app').addEventListener('click', e => {
  if (e.target.closest('[data-act=home]')) { e.stopPropagation(); go('hub'); }
}, true);

/* a class link from the teacher's phone: #c=… */
const fromLink = location.hash.startsWith('#c=') ? dec(location.hash) : null;
if (fromLink) {
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  go('classSetup', { draft: fromLink });
} else go('hub');
