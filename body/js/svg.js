/* The body picture: a child drawn in SVG. Every shape names its part (data-part), so students can touch it
   and questions can light one part up. Small parts get a larger invisible touch area (hitbox). */

const SKIN = '#f8c9a0', SKIN2 = '#eab089', HAIR = '#6b3f22', SHIRT = '#339af0', SHIRT2 = '#1c7ed6';

/* [part, svg element] in drawing order */
const SHAPES = [
  ['arm', `<rect x="50" y="146" width="24" height="112" rx="11" fill="${SKIN}"/>`], ['arm', `<rect x="166" y="146" width="24" height="112" rx="11" fill="${SKIN}"/>`],
  ['elbow', `<circle cx="62" cy="203" r="9" fill="${SKIN2}"/>`], ['elbow', `<circle cx="178" cy="203" r="9" fill="${SKIN2}"/>`],
  ['finger', `<rect x="52" y="272" width="5" height="16" rx="2.5" fill="${SKIN}"/><rect x="59" y="275" width="5" height="17" rx="2.5" fill="${SKIN}"/><rect x="66" y="274" width="5" height="16" rx="2.5" fill="${SKIN}"/>`],
  ['finger', `<rect x="169" y="274" width="5" height="16" rx="2.5" fill="${SKIN}"/><rect x="176" y="275" width="5" height="17" rx="2.5" fill="${SKIN}"/><rect x="183" y="272" width="5" height="16" rx="2.5" fill="${SKIN}"/>`],
  ['hand', `<circle cx="62" cy="266" r="13" fill="${SKIN}"/>`], ['hand', `<circle cx="178" cy="266" r="13" fill="${SKIN}"/>`],
  ['thumb', `<rect x="73" y="256" width="6" height="15" rx="3" fill="${SKIN2}" transform="rotate(-25 76 263)"/>`], ['thumb', `<rect x="161" y="256" width="6" height="15" rx="3" fill="${SKIN2}" transform="rotate(25 164 263)"/>`],
  ['leg', `<rect x="88" y="258" width="24" height="112" rx="10" fill="${SKIN}"/>`], ['leg', `<rect x="128" y="258" width="24" height="112" rx="10" fill="${SKIN}"/>`],
  ['knee', `<circle cx="100" cy="314" r="10" fill="${SKIN2}"/>`], ['knee', `<circle cx="140" cy="314" r="10" fill="${SKIN2}"/>`],
  ['foot', `<ellipse cx="94" cy="380" rx="21" ry="10" fill="${SKIN}"/>`], ['foot', `<ellipse cx="146" cy="380" rx="21" ry="10" fill="${SKIN}"/>`],
  ['toe', `<circle cx="76" cy="377" r="3.5" fill="${SKIN2}"/><circle cx="76" cy="384" r="3" fill="${SKIN2}"/>`], ['toe', `<circle cx="164" cy="377" r="3.5" fill="${SKIN2}"/><circle cx="164" cy="384" r="3" fill="${SKIN2}"/>`],
  ['tummy', `<rect x="80" y="190" width="80" height="48" fill="${SHIRT2}"/>`],
  [null, `<rect x="80" y="236" width="80" height="28" rx="6" fill="#f76707"/>`],
  ['chest', `<rect x="80" y="140" width="80" height="50" rx="8" fill="${SHIRT}"/>`],
  ['shoulder', `<circle cx="80" cy="150" r="14" fill="${SHIRT}"/>`], ['shoulder', `<circle cx="160" cy="150" r="14" fill="${SHIRT}"/>`],
  ['neck', `<rect x="108" y="120" width="24" height="24" fill="${SKIN}"/>`],
  ['ear', `<ellipse cx="68" cy="78" rx="9" ry="14" fill="${SKIN}"/>`], ['ear', `<ellipse cx="172" cy="78" rx="9" ry="14" fill="${SKIN}"/>`],
  ['head', `<circle cx="120" cy="75" r="50" fill="${SKIN}"/>`],
  ['hair', `<path d="M70 72 Q68 20 120 20 Q172 20 170 72 Q160 44 120 42 Q80 44 70 72Z" fill="${HAIR}"/>`],
  ['chin', `<ellipse cx="120" cy="119" rx="15" ry="5" fill="${SKIN2}"/>`],
  ['cheek', `<circle cx="88" cy="93" r="8" fill="#ffa8a8"/>`], ['cheek', `<circle cx="152" cy="93" r="8" fill="#ffa8a8"/>`],
  ['eyebrow', `<rect x="91" y="55" width="21" height="5" rx="2.5" fill="${HAIR}"/>`], ['eyebrow', `<rect x="128" y="55" width="21" height="5" rx="2.5" fill="${HAIR}"/>`],
  ['eye', `<circle cx="102" cy="70" r="8" fill="#fff" stroke="#343a40" stroke-width="1.5"/><circle cx="103" cy="71" r="3.5" fill="#343a40"/>`],
  ['eye', `<circle cx="138" cy="70" r="8" fill="#fff" stroke="#343a40" stroke-width="1.5"/><circle cx="139" cy="71" r="3.5" fill="#343a40"/>`],
  ['nose', `<path d="M120 76 L112 92 L128 92Z" fill="${SKIN2}"/>`],
  ['mouth', `<path d="M100 101 Q120 124 140 101Z" fill="#c92a2a"/>`],
  ['tooth', `<rect x="106" y="101" width="28" height="6" rx="2" fill="#fff"/>`],
  ['tongue', `<ellipse cx="120" cy="112" rx="8" ry="4" fill="#ff8787"/>`]
];
/* invisible, larger touch areas for small parts */
const HIT = [
  ['eye', 102, 70, 12], ['eye', 138, 70, 12], ['ear', 66, 80, 14], ['ear', 174, 80, 14], ['nose', 120, 85, 10],
  ['eyebrow', 101, 57, 10], ['eyebrow', 139, 57, 10], ['cheek', 86, 95, 11], ['cheek', 154, 95, 11], ['chin', 120, 121, 9],
  ['elbow', 62, 203, 13], ['elbow', 178, 203, 13], ['knee', 100, 314, 14], ['knee', 140, 314, 14],
  ['thumb', 78, 262, 8], ['thumb', 162, 262, 8], ['finger', 62, 284, 9], ['finger', 178, 284, 9],
  ['toe', 74, 381, 8], ['toe', 166, 381, 8], ['shoulder', 80, 148, 14], ['shoulder', 160, 148, 14]
];

/* parts that also count when the student touches a part inside them */
export const ACCEPT = {
  head: ['head', 'hair', 'eye', 'ear', 'nose', 'mouth', 'tooth', 'tongue', 'cheek', 'chin', 'eyebrow'],
  mouth: ['mouth', 'tooth', 'tongue'], arm: ['arm', 'elbow'], hand: ['hand', 'finger', 'thumb'],
  leg: ['leg', 'knee'], foot: ['foot', 'toe']
};
export const PARTS = [...new Set(SHAPES.map(s => s[0]).filter(Boolean))];

/* hl: the part to light up (questions "What is it?") · tap: draw touch areas */
export function bodySvg({ hl = null, tap = false } = {}) {
  const body = SHAPES.map(([p, el]) => p ? `<g data-part="${p}" class="${p === hl ? 'hl' : ''}">${el.replace(/fill="[^"]*"/, m => p === hl ? 'fill="#f76707"' : m)}</g>` : el).join('');
  const hits = tap ? HIT.map(([p, x, y, r]) => `<circle class="hitbox" data-part="${p}" cx="${x}" cy="${y}" r="${r}"/>`).join('') : '';
  return `<svg viewBox="40 12 160 384" role="img" aria-label="A child's body">${body}${hits}</svg>`;
}
