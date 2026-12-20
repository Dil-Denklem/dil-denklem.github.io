/* Grammar Quest: starts the grammar game on the shared DIL & DENKLEM engine.
   Its home is the stage map (screens.js) instead of the vocabulary hub. */
import { setPack } from '../../core/js/pack.js';
import { start } from '../../core/js/app.js';
import { gmap, gresult, gplace } from './screens.js';

setPack({
  id: 'grammar', title: 'Grammar Quest', tr: 'Dilbilgisi Macerası', mascot: '🦉',
  items: null, nm: k => k, G: {}, R: {}, SK: null, lvlKeys: () => [], modes: []
});
start({ hub: gmap, gresult, gplace });
