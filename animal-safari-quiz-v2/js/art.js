/* V2: animated animal pictures.
   Google's Noto Emoji Animation set (CC BY 4.0, free to use with credit) is served by Google's font CDN.
   art(emoji) gives an animated picture when the set has that animal, and the plain emoji otherwise.
   If a picture cannot load (no internet, a blocked site), it turns back into the plain emoji by itself. */

export const CREDIT = 'Animated animals: Noto Emoji Animation by Google, CC BY 4.0';
export const CREDIT_URL = 'https://googlefonts.github.io/noto-emoji-animation/';

/* emoji used in the game → code of its animation (a close match where the exact one is missing) */
const CODE = {
  '🐕': '1f415', '🐈': '1f63a', '🐇': '1f407', '🐠': '1f41f', '🐄': '1f42e', '🐖': '1f416', '🐎': '1f40e',
  '🐐': '1f410', '🐓': '1f413', '🫏': '1facf', '🪿': '1fabf', '🐂': '1f402',
  '🦁': '1f981', '🐅': '1f405', '🐒': '1f412', '🐻': '1f43b', '🐍': '1f40d', '🐸': '1f438', '🐊': '1f40a',
  '🐧': '1f427', '🦉': '1f989', '🦘': '1f998', '🐺': '1f43a', '🦊': '1f98a', '🐼': '1f43c', '🦍': '1f98d',
  '🐬': '1f42c', '🦈': '1f988', '🐋': '1f433', '🦅': '1f985', '🐿️': '1f43f_fe0f', '🦔': '1f994', '🦇': '1f987',
  '🐙': '1f419', '🦭': '1f9ad', '🦩': '1f9a9', '🦎': '1f98e', '🦀': '1f980', '🦚': '1f99a', '🦦': '1f9a6',
  '🦥': '1f9a5', '🦝': '1f99d', '🦧': '1f9a7', '🦋': '1f98b', '🦄': '1f984'
};

export const animated = e => !!CODE[e];

export function art(e) {
  const c = CODE[e];
  if (!c) return e;
  return `<img class="ani" src="https://fonts.gstatic.com/s/e/notoemoji/latest/${c}/512.webp" alt="${e}" data-e="${e}" draggable="false">`;
}

/* any animated picture that fails to load is swapped back for its emoji */
if (typeof document !== 'undefined') {
  document.addEventListener('error', ev => {
    const img = ev.target;
    if (img && img.tagName === 'IMG' && img.dataset && img.dataset.e) img.replaceWith(document.createTextNode(img.dataset.e));
  }, true);
}
