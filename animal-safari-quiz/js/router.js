/* Switches between screens. Each screen is a function (root, params) that draws itself
   and may return a clean-up function (to stop timers) that runs when the player leaves. */
const screens = {};
let cleanup = null;
export let currentScreen = null;

export function register(list) { Object.assign(screens, list); }

export function go(name, params = {}) {
  try { if (cleanup) cleanup(); } catch (e) { console.error(e); }
  cleanup = null;
  document.onkeydown = null;
  const root = document.getElementById('app');
  root.onclick = null; root.onsubmit = null; root.oninput = null;
  currentScreen = { name, params };
  try { window.scrollTo(0, 0); } catch (e) {}
  const r = screens[name](root, params);
  if (typeof r === 'function') cleanup = r;
}
