// DALANG v2 render — true wayang kulit language: PROFILE puppets (never front-facing),
// perforated carving lit from inside (gold filigree dots = light through pierced hide),
// halus vs kasar moral silhouettes, gunungan/kayon, blencong lamp, dark kelir.
const FAMILY = [
  { name: 'Buta', body: '#241207', accent: '#e8a33d', crown: 'horns', bulk: 1.22, kasar: 1 },
  { name: 'Naga', body: '#06231c', accent: '#35d0a5', crown: 'crest', bulk: 1.02, kasar: .4 },
  { name: 'Raksasa', body: '#2b0d16', accent: '#ff6b5e', crown: 'spikes', bulk: 1.38, kasar: 1 },
  { name: 'Garuda', body: '#0d1c33', accent: '#f2c14e', crown: 'beak', bulk: .94, kasar: .2 },
  { name: 'Leak', body: '#1c0f30', accent: '#b78cff', crown: 'flame', bulk: 1.0, kasar: .7 },
  { name: 'Barong', body: '#2e1806', accent: '#ff8a3d', crown: 'mane', bulk: 1.28, kasar: .8 },
  { name: 'Kala', body: '#101016', accent: '#cfd8e3', crown: 'halo', bulk: 1.12, kasar: .6 },
  { name: 'Dewata', body: '#33240a', accent: '#ffd94d', crown: 'tier', bulk: .98, kasar: 0 },
];
export function familyInfo(i) { return FAMILY[((i % 8) + 8) % 8]; }

// pierced-hide perforations: deterministic filigree of light-dots inside a region
function pierce(seed, x0, x1, y0, y1, n, color, r = 1.7) {
  let s = '', v = seed * 2654435761 >>> 0;
  const rnd = () => (v = (v * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * (0.6 + rnd() * 0.9)).toFixed(1)}" fill="${color}" opacity="${(0.45 + rnd() * 0.55).toFixed(2)}"/>`;
  }
  return s;
}
function crown(kind, acc, body) {
  const F = `fill="${body}" stroke="${acc}" stroke-width="2.4" stroke-linejoin="round"`;
  switch (kind) {
    case 'horns': return `<path d="M74 44 Q34 30 22 2 Q52 8 70 30 Q86 12 104 16 Q88 34 88 48Z" ${F}/>`;
    case 'crest': return `<path d="M66 48 Q40 26 44 2 Q62 16 70 32 Q76 10 96 4 Q92 28 88 46Z" ${F}/>`;
    case 'spikes': return `<path d="M58 50 L46 14 L64 34 L72 4 L82 32 L98 12 L92 48Z" ${F}/>`;
    case 'beak': return `<path d="M62 50 Q34 40 30 12 Q56 20 70 36 Q84 18 104 20 Q90 38 88 50Z" ${F}/>`;
    case 'flame': return `<path d="M72 50 Q48 30 58 4 Q70 22 76 30 Q84 8 100 2 Q96 32 88 50Z" ${F}/>`;
    case 'mane': return `<path d="M52 58 Q30 44 38 20 L54 34 L58 8 L72 30 L88 10 L88 34 L104 24 Q100 52 86 60Z" ${F}/>`;
    case 'halo': return `<circle cx="76" cy="42" r="40" fill="none" stroke="${acc}" stroke-width="3"/><circle cx="76" cy="42" r="47" fill="none" stroke="${acc}" stroke-width="1.4" opacity=".55"/><path d="M60 48 Q66 18 88 14 Q94 34 88 50Z" ${F}/>`;
    default: return `<path d="M88 52 Q84 20 58 8 Q34 0 22 14 Q48 20 60 36 Q66 46 64 56Z" ${F}/><circle cx="24" cy="13" r="4" fill="${acc}"/>`;
  }
}
// One carved puppet in strict profile, facing right. Halus (hero): long sharp nose,
// almond downcast eye, tall swept-back crown, wasp waist, arms to the knees.
// Kasar (foe): round staring eye, big nose, fangs, hunched bulk, spiked crown.
export function puppetSVG({ family = 0, hero = false, flip = false, ghost = false, accent = null } = {}) {
  const f = familyInfo(family);
  const body = hero ? '#0c2b24' : f.body;
  const acc = accent || (hero ? '#f2c14e' : f.accent);
  const bulk = hero ? .94 : f.bulk;
  const kasar = hero ? 0 : f.kasar;
  const seed = family * 7 + (hero ? 3 : 11);
  // head profile: crown base -> forehead -> nose -> lips -> chin -> jaw -> neck
  const nose = hero ? 'L112 66 L98 72 L104 78 L96 84' : `L${104 + kasar * 8} 70 L96 76 L${102 + kasar * 4} 84 L94 88`;
  const eye = hero
    ? `<path d="M80 62 Q90 56 99 62 Q90 67 80 62Z" fill="${acc}"/><circle cx="91" cy="61.5" r="2" fill="#140b04"/>`
    : `<circle cx="88" cy="62" r="${4.6 + kasar * 1.6}" fill="${acc}"/><circle cx="89.5" cy="62" r="2.1" fill="#140b04"/>`;
  const fang = kasar > .35 ? `<path d="M98 86 L101 97 L105 85Z" fill="#fff6dd"/>` : '';
  return `<svg viewBox="0 0 160 230" class="puppet ${ghost ? 'ghost' : ''} ${hero ? 'halus' : 'kasar'}" style="transform:scaleX(${flip ? -1 : 1})" aria-hidden="true">
  <g transform="translate(80 0) scale(${bulk} 1) translate(-80 0)">
    ${crown(hero ? 'tier' : f.crown, acc, body)}
    ${pierce(seed, 34, 88, 10, 46, 26, acc, 1.5)}
    <path d="M62 44 Q84 38 94 54 ${nose} Q92 96 82 100 L80 112 Q96 122 94 138 Q92 150 84 156 L104 214 L58 214 L66 158 Q58 140 62 120 Q64 104 58 92 Q54 62 62 44Z"
      fill="${body}" stroke="${acc}" stroke-width="2.6" stroke-linejoin="round"/>
    ${eye}${fang}
    <path d="M66 52 Q76 46 88 50" stroke="${acc}" stroke-width="2.2" fill="none"/>
    <circle cx="66" cy="76" r="5" fill="none" stroke="${acc}" stroke-width="2.2"/>
    <path d="M72 108 Q86 116 92 130 Q80 132 70 124Z" fill="${acc}" opacity=".9"/>
    ${pierce(seed + 1, 66, 92, 112, 152, 30, acc)}
    <path d="M64 156 Q84 148 102 156 L104 214 L58 214Z" fill="${body}" stroke="${acc}" stroke-width="2.2"/>
    <path d="M62 176 Q82 168 103 176 M60 196 Q81 188 104 196" stroke="${acc}" stroke-width="2" fill="none" opacity=".85"/>
    ${pierce(seed + 2, 62, 100, 160, 210, 44, acc, 1.6)}
    <g class="arm arm-back"><path d="M70 120 Q48 148 44 184" stroke="${body}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M70 120 Q48 148 44 184" stroke="${acc}" stroke-width="1.8" fill="none"/>
      <circle cx="58" cy="150" r="4.6" fill="${acc}"/><path d="M44 184 L36 202 M44 184 L44 204 M44 184 L52 200" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/></g>
    <g class="arm arm-front"><path d="M86 122 Q112 142 118 178" stroke="${body}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M86 122 Q112 142 118 178" stroke="${acc}" stroke-width="1.8" fill="none"/>
      <circle cx="104" cy="148" r="4.6" fill="${acc}"/><path d="M118 178 L112 198 M118 178 L121 200 M118 178 L129 194" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/></g>
    <path d="M70 214 L62 226 L84 226 L80 214 M92 214 L96 226 L116 224 L102 212" fill="${body}" stroke="${acc}" stroke-width="2"/>
    <path d="M80 214 L80 230" stroke="#8a5a24" stroke-width="3.4"/>
  </g></svg>`;
}
// Gunungan / kayon: mountain-tree of life that opens and closes the lakon.
export function gununganSVG(cls = '') {
  let branches = '';
  for (let i = 0; i < 7; i++) {
    const y = 66 + i * 30, w = 26 + i * 15;
    branches += `<path d="M150 ${y} Q${150 - w} ${y - 16} ${150 - w - 14} ${y + 8} M150 ${y} Q${150 + w} ${y - 16} ${150 + w + 14} ${y + 8}" stroke="#e8a33d" stroke-width="3" fill="none" opacity=".8"/>
    <circle cx="${150 - w - 14}" cy="${y + 8}" r="5" fill="#f2c14e"/><circle cx="${150 + w + 14}" cy="${y + 8}" r="5" fill="#f2c14e"/>`;
  }
  return `<svg viewBox="0 0 300 340" class="gunungan ${cls}" aria-hidden="true">
    <path d="M150 6 Q196 92 232 196 Q258 272 276 330 L24 330 Q42 272 68 196 Q104 92 150 6Z"
      fill="#170d05" stroke="#e8a33d" stroke-width="3.4"/>
    <path d="M150 34 Q186 106 214 198 Q234 262 248 316 L52 316 Q66 262 86 198 Q114 106 150 34Z"
      fill="none" stroke="#f2c14e" stroke-width="1.6" opacity=".65"/>
    <path d="M150 330 L150 60" stroke="#8a5a24" stroke-width="7"/>
    ${branches}
    ${pierce(99, 66, 234, 70, 310, 130, '#ffd97a', 1.9)}
    <path d="M118 330 Q126 292 150 282 Q174 292 182 330Z" fill="#0c2b24" stroke="#f2c14e" stroke-width="2.4"/>
    <path d="M150 6 Q162 30 150 48 Q138 30 150 6Z" fill="#ffd97a" class="flame"/>
  </svg>`;
}
export function lampSVG(lit = 'bright') {
  const glow = lit === 'bright' ? '#ffd97a' : '#e8a34f';
  return `<svg viewBox="0 0 80 80" class="lamp-svg" aria-hidden="true">
    <circle cx="40" cy="34" r="31" fill="${glow}" opacity="${lit === 'bright' ? 0.4 : 0.2}" class="lamp-glow"/>
    <path d="M40 8 Q52 27 40 42 Q28 27 40 8Z" fill="${glow}" class="flame"/>
    <path d="M40 22 Q46 31 40 39 Q34 31 40 22Z" fill="#fff6d8" class="flame"/>
    <path d="M10 52 Q40 68 70 52 L63 63 Q40 74 17 63Z" fill="#7a4a1e" stroke="#e8a33d" stroke-width="1.6"/>
    <path d="M33 65 L47 65 L45 76 L35 76Z" fill="#4a2c10"/></svg>`;
}
export function batikStrip(act = 0) {
  const colors = ['#e8a33d', '#35d0a5', '#ff6b5e'];
  const c = colors[act % 3];
  let d = '';
  for (let i = 0; i < 24; i++) d += `<path d="M${i * 54 + 27} 3 L${i * 54 + 49} 16 L${i * 54 + 27} 29 L${i * 54 + 5} 16Z" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${i * 54 + 27}" cy="16" r="3.6" fill="${c}"/>`;
  return `<svg class="batik" viewBox="0 0 1296 32" preserveAspectRatio="none" aria-hidden="true">${d}</svg>`;
}
export const ALIRAN_ICON = { api: 'Api', bayangan: 'Bayangan', bumi: 'Bumi', angin: 'Angin' };
export const ALIRAN_COLOR = { api: '#ff7a45', bayangan: '#9a86ff', bumi: '#b8c95e', angin: '#3fd2c0' };
export function intentIcon(type) {
  return { attack: '⚔', defend: '⛨', buff: '▲', debuff: '▼', aoe: '✹', heal: '✚' }[type] || '◆';
}
// Card art: carved emblem per aliran/type, not a repeated mini puppet.
export function cardArtSVG(c) {
  const col = ALIRAN_COLOR[c.aliran] || '#f2c14e';
  const seed = [...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const emblem = {
    attack: `<path d="M50 6 Q58 30 54 52 L60 78 L50 70 L40 78 L46 52 Q42 30 50 6Z" fill="${col}"/><path d="M34 62 L66 62 L62 72 L38 72Z" fill="#f2c14e"/>`,
    skill: `<path d="M50 8 L78 20 L74 52 Q66 72 50 80 Q34 72 26 52 L22 20Z" fill="none" stroke="${col}" stroke-width="5"/><path d="M50 22 L64 30 L61 50 Q57 62 50 66 Q43 62 39 50 L36 30Z" fill="${col}" opacity=".75"/>`,
    power: `<path d="M50 4 Q66 28 58 46 Q52 36 50 30 Q46 42 40 48 Q34 26 50 4Z" fill="${col}"/><circle cx="50" cy="62" r="13" fill="none" stroke="#f2c14e" stroke-width="4"/>`,
  }[c.type] || `<circle cx="50" cy="42" r="30" fill="none" stroke="${col}" stroke-width="5"/>`;
  return `<svg viewBox="0 0 100 86" class="card-art" aria-hidden="true">
    <circle cx="50" cy="43" r="40" fill="${col}" opacity=".14"/>
    ${emblem}${pierce(seed, 14, 86, 8, 78, 16, col, 1.4)}</svg>`;
}
