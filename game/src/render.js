// DALANG v3 render — carved wayang kulit puppets, not outlines: painted hide
// (gold-tan skin, layered gelung crowns, batik kain, sampur sashes, jointed
// arms with long fingers, weapons), strict profile, halus vs kasar moral
// silhouettes, five visually distinct dalangs, gunungan/kayon, blencong lamp.
const FAMILY = [
  { name: 'Buta', skin: '#a8432a', skin2: '#5e2010', cloth: '#3a1408', accent: '#ffb03d', crown: 'horns', bulk: 1.24, kasar: 1, weapon: 'claw' },
  { name: 'Naga', skin: '#2e8f6e', skin2: '#0d3d2c', cloth: '#0a2e3a', accent: '#5ef0c0', crown: 'crest', bulk: 1.0, kasar: .4, weapon: 'trident' },
  { name: 'Raksasa', skin: '#b03a4a', skin2: '#571222', cloth: '#2b0d16', accent: '#ff8a6b', crown: 'spikes', bulk: 1.4, kasar: 1, weapon: 'club' },
  { name: 'Garuda', skin: '#c98a2e', skin2: '#6e4510', cloth: '#12294d', accent: '#ffd94d', crown: 'beak', bulk: .96, kasar: .2, weapon: 'wing', wing: true },
  { name: 'Leak', skin: '#7a5aa8', skin2: '#35205e', cloth: '#1c0f30', accent: '#c9a6ff', crown: 'flame', bulk: 1.02, kasar: .7, weapon: 'claw' },
  { name: 'Barong', skin: '#c96a2e', skin2: '#6e3410', cloth: '#3a1c06', accent: '#ffb03d', crown: 'mane', bulk: 1.3, kasar: .8, weapon: 'claw' },
  { name: 'Kala', skin: '#5a6472', skin2: '#232830', cloth: '#101016', accent: '#dfe8f2', crown: 'halo', bulk: 1.14, kasar: .6, weapon: 'trident' },
  { name: 'Dewata', skin: '#e0aa3e', skin2: '#8a5a14', cloth: '#4a2c08', accent: '#ffe27a', crown: 'tier', bulk: .98, kasar: 0, weapon: 'chakra' },
];
// Five dalangs, each a different silhouette + weapon + palette (family = index).
const HERO = [
  { name: 'Arjuna', skin: '#e8b45a', skin2: '#9a621c', cloth: '#5e1420', cloth2: '#8a2432', accent: '#ffd94d', crown: 'gelung', bulk: .92, weapon: 'bow' },
  { name: 'Bima', skin: '#d98a3e', skin2: '#7a4414', cloth: '#1c1c22', cloth2: '#e8e0cc', accent: '#ffb03d', crown: 'bun', bulk: 1.22, weapon: 'mace', checkered: true },
  { name: 'Semar', skin: '#e8a84e', skin2: '#96601e', cloth: '#7a3410', cloth2: '#b85a1e', accent: '#ffe27a', crown: 'cap', bulk: 1.08, weapon: 'staff', belly: 1 },
  { name: 'Kresna', skin: '#c98a4e', skin2: '#6e3f16', cloth: '#241448', cloth2: '#4a2c8a', accent: '#c9a6ff', crown: 'tier', bulk: .96, weapon: 'chakra' },
  { name: 'Gatotkaca', skin: '#d9a44e', skin2: '#7f5518', cloth: '#12294d', cloth2: '#8a2432', accent: '#ffd94d', crown: 'star', bulk: 1.1, weapon: 'star', wing: true },
];
export function familyInfo(i) { return FAMILY[((i % 8) + 8) % 8]; }

let uid = 0;
// pierced-hide perforations: light through carved holes, clustered as filigree
function pierce(seed, x0, x1, y0, y1, n, color, r = 1.6) {
  let s = '', v = (seed * 2654435761) >>> 0;
  const rnd = () => (v = (v * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * (0.55 + rnd() * 0.9)).toFixed(1)}" fill="${color}" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  return s;
}
// batik kawung: rows of overlapping petal ellipses clipped by caller region
function kawung(x0, y0, cols, rows, dx, dy, color) {
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * dx + (r % 2) * dx / 2, y = y0 + r * dy;
    s += `<g fill="none" stroke="${color}" stroke-width="1.5" opacity=".75">
      <ellipse cx="${x}" cy="${y - 5}" rx="4.4" ry="6"/><ellipse cx="${x}" cy="${y + 5}" rx="4.4" ry="6"/>
      <ellipse cx="${x - 5}" cy="${y}" rx="6" ry="4.4"/><ellipse cx="${x + 5}" cy="${y}" rx="6" ry="4.4"/>
      <circle cx="${x}" cy="${y}" r="1.7" fill="${color}" stroke="none"/></g>`;
  }
  return s;
}
function checkered(x0, y0, cols, rows, s, a, b) {
  let out = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    out += `<rect x="${x0 + c * s}" y="${y0 + r * s}" width="${s}" height="${s}" fill="${(r + c) % 2 ? a : b}" opacity=".92"/>`;
  return out;
}
// Layered gelung crown: flame leaves sweeping back, gold-edged, pierced.
function crown(kind, acc, dark, skin) {
  const F = `stroke="${acc}" stroke-width="2.2" stroke-linejoin="round"`;
  const leaf = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}" ${F}/>`;
  switch (kind) {
    case 'gelung': return `
      ${leaf('M124 70 Q64 66 38 22 Q34 8 52 14 Q104 28 124 52Z', dark)}
      ${leaf('M126 64 Q84 44 68 12 Q104 24 126 46Z', skin)}
      ${leaf('M128 60 Q108 34 106 10 Q128 28 132 52Z', dark)}
      <path d="M52 30 Q88 40 118 56 M78 24 Q104 36 122 52" stroke="${acc}" stroke-width="1.8" fill="none" opacity=".85"/>
      <circle cx="46" cy="18" r="5.5" fill="${acc}"/>`;
    case 'tier': return `
      ${leaf('M124 70 Q68 68 44 34 Q40 20 58 24 Q106 34 124 54Z', dark)}
      ${leaf('M126 62 Q92 48 80 20 Q112 30 128 50Z', skin)}
      ${leaf('M128 56 Q112 34 114 14 Q130 30 132 52Z', dark)}
      <path d="M58 38 Q92 44 120 58 M90 30 Q110 40 124 54" stroke="${acc}" stroke-width="1.8" fill="none" opacity=".85"/>
      <circle cx="116" cy="16" r="5.5" fill="${acc}"/>`;
    case 'bun': return `
      ${leaf('M104 62 Q84 34 104 20 Q128 30 128 58 Q116 48 104 62Z', dark)}
      <circle cx="106" cy="24" r="13" fill="${dark}" ${F}/><circle cx="106" cy="24" r="6" fill="none" stroke="${acc}" stroke-width="2"/>
      <path d="M92 52 Q112 40 128 54" stroke="${acc}" stroke-width="2.4" fill="none"/>`;
    case 'cap': return `
      ${leaf('M96 66 Q92 36 118 30 Q140 38 136 62 Q118 50 96 66Z', dark)}
      <path d="M98 58 Q118 46 136 58" stroke="${acc}" stroke-width="3" fill="none"/>
      <circle cx="118" cy="34" r="4.5" fill="${acc}"/>`;
    case 'star': return `
      ${leaf('M112 66 Q80 54 62 22 Q92 28 110 46 Q104 20 122 8 Q134 32 130 58Z', dark)}
      <path d="M118 18 L123 32 L137 32 L126 41 L130 54 L118 46 L107 54 L111 41 L100 32 L114 32Z" fill="${acc}"/>
      <circle cx="64" cy="24" r="4" fill="${acc}"/>`;
    case 'horns': return `
      ${leaf('M104 58 Q58 52 36 12 Q72 16 100 40 Q112 14 140 10 Q122 38 128 58Z', dark)}
      <path d="M52 26 Q80 34 104 48 M126 24 Q118 40 120 54" stroke="${acc}" stroke-width="1.8" fill="none" opacity=".85"/>`;
    case 'spikes': return `
      ${leaf('M92 64 L72 16 L98 42 L108 6 L120 40 L142 14 L134 62Z', dark)}
      <circle cx="108" cy="12" r="4.5" fill="${acc}"/>`;
    case 'crest': return `
      ${leaf('M100 64 Q66 44 66 8 Q92 24 106 44 Q112 16 136 8 Q130 40 128 62Z', dark)}
      <path d="M78 24 Q98 38 112 54" stroke="${acc}" stroke-width="1.8" fill="none"/>`;
    case 'beak': return `
      ${leaf('M104 64 Q64 56 50 20 Q86 24 108 44 Q116 18 140 16 Q126 42 128 62Z', dark)}
      <circle cx="52" cy="22" r="4.5" fill="${acc}"/>`;
    case 'flame': return `
      ${leaf('M104 64 Q76 40 88 8 Q104 28 110 44 Q120 14 142 6 Q132 40 128 62Z', dark)}
      <path d="M96 30 Q108 44 114 58" stroke="${acc}" stroke-width="1.8" fill="none"/>`;
    case 'mane': return `
      ${leaf('M88 70 Q52 58 58 24 L80 42 L84 10 L102 36 L122 12 L124 40 L146 28 Q140 64 124 72Z', dark)}
      ${pierce(7, 66, 138, 20, 62, 22, acc, 1.5)}`;
    case 'halo': return `
      <circle cx="112" cy="58" r="52" fill="none" stroke="${acc}" stroke-width="3.4"/>
      <circle cx="112" cy="58" r="60" fill="none" stroke="${acc}" stroke-width="1.5" opacity=".55"/>
      ${leaf('M100 66 Q96 34 120 26 Q136 40 130 64Z', dark)}`;
    default: return leaf('M112 66 Q80 54 62 22 Q94 28 112 48 Q108 22 126 10 Q136 34 130 60Z', dark);
  }
}
function weapon(kind, acc, dark) {
  const G = `stroke="${acc}" stroke-linecap="round"`;
  switch (kind) {
    case 'bow': return `<path d="M196 96 Q226 160 196 232" fill="none" stroke="#7a4a1e" stroke-width="8" ${''}/>
      <path d="M196 96 Q226 160 196 232" fill="none" stroke="${acc}" stroke-width="2"/>
      <path d="M196 96 L196 232" stroke="#f7e3b8" stroke-width="1.6"/>
      <path d="M150 164 L214 164" stroke="#e8d5ae" stroke-width="3.4"/><path d="M214 164 L200 156 L202 164 L200 172Z" fill="${acc}"/>
      <path d="M150 164 L138 154 L144 164 L138 174Z" fill="#c0392b"/>`;
    case 'mace': return `<path d="M188 150 L214 226" stroke="#7a4a1e" stroke-width="8" stroke-linecap="round"/>
      <path d="M198 84 Q232 100 226 138 Q220 170 194 172 Q166 164 170 130 Q174 98 198 84Z" fill="#8a5a14" stroke="${acc}" stroke-width="3"/>
      ${[0,60,120,180,240,300].map((a)=>{const r=a*Math.PI/180;return `<circle cx="${198+27*Math.cos(r)}" cy="${128+40*Math.sin(r)}" r="5" fill="${acc}"/>`;}).join('')}
      <path d="M182 118 Q196 108 212 118 M180 140 Q196 130 214 140" stroke="${acc}" stroke-width="2.2" fill="none"/>
      <circle cx="196" cy="104" r="5" fill="${acc}"/>`;
    case 'staff': return `<path d="M192 108 L202 268" stroke="#7a4a1e" stroke-width="7" stroke-linecap="round"/>
      <circle cx="192" cy="100" r="11" fill="none" stroke="${acc}" stroke-width="3.4"/><circle cx="192" cy="100" r="4" fill="${acc}"/>`;
    case 'chakra': return `<circle cx="198" cy="128" r="30" fill="none" stroke="${acc}" stroke-width="5"/>
      <circle cx="198" cy="128" r="19" fill="none" stroke="${acc}" stroke-width="2.4" opacity=".8"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return `<path d="M${198 + 30 * Math.cos(r)} ${128 + 30 * Math.sin(r)} L${198 + 40 * Math.cos(r)} ${128 + 40 * Math.sin(r)}" stroke="${acc}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}
      <circle cx="198" cy="128" r="6" fill="${acc}"/>`;
    case 'star': return `<path d="M198 92 L208 120 L237 121 L214 139 L222 168 L198 151 L174 168 L182 139 L159 121 L188 120Z" fill="#ffd94d" stroke="#fff2c8" stroke-width="2" stroke-linejoin="round"/>`;
    case 'trident': return `<path d="M198 140 L206 248" stroke="#7a4a1e" stroke-width="7" stroke-linecap="round"/>
      <path d="M176 92 L182 140 M198 78 L198 140 M220 92 L214 140 M182 140 Q198 152 214 140" fill="none" stroke="${acc}" stroke-width="5" stroke-linecap="round"/>
      <path d="M176 92 L170 108 L184 106Z M198 78 L191 96 L205 96Z M220 92 L212 106 L226 108Z" fill="${acc}"/>`;
    case 'club': return `<path d="M186 152 L218 232" stroke="#5e3a14" stroke-width="13" stroke-linecap="round"/>
      <path d="M196 92 Q228 104 224 140 Q218 168 192 166 Q168 158 174 128 Q178 102 196 92Z" fill="${dark}" stroke="${acc}" stroke-width="2.6"/>
      ${pierce(31, 180, 216, 102, 156, 18, acc, 2)}`;
    case 'wing': return `<path d="M96 128 Q40 96 18 40 Q64 58 96 96 Q70 70 74 34 Q104 66 108 112Z" fill="${dark}" stroke="${acc}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M92 118 Q58 96 38 62 M98 104 Q76 80 82 52" stroke="${acc}" stroke-width="1.8" fill="none" opacity=".85"/>`;
    default: return ''; // claw = long talon fingers on the front hand
  }
}
// One carved puppet in strict profile facing right, painted hide, on its stick.
export function puppetSVG({ family = 0, hero = false, flip = false, ghost = false, accent = null } = {}) {
  const p = hero ? HERO[((family % 5) + 5) % 5] : familyInfo(family);
  const acc = accent || p.accent;
  const kasar = hero ? 0 : (p.kasar || 0);
  const bulk = p.bulk || 1;
  const belly = p.belly || kasar * .55;
  const id = `pg${++uid}`;
  const seed = family * 13 + (hero ? 5 : 29);
  const claw = p.weapon === 'claw';
  // head profile: forehead -> long nose -> lips -> chin -> jaw -> neck (halus),
  // blunt big nose + fangs + round eye (kasar)
  const face = hero || kasar < .35
    ? 'Q140 62 146 78 L166 96 L148 102 L154 110 L146 116 Q152 126 142 132 Q128 138 122 128'
    : `Q142 62 150 80 L${168 + kasar * 8} 100 L150 104 L158 114 L148 120 Q156 132 144 138 Q128 142 122 130`;
  const eye = hero || kasar < .35
    ? `<path d="M124 86 Q136 79 147 86 Q136 92 124 86Z" fill="#fff6dd"/><circle cx="139" cy="85.5" r="2.8" fill="#140b04"/>
       <path d="M122 80 Q136 73 149 80" stroke="#2b1a08" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<circle cx="136" cy="86" r="${6 + kasar * 2.4}" fill="#fff6dd"/><circle cx="139" cy="86" r="3" fill="#140b04"/>
       <path d="M122 76 Q138 68 152 78" stroke="#2b1a08" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const fang = kasar > .35 ? `<path d="M148 118 L153 134 L159 116Z" fill="#fff6dd"/><path d="M138 122 L141 133 L146 120Z" fill="#fff6dd"/>` : '';
  const fingers = (x, y, long) => [0, 1, 2, 3].map((i) =>
    `<path d="M${x} ${y} Q${x + 8 + i * 3} ${y + long * .6} ${x + 6 + i * 5} ${y + long}" fill="none" stroke="url(#${id})" stroke-width="4.6" stroke-linecap="round"/>`).join('');
  return `<svg viewBox="-24 0 288 320" class="puppet ${ghost ? 'ghost' : ''} ${hero ? 'halus' : 'kasar'}" style="transform:scaleX(${flip ? -1 : 1})" aria-hidden="true">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.skin}"/><stop offset="1" stop-color="${p.skin2}"/>
    </linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.cloth2 || p.cloth}"/><stop offset="1" stop-color="${p.cloth}"/>
    </linearGradient>
    <clipPath id="${id}k"><path d="M92 196 L150 196 L168 282 L74 282Z"/></clipPath>
  </defs>
  <g transform="translate(120 0) scale(${bulk} 1) translate(-120 0)">
    <!-- sampur sash streaming behind -->
    <path d="M104 148 Q58 172 40 232 Q66 206 82 188 Q70 228 76 258 Q92 216 106 194Z" fill="${acc}" opacity=".6"/>
    <path d="M104 150 Q52 168 30 224" fill="none" stroke="#fff2c8" stroke-width="2" opacity=".7"/>
    ${p.wing ? weapon('wing', acc, p.cloth) : ''}
    <!-- back arm, jointed, long fingers -->
    <g class="arm arm-back">
      <path d="M104 146 Q76 176 72 216 L88 220 Q96 186 116 162Z" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
      <circle cx="80" cy="218" r="7" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
      ${fingers(80, 222, claw ? 34 : 26)}
      <circle cx="92" cy="182" r="6" fill="none" stroke="${acc}" stroke-width="2.6"/>
    </g>
    <!-- legs in stride under the kain -->
    <path d="M102 262 Q92 288 76 300 L96 306 Q110 290 116 270Z" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
    <path d="M134 262 Q148 286 168 294 L162 308 Q138 300 126 276Z" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
    <path d="M76 300 L58 308 L96 310 L96 302Z M162 308 L186 306 L168 294Z" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
    <!-- kain: flared batik skirt with pointed panels -->
    <path d="M92 196 L150 196 L168 282 L146 268 L132 286 L118 268 L102 286 L90 268 L74 282Z"
      fill="url(#${id}c)" stroke="${acc}" stroke-width="2.4" stroke-linejoin="round"/>
    <g clip-path="url(#${id}k)">${p.checkered ? checkered(72, 198, 8, 7, 13, '#14141a', '#e8e0cc') : kawung(88, 216, 4, 3, 24, 24, acc)}</g>
    <path d="M92 196 L150 196 L153 210 L89 210Z" fill="${acc}"/>
    <path d="M86 262 L156 262" stroke="${acc}" stroke-width="2.4"/>
    ${pierce(seed, 84, 158, 214, 258, 20, '#ffe9b0', 1.4)}
    <!-- torso: chest, wasp waist or round belly -->
    <path d="M104 128 Q128 120 140 138 Q146 160 ${140 + belly * 16} 178 Q138 196 124 200 L102 200 Q92 176 94 152 Q96 134 104 128Z"
      fill="url(#${id})" stroke="${acc}" stroke-width="2.2"/>
    ${belly > .4 ? `<ellipse cx="128" cy="176" rx="${24 + belly * 12}" ry="25" fill="url(#${id})" stroke="${acc}" stroke-width="2"/>` : ''}
    <path d="M98 136 L142 176 L134 192 L94 152Z" fill="url(#${id}c)" stroke="${acc}" stroke-width="1.8" opacity=".95"/>
    <path d="M104 140 Q122 154 140 140 M106 152 Q122 164 138 152" fill="none" stroke="${acc}" stroke-width="3"/>
    <circle cx="122" cy="162" r="6" fill="${acc}"/><circle cx="122" cy="162" r="2.6" fill="#8a2118"/>
    ${pierce(seed + 1, 102, 140, 132, 192, 24, '#ffe9b0', 1.4)}
    <!-- head -->
    ${hero ? `<g transform="translate(118 68) scale(1.32) translate(-118 -68)">${crown(p.crown, acc, p.cloth, p.skin2)}</g>` : crown(p.crown, acc, p.cloth, p.skin2)}
    <path d="M104 62 Q126 50 138 62 ${face} L120 146 Q104 142 100 124 Q94 92 104 62Z"
      fill="url(#${id})" stroke="${acc}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M104 66 Q96 96 102 124" fill="none" stroke="${p.skin2}" stroke-width="5" opacity=".8"/>
    ${eye}${fang}
    <circle cx="108" cy="102" r="8" fill="none" stroke="${acc}" stroke-width="3"/><circle cx="108" cy="102" r="3" fill="${acc}"/>
    <path d="M118 132 Q130 140 142 134" stroke="${acc}" stroke-width="3.4" fill="none"/>
    ${pierce(seed + 2, 62, 128, 14, 58, 20, '#ffe9b0', 1.4)}
    <!-- front arm bent, holding the weapon -->
    ${p.weapon !== 'wing' ? weapon(p.weapon, acc, p.cloth) : ''}
    <g class="arm arm-front">
      <path d="M134 144 Q168 152 186 176 L172 188 Q152 170 128 162Z" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
      <circle cx="180" cy="182" r="8" fill="url(#${id})" stroke="${acc}" stroke-width="1.8"/>
      ${fingers(182, 186, claw ? 38 : 24)}
      <circle cx="150" cy="156" r="6.5" fill="none" stroke="${acc}" stroke-width="2.8"/>
    </g>
    <!-- control stick -->
    <path d="M120 282 L120 318" stroke="#8a5a24" stroke-width="5" stroke-linecap="round"/>
    <circle cx="120" cy="292" r="4" fill="${acc}"/>
  </g></svg>`;
}
// Gunungan / kayon: flame-edged leaf, tree of life, gate at the roots.
export function gununganSVG(cls = '') {
  let branches = '';
  for (let i = 0; i < 6; i++) {
    const y = 92 + i * 34, w = 30 + i * 17;
    branches += `<path d="M150 ${y} Q${150 - w} ${y - 26} ${150 - w - 14} ${y - 6} M150 ${y} Q${150 + w} ${y - 26} ${150 + w + 14} ${y - 6}"
      stroke="#7a4a1e" stroke-width="4.4" fill="none" opacity=".95"/>
    ${[-1, 1].map((sgn) => { const cx = 150 + sgn * (w + 12), cy = y - 10; return `
      <circle cx="${cx}" cy="${cy}" r="15" fill="#14351f" stroke="#c98a2e" stroke-width="2.2"/>
      <circle cx="${cx - sgn * 13}" cy="${cy + 8}" r="10" fill="#1d4a2a" stroke="#c98a2e" stroke-width="1.8"/>
      <circle cx="${cx + sgn * 4}" cy="${cy - 6}" r="3" fill="#ffd97a"/><circle cx="${cx - sgn * 7}" cy="${cy + 4}" r="2.4" fill="#ffd97a"/>`; }).join('')}`;
  }
  const flameEdge = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8, y = 330 - t * 300, x = 24 + Math.sin(t * Math.PI * .72) * 96;
    return `<path d="M${x} ${y} q-16 -6 -20 -24 q14 4 24 16Z" fill="#8a5a14" opacity=".85"/>
            <path d="M${300 - x} ${y} q16 -6 20 -24 q-14 4 -24 16Z" fill="#8a5a14" opacity=".85"/>`;
  }).join('');
  return `<svg viewBox="0 0 300 340" class="gunungan ${cls}" aria-hidden="true">
    ${flameEdge}
    <path d="M150 4 Q204 88 238 190 Q262 266 278 332 L22 332 Q38 266 62 190 Q96 88 150 4Z"
      fill="#1d1005" stroke="#e8a33d" stroke-width="3.6"/>
    <path d="M150 30 Q192 104 220 194 Q240 260 252 316 L48 316 Q60 260 80 194 Q108 104 150 30Z"
      fill="#2b1808" stroke="#f2c14e" stroke-width="1.8" opacity=".95"/>
    <path d="M150 332 Q144 240 150 150 Q154 96 150 52" stroke="#7a4a1e" stroke-width="9" fill="none"/>
    ${branches}
    ${pierce(99, 66, 234, 70, 306, 110, '#ffd97a', 1.8)}
    <path d="M112 332 Q120 288 150 276 Q180 288 188 332Z" fill="#0c2b24" stroke="#f2c14e" stroke-width="2.6"/>
    <path d="M128 332 Q134 304 150 298 Q166 304 172 332Z" fill="#ffd97a" opacity=".85"/>
    <path d="M150 4 Q164 30 150 50 Q136 30 150 4Z" fill="#ffd97a" class="flame"/>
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
// Card art: carved emblem per aliran/type, pierced like the puppets.
export function cardArtSVG(c) {
  const col = ALIRAN_COLOR[c.aliran] || '#f2c14e';
  const seed = [...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const emblem = {
    attack: `<path d="M50 4 Q60 28 55 52 L62 80 L50 71 L38 80 L45 52 Q40 28 50 4Z" fill="${col}"/><path d="M32 62 L68 62 L63 73 L37 73Z" fill="#f2c14e"/>`,
    skill: `<path d="M50 6 L80 19 L75 52 Q67 73 50 82 Q33 73 25 52 L20 19Z" fill="none" stroke="${col}" stroke-width="5"/><path d="M50 21 L65 29 L62 50 Q58 63 50 67 Q42 63 38 50 L35 29Z" fill="${col}" opacity=".8"/>`,
    power: `<path d="M50 3 Q67 27 59 46 Q53 36 50 29 Q46 42 40 48 Q33 25 50 3Z" fill="${col}"/><circle cx="50" cy="63" r="13" fill="none" stroke="#f2c14e" stroke-width="4"/>`,
  }[c.type] || `<circle cx="50" cy="42" r="30" fill="none" stroke="${col}" stroke-width="5"/>`;
  return `<svg viewBox="0 0 100 86" class="card-art" aria-hidden="true">
    <circle cx="50" cy="43" r="40" fill="${col}" opacity=".15"/>
    ${emblem}${pierce(seed, 14, 86, 8, 78, 16, col, 1.4)}</svg>`;
}
