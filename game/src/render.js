// DALANG render: procedural carved wayang silhouettes (SVG), kelir, batik.
// 8 foe families + hero dalangs, each with distinct headdress/body/arm shapes.
const FAMILY = [
  { name: 'Buta', body: '#3a2415', accent: '#c98a2d', crown: 'horns', bulk: 1.25 },
  { name: 'Naga', body: '#173d33', accent: '#2fa58a', crown: 'crest', bulk: 1.05 },
  { name: 'Raksasa', body: '#40202a', accent: '#d45d5d', crown: 'spikes', bulk: 1.4 },
  { name: 'Garuda', body: '#24344d', accent: '#e0b64f', crown: 'beak', bulk: 0.95 },
  { name: 'Leak', body: '#2c1e3e', accent: '#9a6ee0', crown: 'flame', bulk: 1.0 },
  { name: 'Barong', body: '#4a2f14', accent: '#e07b39', crown: 'mane', bulk: 1.3 },
  { name: 'Kala', body: '#1d1d24', accent: '#b8c4ce', crown: 'halo', bulk: 1.15 },
  { name: 'Dewata', body: '#4d3d12', accent: '#f2d06b', crown: 'tier', bulk: 1.0 },
];
export function familyInfo(i) { return FAMILY[((i % 8) + 8) % 8]; }

function crown(kind, accent) {
  switch (kind) {
    case 'horns': return `<path d="M38 34 Q18 6 6 14 Q22 30 34 44Z" fill="${accent}"/><path d="M62 34 Q82 6 94 14 Q78 30 66 44Z" fill="${accent}"/>`;
    case 'crest': return `<path d="M50 4 L58 34 L50 26 L42 34Z" fill="${accent}"/><path d="M34 14 L44 36 L34 30Z" fill="${accent}" opacity=".8"/><path d="M66 14 L56 36 L66 30Z" fill="${accent}" opacity=".8"/>`;
    case 'spikes': return [28, 40, 50, 60, 72].map((x) => `<path d="M${x - 5} 36 L${x} ${8 + Math.abs(50 - x) / 3} L${x + 5} 36Z" fill="${accent}"/>`).join('');
    case 'beak': return `<path d="M50 30 L86 44 L52 52Z" fill="${accent}"/><path d="M30 38 Q14 20 26 8 Q40 22 40 38Z" fill="${accent}" opacity=".85"/>`;
    case 'flame': return `<path d="M50 0 Q64 22 56 38 Q50 28 44 38 Q36 20 50 0Z" fill="${accent}"/>`;
    case 'mane': return `<circle cx="50" cy="42" r="34" fill="none" stroke="${accent}" stroke-width="9" stroke-dasharray="7 6"/>`;
    case 'halo': return `<circle cx="50" cy="34" r="30" fill="none" stroke="${accent}" stroke-width="4"/><circle cx="50" cy="34" r="36" fill="none" stroke="${accent}" stroke-width="1.6" opacity=".6"/>`;
    default: return `<path d="M34 38 L40 18 L60 18 L66 38Z" fill="${accent}"/><path d="M40 18 L45 6 L55 6 L60 18Z" fill="${accent}" opacity=".85"/><circle cx="50" cy="3" r="3.4" fill="${accent}"/>`;
  }
}
// One carved puppet. opts: family, hero (dalang color), flip, ghost (echo), boss scale handled by CSS.
export function puppetSVG({ family = 0, hero = false, flip = false, ghost = false, accent = null } = {}) {
  const f = familyInfo(family);
  const body = hero ? '#274d43' : f.body;
  const acc = accent || (hero ? '#e9b949' : f.accent);
  const bulk = hero ? 0.92 : f.bulk;
  const gid = `g${family}${hero ? 'h' : ''}${ghost ? 'e' : ''}`;
  return `<svg viewBox="0 0 100 150" class="puppet ${ghost ? 'ghost' : ''}" style="transform:scaleX(${flip ? -1 : 1})" aria-hidden="true">
  <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${body}"/><stop offset="1" stop-color="#120b06"/></linearGradient></defs>
  <g transform="translate(50 0) scale(${bulk} 1) translate(-50 0)">
    ${crown(hero ? 'tier' : f.crown, acc)}
    <ellipse cx="50" cy="46" rx="17" ry="19" fill="url(#${gid})" stroke="${acc}" stroke-width="1.6"/>
    <circle cx="43" cy="44" r="2.6" fill="${acc}"/><circle cx="57" cy="44" r="2.6" fill="${acc}"/>
    <path d="M40 56 Q50 62 60 56" stroke="${acc}" stroke-width="2" fill="none"/>
    <path d="M50 64 L34 118 L42 118 L46 96 L50 132 L54 96 L58 118 L66 118Z" fill="url(#${gid})" stroke="${acc}" stroke-width="1.4"/>
    <path d="M38 84 Q50 78 62 84 L60 94 Q50 89 40 94Z" fill="${acc}" opacity=".85"/>
    <g class="arm arm-l"><path d="M38 70 Q16 84 10 108" stroke="${body}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M38 70 Q16 84 10 108" stroke="${acc}" stroke-width="1.6" fill="none"/><circle cx="10" cy="110" r="5" fill="${acc}"/></g>
    <g class="arm arm-r"><path d="M62 70 Q84 82 90 104" stroke="${body}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M62 70 Q84 82 90 104" stroke="${acc}" stroke-width="1.6" fill="none"/><circle cx="90" cy="106" r="5" fill="${acc}"/></g>
    <path d="M50 132 L50 148" stroke="#6b4a26" stroke-width="3"/>
    ${[76, 88, 100].map((y) => `<circle cx="50" cy="${y}" r="2" fill="${acc}" opacity=".8"/>`).join('')}
  </g></svg>`;
}
export function lampSVG(lit = 'bright') {
  const glow = lit === 'bright' ? '#ffd97a' : '#e8a34f';
  return `<svg viewBox="0 0 80 80" class="lamp-svg" aria-hidden="true">
    <circle cx="40" cy="34" r="30" fill="${glow}" opacity="${lit === 'bright' ? 0.35 : 0.18}"/>
    <path d="M40 12 Q50 28 40 40 Q30 28 40 12Z" fill="${glow}"/>
    <path d="M40 24 Q45 32 40 38 Q35 32 40 24Z" fill="#fff3c4"/>
    <path d="M14 52 Q40 66 66 52 L60 62 Q40 72 20 62Z" fill="#7a4a1e"/>
    <path d="M34 64 L46 64 L44 74 L36 74Z" fill="#5a3514"/></svg>`;
}
export function batikStrip(act = 0) {
  const colors = ['#b5762a', '#2f7d6b', '#8a3b4d'];
  const c = colors[act % 3];
  let diamonds = '';
  for (let i = 0; i < 24; i++) diamonds += `<path d="M${i * 54 + 27} 4 L${i * 54 + 48} 16 L${i * 54 + 27} 28 L${i * 54 + 6} 16Z" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${i * 54 + 27}" cy="16" r="3.4" fill="${c}"/>`;
  return `<svg class="batik" viewBox="0 0 1296 32" preserveAspectRatio="none" aria-hidden="true">${diamonds}</svg>`;
}
export const ALIRAN_ICON = { api: 'Api', bayangan: 'Bayangan', bumi: 'Bumi', angin: 'Angin' };
export const ALIRAN_COLOR = { api: '#d95f2e', bayangan: '#6b5ca5', bumi: '#7a8b3d', angin: '#2e8fa3' };
export function intentIcon(type) {
  return { attack: '⚔', defend: '⛨', buff: '▲', debuff: '▼', aoe: '✹', heal: '✚' }[type] || '◆';
}
