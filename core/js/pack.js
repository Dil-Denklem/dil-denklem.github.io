/* The game pack: everything that differs between games (words, pictures, questions, categories).
   Each game's main.js calls setPack() once; the shared screens read it with pack(). */
let P = null;
export function setPack(p) {
  P = Object.assign({
    art: e => e,                // picture for an emoji (V2 animals: animated)
    modes: ['quiz', 'memory', 'rush', 'tug', 'album'],
    play: null,                 // play(key, fallbackText): a real recording, if the game has them
    soundForms: [],
    credits: '',
    albumExtra: () => ''
  }, p);
}
export const pack = () => P;
