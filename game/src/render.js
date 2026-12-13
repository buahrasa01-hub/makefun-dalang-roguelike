// DALANG v4 render — hand-carved wayang kulit detail pass.
// Fixes over v3 (Bayu: "gambar wayang nya kurang / detail"): crowns are no
// longer two tall rabbit-ear leaves but layered gelung fans with scalloped
// flame petals, garuda-mungkur neck wing, sumping ear leaf, spool earring,
// triple necklace, chest plate, armlets/bracelets, keris at the back waist,
// parang+kawung kain with scalloped gold hem, twin sampur ribbons, structured
// pierced-hide filigree (light through carved holes along the edges, not
// random confetti), dark carved outline + painted gradient hide. Gunungan is
// tiered foliage scallops + flame border + deer/bird + gate stairs, not a
// circle-covered Christmas tree. Card art is a little kelir scene, not an icon.
const FAMILY = [
  { name: 'Buta', skin: '#b04a2a', skin2: '#5e2010', cloth: '#3a1408', cloth2: '#6e2a10', accent: '#ffb03d', crown: 'horns', bulk: 1.26, kasar: 1, weapon: 'claw' },
  { name: 'Naga', skin: '#2e9a72', skin2: '#0d3d2c', cloth: '#0a2e3a', cloth2: '#14505e', accent: '#5ef0c0', crown: 'crest', bulk: 1.0, kasar: .4, weapon: 'trident' },
  { name: 'Raksasa', skin: '#b83a4e', skin2: '#571222', cloth: '#2b0d16', cloth2: '#571c2a', accent: '#ff8a6b', crown: 'spikes', bulk: 1.42, kasar: 1, weapon: 'club' },
  { name: 'Garuda', skin: '#d1942e', skin2: '#6e4510', cloth: '#12294d', cloth2: '#1e4472', accent: '#ffd94d', crown: 'beak', bulk: .96, kasar: .2, weapon: 'wing', wing: true },
  { name: 'Leak', skin: '#8262b0', skin2: '#35205e', cloth: '#1c0f30', cloth2: '#3a2060', accent: '#c9a6ff', crown: 'flame', bulk: 1.02, kasar: .7, weapon: 'claw' },
  { name: 'Barong', skin: '#d16e2e', skin2: '#6e3410', cloth: '#3a1c06', cloth2: '#6e3a12', accent: '#ffb03d', crown: 'mane', bulk: 1.32, kasar: .8, weapon: 'claw' },
  { name: 'Kala', skin: '#64707e', skin2: '#232830', cloth: '#101016', cloth2: '#2a3038', accent: '#dfe8f2', crown: 'halo', bulk: 1.16, kasar: .6, weapon: 'trident' },
  { name: 'Dewata', skin: '#e6b242', skin2: '#8a5a14', cloth: '#4a2c08', cloth2: '#7a4c14', accent: '#ffe27a', crown: 'tier', bulk: .98, kasar: 0, weapon: 'chakra' },
];
const HERO = [
  { name: 'Arjuna', skin: '#eeb85c', skin2: '#9a621c', cloth: '#5e1420', cloth2: '#96303e', accent: '#ffd94d', crown: 'gelung', bulk: .92, weapon: 'bow' },
  { name: 'Bima', skin: '#e09242', skin2: '#7a4414', cloth: '#1c1c22', cloth2: '#e8e0cc', accent: '#ffb03d', crown: 'bun', bulk: 1.24, weapon: 'mace', checkered: true },
  { name: 'Semar', skin: '#eeb054', skin2: '#96601e', cloth: '#7a3410', cloth2: '#c46222', accent: '#ffe27a', crown: 'cap', bulk: 1.1, weapon: 'staff', belly: 1 },
  { name: 'Kresna', skin: '#d19452', skin2: '#6e3f16', cloth: '#241448', cloth2: '#55349c', accent: '#c9a6ff', crown: 'tier', bulk: .96, weapon: 'chakra' },
  { name: 'Gatotkaca', skin: '#e2aa52', skin2: '#7f5518', cloth: '#12294d', cloth2: '#96303e', accent: '#ffd94d', crown: 'star', bulk: 1.12, weapon: 'star', wing: true },
];
export function familyInfo(i) { return FAMILY[((i % 8) + 8) % 8]; }

let uid = 0;
const OUT = '#2b1606'; // carved dark outline
function pierce(seed, x0, x1, y0, y1, n, color, r = 1.6) {
  let s = '', v = (seed * 2654435761) >>> 0;
  const rnd = () => (v = (v * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * (0.55 + rnd() * 0.9)).toFixed(1)}" fill="${color}" opacity="${(0.45 + rnd() * 0.55).toFixed(2)}"/>`;
  }
  return s;
}
// structured filigree: dotted arcs following a curve (carved lace edge)
function laceArc(x0, y0, cx, cy, x1, y1, n, color, r = 1.7) {
  let s = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" opacity=".9"/>`;
  }
  return s;
}
function kawung(x0, y0, cols, rows, dx, dy, color) {
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * dx + (r % 2) * dx / 2, y = y0 + r * dy;
    s += `<g fill="none" stroke="${color}" stroke-width="1.5" opacity=".8">
      <ellipse cx="${x}" cy="${y - 5}" rx="4.4" ry="6"/><ellipse cx="${x}" cy="${y + 5}" rx="4.4" ry="6"/>
      <ellipse cx="${x - 5}" cy="${y}" rx="6" ry="4.4"/><ellipse cx="${x + 5}" cy="${y}" rx="6" ry="4.4"/>
      <circle cx="${x}" cy="${y}" r="1.7" fill="${color}" stroke="none"/></g>`;
  }
  return s;
}
function parang(x0, y0, w, h, color) { // diagonal batik parang blades
  let s = '';
  for (let i = -2; i < 7; i++) {
    const x = x0 + i * 18;
    s += `<path d="M${x} ${y0 + h} Q${x + 22} ${y0 + h * .55} ${x + 30} ${y0} Q${x + 12} ${y0 + h * .4} ${x - 6} ${y0 + h}Z" fill="${color}" opacity=".28"/>`;
  }
  return s;
}
function checkered(x0, y0, cols, rows, s, a, b) {
  let out = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    out += `<rect x="${x0 + c * s}" y="${y0 + r * s}" width="${s}" height="${s}" fill="${(r + c) % 2 ? a : b}" opacity=".94"/>`;
  return out;
}
// Gelung fan: five scalloped flame petals sweeping back-left from the head,
// layered dark/gold, lace-dotted. Low and wide — never two upright ears.
function gelungFan(acc, dark, mid, tall = 1) {
  const petals = [
    [128, 74, 52, 96, 30, 58, 62, 30, 118, 52],
    [130, 66, 66, 78, 44, 34, 78, 16, 122, 44],
    [132, 58, 84, 58, 68, 20, 98, 8, 128, 40],
    [134, 54, 104, 44, 100, 12, 124, 10, 134, 38],
    [136, 56, 122, 38, 126, 16, 144, 26, 138, 48],
  ];
  let s = '';
  petals.forEach((p, i) => {
    const [x0, y0, cx1, cy1, tx, ty, cx2, cy2, x1, y1] = p;
    const Y = (y) => 74 - (74 - y) * tall;
    s += `<path d="M${x0} ${Y(y0)} Q${cx1} ${Y(cy1)} ${tx} ${Y(ty)} Q${cx2} ${Y(cy2)} ${x1} ${Y(y1)} Q${(x0 + x1) / 2} ${Y(y0 - 8)} ${x0} ${Y(y0)}Z"
      fill="${i % 2 ? mid : dark}" stroke="${acc}" stroke-width="2" stroke-linejoin="round"/>`;
    s += laceArc(x0 - 4, Y(y0 - 4), cx1 + 6, Y(cy1 - 2), tx + 8, Y(ty + 6), 5, '#ffe9b0', 1.4);
  });
  s += `<circle cx="132" cy="${74 - 66 * tall}" r="5" fill="${acc}" stroke="${OUT}" stroke-width="1.4"/>`;
  return s;
}
function crown(kind, acc, dark, mid) {
  const F = `stroke="${acc}" stroke-width="2.2" stroke-linejoin="round"`;
  const leaf = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}" ${F}/>`;
  switch (kind) {
    case 'gelung': return gelungFan(acc, dark, mid, 1);
    case 'tier': return gelungFan(acc, dark, mid, 1.12) +
      `<path d="M104 62 Q126 46 142 58 L138 70 Q122 60 108 70Z" fill="${dark}" ${F}/>
       <circle cx="124" cy="54" r="4.6" fill="${acc}"/><circle cx="110" cy="60" r="3" fill="${acc}"/><circle cx="138" cy="60" r="3" fill="${acc}"/>`;
    case 'bun': return gelungFan(acc, dark, mid, .62) +
      `<circle cx="108" cy="34" r="15" fill="${dark}" ${F}/><circle cx="108" cy="34" r="8" fill="none" stroke="${acc}" stroke-width="2.2"/>
       <path d="M96 30 Q108 22 120 30 M95 40 Q108 33 121 40" stroke="${acc}" stroke-width="1.8" fill="none"/>
       <circle cx="108" cy="34" r="3.4" fill="${acc}"/>`;
    case 'cap': return gelungFan(acc, dark, mid, .5) +
      `<path d="M96 68 Q94 36 120 30 Q144 38 140 66 Q120 52 96 68Z" fill="${dark}" ${F}/>
       <path d="M98 58 Q120 44 138 58 M102 48 Q120 38 134 48" stroke="${acc}" stroke-width="2.6" fill="none"/>
       ${laceArc(100, 62, 120, 48, 136, 62, 7, '#ffe9b0', 1.5)}<circle cx="120" cy="34" r="4.5" fill="${acc}"/>`;
    case 'star': return gelungFan(acc, dark, mid, .92) +
      `<path d="M124 8 L129 22 L144 22 L132 31 L136 46 L124 37 L112 46 L116 31 L104 22 L119 22Z" fill="${acc}" stroke="#fff2c8" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'horns': return `
      ${leaf('M108 66 Q56 62 30 18 Q66 16 100 44 Q108 16 138 8 Q126 40 132 64Z', dark)}
      ${leaf('M112 60 Q76 50 56 26 Q88 30 108 48Z', mid)}
      ${laceArc(44, 30, 78, 42, 106, 56, 7, '#ffe9b0', 1.6)}
      <path d="M124 22 Q118 42 122 60" stroke="${acc}" stroke-width="2" fill="none"/>`;
    case 'spikes': return `
      ${leaf('M90 70 L64 14 L94 44 L104 4 L118 42 L144 12 L136 68Z', dark)}
      ${leaf('M98 62 L84 30 L104 50 L112 24 L122 52 L134 34 L128 64Z', mid)}
      <circle cx="104" cy="10" r="4.5" fill="${acc}"/>${laceArc(78, 34, 108, 52, 132, 40, 7, '#ffe9b0', 1.5)}`;
    case 'crest': return `
      ${leaf('M98 70 Q58 52 58 8 Q90 22 106 46 Q112 14 140 6 Q132 44 130 68Z', dark)}
      ${leaf('M104 62 Q78 48 74 24 Q96 34 108 52Z', mid)}
      ${laceArc(70, 26, 96, 44, 118, 58, 7, '#ffe9b0', 1.5)}`;
    case 'beak': return gelungFan(acc, dark, mid, .95) +
      `<circle cx="52" cy="30" r="4.5" fill="${acc}"/>`;
    case 'flame': return `
      ${leaf('M100 70 Q68 44 82 6 Q100 26 108 46 Q118 12 144 4 Q134 44 130 68Z', dark)}
      ${leaf('M108 62 Q90 42 96 22 Q108 38 114 52 Q122 30 134 22 Q128 48 124 64Z', mid)}
      ${laceArc(92, 30, 108, 48, 124, 34, 6, '#ffe9b0', 1.5)}`;
    case 'mane': return `
      ${leaf('M86 78 Q44 66 52 22 L76 44 L80 8 L100 38 L122 10 L126 42 L150 28 Q144 72 124 80Z', dark)}
      ${leaf('M94 70 Q66 60 68 34 L86 50 L92 26 L106 48 L120 30 L122 54 L138 44 Q134 70 120 74Z', mid)}
      ${pierce(7, 62, 140, 20, 68, 26, acc, 1.6)}`;
    case 'halo': return `
      <circle cx="114" cy="62" r="54" fill="none" stroke="${acc}" stroke-width="3.6"/>
      <circle cx="114" cy="62" r="63" fill="none" stroke="${acc}" stroke-width="1.6" opacity=".55"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${114 + 58 * Math.cos(a)}" cy="${62 + 58 * Math.sin(a)}" r="2.6" fill="${acc}"/>`; }).join('')}
      ${gelungFan(acc, dark, mid, .7)}`;
    default: return gelungFan(acc, dark, mid, .9);
  }
}
function weapon(kind, acc, dark) {
  const glow = `stroke="${acc}" stroke-width="9" opacity=".22" fill="none" stroke-linecap="round"`;
  switch (kind) {
    case 'bow': return `<path d="M202 84 Q238 162 202 244" ${glow}/>
      <path d="M202 84 Q238 162 202 244" fill="none" stroke="#7a4a1e" stroke-width="8"/>
      <path d="M202 84 Q238 162 202 244" fill="none" stroke="${acc}" stroke-width="2.2"/>
      <path d="M202 84 L202 244" stroke="#f7e3b8" stroke-width="1.7"/>
      <path d="M148 164 L222 164" stroke="#e8d5ae" stroke-width="3.6"/><path d="M222 164 L206 155 L209 164 L206 173Z" fill="${acc}"/>
      <path d="M148 164 L134 152 L141 164 L134 176Z" fill="#c0392b"/>
      <circle cx="202" cy="84" r="5" fill="${acc}"/><circle cx="202" cy="244" r="5" fill="${acc}"/>`;
    case 'mace': return `<path d="M190 152 L218 234" stroke="#7a4a1e" stroke-width="8" stroke-linecap="round"/>
      <path d="M200 78 Q238 96 232 138 Q226 174 196 176 Q164 168 168 130 Q172 94 200 78Z" fill="#8a5a14" stroke="${acc}" stroke-width="3"/>
      ${[0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return `<circle cx="${200 + 29 * Math.cos(r)}" cy="${128 + 42 * Math.sin(r)}" r="5.4" fill="${acc}" stroke="${OUT}" stroke-width="1"/>`; }).join('')}
      <path d="M180 114 Q198 102 218 114 M178 142 Q198 130 220 142 M186 92 Q200 86 214 94" stroke="${acc}" stroke-width="2.4" fill="none"/>
      <circle cx="198" cy="100" r="5.4" fill="${acc}"/>${pierce(41, 180, 220, 96, 162, 14, '#ffe9b0', 1.5)}`;
    case 'staff': return `<path d="M194 104 L206 276" stroke="#7a4a1e" stroke-width="7" stroke-linecap="round"/>
      <circle cx="194" cy="94" r="13" fill="none" stroke="${acc}" stroke-width="3.6"/><circle cx="194" cy="94" r="4.6" fill="${acc}"/>
      <path d="M194 81 L194 66 M183 86 L172 76 M205 86 L216 76" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>`;
    case 'chakra': return `<circle cx="204" cy="126" r="34" ${glow}/>
      <circle cx="204" cy="126" r="32" fill="none" stroke="${acc}" stroke-width="5.4"/>
      <circle cx="204" cy="126" r="20" fill="none" stroke="${acc}" stroke-width="2.6" opacity=".85"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return `<path d="M${204 + 32 * Math.cos(r)} ${126 + 32 * Math.sin(r)} L${204 + 44 * Math.cos(r)} ${126 + 44 * Math.sin(r)}" stroke="${acc}" stroke-width="4.4" stroke-linecap="round"/>`; }).join('')}
      <circle cx="204" cy="126" r="6.6" fill="${acc}"/>`;
    case 'star': return `<path d="M204 84 L216 116 L250 117 L223 137 L232 170 L204 151 L176 170 L185 137 L158 117 L192 116Z" fill="#ffd94d" stroke="#fff2c8" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="204" cy="128" r="8" fill="#fff2c8"/>`;
    case 'trident': return `<path d="M202 142 L212 256" stroke="#7a4a1e" stroke-width="7" stroke-linecap="round"/>
      <path d="M178 88 L186 142 M202 72 L202 142 M226 88 L218 142 M186 142 Q202 156 218 142" fill="none" stroke="${acc}" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M178 88 L171 106 L187 104Z M202 72 L194 92 L210 92Z M226 88 L217 104 L233 106Z" fill="${acc}"/>`;
    case 'club': return `<path d="M188 154 L222 238" stroke="#5e3a14" stroke-width="14" stroke-linecap="round"/>
      <path d="M198 86 Q234 100 230 140 Q224 172 194 170 Q166 162 172 128 Q178 98 198 86Z" fill="${dark}" stroke="${acc}" stroke-width="2.8"/>
      ${pierce(31, 180, 222, 98, 160, 22, acc, 2.1)}`;
    case 'wing': return `<path d="M98 132 Q36 100 12 36 Q62 56 98 98 Q68 70 74 30 Q108 66 112 116Z" fill="${dark}" stroke="${acc}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M94 120 Q56 98 34 60 M100 104 Q76 78 84 48 M88 132 Q52 122 28 96" stroke="${acc}" stroke-width="2" fill="none" opacity=".9"/>
      ${laceArc(30, 58, 62, 88, 94, 116, 7, '#ffe9b0', 1.5)}`;
    default: return '';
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
  const halus = hero || kasar < .35;
  const face = halus
    ? 'Q142 60 148 76 L170 96 L150 103 L156 111 L148 117 Q154 128 143 134 Q129 140 122 130'
    : `Q144 60 152 78 L${172 + kasar * 8} 100 L152 105 L160 115 L150 121 Q158 134 145 140 Q129 144 122 132`;
  const eye = halus
    ? `<path d="M123 87 Q136 79 148 87 Q136 94 123 87Z" fill="#fff6dd" stroke="${OUT}" stroke-width="1.2"/><circle cx="140" cy="86.5" r="2.9" fill="#140b04"/>
       <path d="M121 80 Q136 72 150 80" stroke="#2b1a08" stroke-width="3.2" fill="none" stroke-linecap="round"/>
       <path d="M146 84 L153 80 M144 89 L151 88" stroke="#2b1a08" stroke-width="2" stroke-linecap="round"/>`
    : `<circle cx="137" cy="87" r="${6.4 + kasar * 2.4}" fill="#fff6dd" stroke="${OUT}" stroke-width="1.2"/><circle cx="141" cy="87" r="3.1" fill="#140b04"/>
       <path d="M121 76 Q138 67 154 78" stroke="#2b1a08" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  const fang = kasar > .35 ? `<path d="M150 119 L155 137 L162 117Z" fill="#fff6dd" stroke="${OUT}" stroke-width="1"/><path d="M139 124 L142 136 L148 122Z" fill="#fff6dd"/>` : '';
  const fingers = (x, y, long) => [0, 1, 2, 3].map((i) =>
    `<path d="M${x} ${y} Q${x + 9 + i * 3} ${y + long * .55} ${x + 7 + i * 5.5} ${y + long}" fill="none" stroke="url(#${id})" stroke-width="4.8" stroke-linecap="round"/>`).join('');
  return `<svg viewBox="-34 0 304 332" class="puppet ${ghost ? 'ghost' : ''} ${hero ? 'halus' : 'kasar'}" style="transform:scaleX(${flip ? -1 : 1})" aria-hidden="true">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.skin}"/><stop offset=".55" stop-color="${p.skin}"/><stop offset="1" stop-color="${p.skin2}"/>
    </linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.cloth2 || p.cloth}"/><stop offset="1" stop-color="${p.cloth}"/>
    </linearGradient>
    <clipPath id="${id}k"><path d="M90 198 L152 198 L172 288 L70 288Z"/></clipPath>
  </defs>
  <g transform="translate(120 0) scale(${bulk} 1) translate(-120 0)">
    <!-- twin sampur ribbons streaming behind, striped -->
    <path d="M106 146 Q52 166 26 238 Q58 208 78 186 Q62 232 68 268 Q88 218 108 192Z" fill="${acc}" opacity=".62" stroke="${OUT}" stroke-width="1.4"/>
    <path d="M100 158 Q58 182 40 230 M96 176 Q70 204 62 244" fill="none" stroke="#fff2c8" stroke-width="2.2" opacity=".8"/>
    <path d="M110 152 Q76 196 74 252 Q92 214 112 196Z" fill="${p.cloth2 || p.cloth}" opacity=".85" stroke="${acc}" stroke-width="1.6"/>
    ${p.wing ? weapon('wing', acc, p.cloth) : ''}
    <!-- garuda-mungkur neck wing -->
    <path d="M102 116 Q72 108 58 84 Q86 88 102 102 Q84 92 82 72 Q102 88 108 108Z" fill="${p.cloth}" stroke="${acc}" stroke-width="2" stroke-linejoin="round"/>
    ${laceArc(66, 88, 86, 98, 102, 110, 5, '#ffe9b0', 1.4)}
    <!-- back arm: upper + forearm segments, joint discs, long fingers -->
    <g class="arm arm-back">
      <path d="M106 144 Q78 168 70 204 L88 210 Q96 180 118 160Z" fill="url(#${id})" stroke="${OUT}" stroke-width="2"/>
      <circle cx="79" cy="207" r="7.5" fill="url(#${id})" stroke="${acc}" stroke-width="2"/>
      <path d="M74 212 Q70 232 78 246 L92 240 Q88 226 90 214Z" fill="url(#${id})" stroke="${OUT}" stroke-width="2"/>
      ${fingers(82, 244, claw ? 36 : 27)}
      <circle cx="94" cy="178" r="6.4" fill="none" stroke="${acc}" stroke-width="2.8"/>
      <path d="M76 228 L92 224" stroke="${acc}" stroke-width="3.4"/>
    </g>
    <!-- legs in stride under the kain, ankle rings -->
    <path d="M100 264 Q90 292 72 304 L94 311 Q110 294 116 272Z" fill="url(#${id})" stroke="${OUT}" stroke-width="2"/>
    <path d="M136 264 Q152 288 174 297 L167 312 Q140 303 127 278Z" fill="url(#${id})" stroke="${OUT}" stroke-width="2"/>
    <path d="M72 304 L52 313 L95 315 L94 306Z M167 312 L192 310 L174 297Z" fill="url(#${id})" stroke="${OUT}" stroke-width="2"/>
    <path d="M84 296 L98 300 M146 292 L160 300" stroke="${acc}" stroke-width="3.2"/>
    <!-- kain: long flared batik skirt, parang + kawung, scalloped gold hem -->
    <path d="M90 198 L152 198 L172 288 L150 272 L136 292 L121 272 L105 292 L92 272 L70 288Z"
      fill="url(#${id}c)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <g clip-path="url(#${id}k)">${p.checkered ? checkered(68, 200, 9, 8, 13, '#14141a', '#e8e0cc') : parang(66, 200, 110, 92, acc) + kawung(86, 220, 4, 3, 25, 25, acc)}</g>
    <path d="M90 198 L152 198 L155 214 L87 214Z" fill="${acc}" stroke="${OUT}" stroke-width="1.6"/>
    <path d="M84 266 Q121 256 158 266" stroke="${acc}" stroke-width="2.6" fill="none"/>
    ${laceArc(78, 282, 121, 268, 164, 282, 12, '#ffe9b0', 1.7)}
    ${pierce(seed, 82, 160, 218, 260, 16, '#ffe9b0', 1.35)}
    <!-- keris tucked at the back waist -->
    <path d="M96 196 L78 162 L88 158 L104 190Z" fill="#3a2410" stroke="${acc}" stroke-width="1.8"/>
    <path d="M80 164 Q70 150 78 140 Q88 150 88 160Z" fill="${acc}" stroke="${OUT}" stroke-width="1.4"/>
    <!-- torso: chest plate, wasp waist or round belly -->
    <path d="M104 126 Q129 118 142 137 Q148 160 ${142 + belly * 16} 180 Q140 198 125 202 L101 202 Q91 177 93 151 Q95 133 104 126Z"
      fill="url(#${id})" stroke="${OUT}" stroke-width="2.4"/>
    ${belly > .4 ? `<ellipse cx="129" cy="178" rx="${25 + belly * 12}" ry="26" fill="url(#${id})" stroke="${OUT}" stroke-width="2.2"/>` : ''}
    <path d="M97 134 L144 176 L135 194 L93 151Z" fill="url(#${id}c)" stroke="${acc}" stroke-width="1.9" opacity=".96"/>
    ${laceArc(100, 140, 122, 162, 140, 180, 7, '#ffe9b0', 1.5)}
    <path d="M103 138 Q122 153 141 138 M105 151 Q122 164 139 151 M108 163 Q122 173 136 163" fill="none" stroke="${acc}" stroke-width="3.1"/>
    <circle cx="122" cy="170" r="6.4" fill="${acc}" stroke="${OUT}" stroke-width="1.2"/><circle cx="122" cy="170" r="2.8" fill="#8a2118"/>
    <path d="M100 198 L144 198 L144 206 L100 206Z" fill="${acc}"/>
    <rect x="114" y="196" width="16" height="12" rx="3" fill="#8a2118" stroke="${acc}" stroke-width="1.8"/>
    ${pierce(seed + 1, 100, 142, 130, 194, 18, '#ffe9b0', 1.35)}
    <!-- head: crown fan behind, painted profile face -->
    ${crown(p.crown, acc, p.cloth, p.skin2)}
    <path d="M103 60 Q126 48 139 60 ${face} L121 148 Q104 144 100 125 Q93 91 103 60Z"
      fill="url(#${id})" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M103 62 Q95 94 101 126 Q96 92 108 64Z" fill="${p.skin2}" opacity=".85"/>
    <path d="M104 64 Q122 54 138 62 Q120 58 106 70Z" fill="#1c1006"/>
    ${laceArc(106, 66, 122, 58, 136, 64, 6, '#ffe9b0', 1.4)}
    ${eye}${fang}
    <path d="M147 112 Q152 115 148 119" stroke="#8a2118" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <!-- sumping ear leaf + spool earring -->
    <path d="M108 84 Q92 78 88 62 Q104 66 110 78Z" fill="${acc}" stroke="${OUT}" stroke-width="1.4"/>
    <circle cx="107" cy="103" r="8.6" fill="none" stroke="${acc}" stroke-width="3.2"/><circle cx="107" cy="103" r="3.2" fill="${acc}"/>
    <path d="M107 112 L107 124" stroke="${acc}" stroke-width="2.4"/><circle cx="107" cy="128" r="3.4" fill="${acc}"/>
    <path d="M116 134 Q129 143 143 136" stroke="${acc}" stroke-width="3.6" fill="none"/>
    <!-- front arm bent, holding the weapon -->
    ${p.weapon !== 'wing' ? weapon(p.weapon, acc, p.cloth) : ''}
    <g class="arm arm-front">
      <path d="M135 142 Q170 150 190 176 L175 189 Q154 170 129 161Z" fill="url(#${id})" stroke="${OUT}" stroke-width="2"/>
      <circle cx="183" cy="183" r="8.4" fill="url(#${id})" stroke="${acc}" stroke-width="2"/>
      ${fingers(185, 188, claw ? 40 : 25)}
      <circle cx="151" cy="154" r="7" fill="none" stroke="${acc}" stroke-width="3"/>
      <path d="M166 164 L178 176" stroke="${acc}" stroke-width="3.6"/>
    </g>
    <!-- control stick with horn handle -->
    <path d="M121 286 L121 326" stroke="#8a5a24" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M121 286 L121 326" stroke="#c98a3e" stroke-width="2" stroke-linecap="round"/>
    <circle cx="121" cy="298" r="4.4" fill="${acc}" stroke="${OUT}" stroke-width="1"/>
  </g></svg>`;
}
// Gunungan / kayon v4: flame-scallop border, tiered foliage arcs, tree of
// life with deer + bird, sun disc, gate with stairs at the roots.
export function gununganSVG(cls = '') {
  let tiers = '';
  for (let i = 0; i < 6; i++) {
    const y = 96 + i * 34, w = 34 + i * 16;
    // foliage scallop arcs left/right (not circles)
    for (const sgn of [-1, 1]) {
      const cx = 150 + sgn * w;
      tiers += `<path d="M150 ${y + 14} Q${150 + sgn * w * .55} ${y - 16} ${cx} ${y - 4}
        q${sgn * 16} -12 ${sgn * 20} 4 q${sgn * 14} 2 ${sgn * 8} 14 q-${sgn * 26} 12 -${sgn * 30} 2Z"
        fill="${i % 2 ? '#2e6b3a' : '#1f5529'}" stroke="#c98a2e" stroke-width="2"/>
      <path d="M${cx - sgn * 6} ${y + 2} q${sgn * 12} -8 ${sgn * 22} -2" stroke="#7ab648" stroke-width="1.8" fill="none" opacity=".85"/>
      <circle cx="${cx + sgn * 8}" cy="${y - 2}" r="2.8" fill="#ffd97a"/><circle cx="${cx - sgn * 4}" cy="${y + 8}" r="2.2" fill="#ffd97a"/>`;
    }
    tiers += `<path d="M150 ${y + 16} Q${150 - w * .6} ${y - 8} ${150 - w} ${y} M150 ${y + 16} Q${150 + w * .6} ${y - 8} ${150 + w} ${y}"
      stroke="#7a4a1e" stroke-width="4.2" fill="none"/>`;
  }
  const flameEdge = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9, y = 332 - t * 306, x = 20 + Math.sin(t * Math.PI * .74) * 100;
    return `<path d="M${x} ${y} q-18 -4 -24 -26 q16 2 28 16 q-6 6 -4 10Z" fill="#c98a2e" stroke="#ffd97a" stroke-width="1.4"/>
            <path d="M${300 - x} ${y} q18 -4 24 -26 q-16 2 -28 16 q6 6 4 10Z" fill="#c98a2e" stroke="#ffd97a" stroke-width="1.4"/>`;
  }).join('');
  const deer = `<g fill="#0c1a10" stroke="#e8a33d" stroke-width="1.6">
    <path d="M84 292 q16 -12 34 -6 l10 -16 q3 8 0 14 l8 4 -6 5 -10 -2 q-4 12 -14 16 l2 14 -6 0 -6 -12 q-12 2 -18 -4 l-4 14 -6 0 2 -18 q-6 -6 14 -9Z"/>
    <path d="M124 272 q-2 -12 -10 -16 M126 272 q4 -12 12 -15" fill="none"/></g>`;
  const bird = `<g fill="#0c1a10" stroke="#e8a33d" stroke-width="1.6">
    <path d="M196 150 q16 -14 30 -8 q-8 4 -10 10 q14 0 20 8 q-16 8 -30 2 q-12 8 -24 4 q10 -6 14 -16Z"/>
    <circle cx="228" cy="144" r="2.4" fill="#ffd97a" stroke="none"/></g>`;
  return `<svg viewBox="0 0 300 340" class="gunungan ${cls}" aria-hidden="true">
    ${flameEdge}
    <path d="M150 4 Q206 88 240 190 Q264 266 280 332 L20 332 Q36 266 60 190 Q94 88 150 4Z"
      fill="#3a2110" stroke="#f2c14e" stroke-width="3.6"/>
    <path d="M150 28 Q194 104 222 194 Q242 260 254 316 L46 316 Q58 260 78 194 Q106 104 150 28Z"
      fill="#4a2c10" stroke="#ffd97a" stroke-width="1.8" opacity=".96"/>
    <circle cx="150" cy="66" r="17" fill="#ffd97a" opacity=".92"/>
    <circle cx="150" cy="66" r="24" fill="none" stroke="#f2c14e" stroke-width="2" stroke-dasharray="4 5"/>
    <path d="M150 332 Q143 244 150 156 Q154 112 150 84" stroke="#7a4a1e" stroke-width="9" fill="none"/>
    <path d="M150 332 Q146 260 150 180" stroke="#a86a2a" stroke-width="3" fill="none"/>
    ${tiers}${deer}${bird}
    ${pierce(99, 62, 238, 76, 308, 90, '#ffd97a', 1.7)}
    <path d="M108 332 Q116 284 150 270 Q184 284 192 332Z" fill="#0c2b24" stroke="#f2c14e" stroke-width="2.6"/>
    <path d="M126 332 Q132 300 150 292 Q168 300 174 332Z" fill="#ffd97a" opacity=".88"/>
    <path d="M118 332 L182 332 M126 320 L174 320 M134 308 L166 308" stroke="#7a4a1e" stroke-width="3"/>
    <path d="M150 4 Q165 30 150 52 Q135 30 150 4Z" fill="#ffd97a" class="flame"/>
  </svg>`;
}
export function lampSVG(lit = 'bright') {
  const glow = lit === 'bright' ? '#ffd97a' : '#e8a34f';
  return `<svg viewBox="0 0 80 80" class="lamp-svg" aria-hidden="true">
    <circle cx="40" cy="34" r="32" fill="${glow}" opacity="${lit === 'bright' ? 0.42 : 0.22}" class="lamp-glow"/>
    <circle cx="40" cy="34" r="20" fill="${glow}" opacity=".3" class="lamp-glow"/>
    <path d="M40 6 Q53 27 40 43 Q27 27 40 6Z" fill="${glow}" class="flame"/>
    <path d="M40 21 Q47 31 40 40 Q33 31 40 21Z" fill="#fff6d8" class="flame"/>
    <path d="M8 52 Q40 69 72 52 L64 64 Q40 75 16 64Z" fill="#7a4a1e" stroke="#e8a33d" stroke-width="1.8"/>
    <path d="M14 55 Q40 66 66 55" stroke="#ffd97a" stroke-width="1.6" fill="none" opacity=".8"/>
    <path d="M32 66 L48 66 L46 77 L34 77Z" fill="#4a2c10" stroke="#e8a33d" stroke-width="1.2"/></svg>`;
}
export function batikStrip(act = 0) {
  const colors = ['#e8a33d', '#35d0a5', '#ff6b5e'];
  const c = colors[act % 3];
  let d = '';
  for (let i = 0; i < 24; i++) d += `<path d="M${i * 54 + 27} 3 L${i * 54 + 49} 16 L${i * 54 + 27} 29 L${i * 54 + 5} 16Z" fill="none" stroke="${c}" stroke-width="2"/><path d="M${i * 54 + 27} 9 L${i * 54 + 37} 16 L${i * 54 + 27} 23 L${i * 54 + 17} 16Z" fill="none" stroke="${c}" stroke-width="1.2" opacity=".7"/><circle cx="${i * 54 + 27}" cy="16" r="3.4" fill="${c}"/>`;
  return `<svg class="batik" viewBox="0 0 1296 32" preserveAspectRatio="none" aria-hidden="true">${d}</svg>`;
}
export const ALIRAN_ICON = { api: 'Api', bayangan: 'Bayangan', bumi: 'Bumi', angin: 'Angin' };
export const ALIRAN_COLOR = { api: '#ff7a45', bayangan: '#9a86ff', bumi: '#b8c95e', angin: '#3fd2c0' };
export function intentIcon(type) {
  return { attack: '⚔', defend: '⛨', buff: '▲', debuff: '▼', aoe: '✹', heal: '✚' }[type] || '◆';
}
// Card art v4: a little kelir scene — glowing screen, mini gunungan silhouette,
// banana-trunk floor, aliran emblem carved in front, pierced light dots.
export function cardArtSVG(c) {
  const col = ALIRAN_COLOR[c.aliran] || '#f2c14e';
  const seed = [...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const scene = {
    api: `<path d="M8 82 Q18 52 30 66 Q34 40 48 58 Q54 26 68 52 Q82 34 92 82Z" fill="#8a2118" opacity=".8"/><path d="M20 82 Q30 58 42 70 Q50 46 60 68 Q72 54 82 82Z" fill="#ff7a45" opacity=".85"/><path d="M36 82 Q46 64 54 74 Q62 62 68 82Z" fill="#ffd97a"/>`,
    bayangan: `<circle cx="74" cy="22" r="13" fill="#e8ddff"/><circle cx="68" cy="18" r="11" fill="#241533"/><path d="M6 82 Q26 58 44 72 Q62 54 94 82Z" fill="#35235e"/><path d="M14 70 Q34 52 52 64 Q70 50 88 66" stroke="#9a86ff" stroke-width="3" fill="none"/>`,
    bumi: `<path d="M2 82 L30 34 L46 58 L60 28 L98 82Z" fill="#3a4a1e"/><path d="M30 34 L38 48 L30 54 L23 46Z M60 28 L69 44 L60 50 L52 42Z" fill="#e8f0c8"/><path d="M8 82 Q30 70 50 78 Q72 68 94 82Z" fill="#7ab648"/>`,
    angin: `<path d="M6 34 Q34 16 58 30 Q78 42 94 26 M4 56 Q32 40 56 52 Q78 62 96 48 M12 74 Q38 62 62 70" stroke="#3fd2c0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M70 18 q14 -8 20 4 q-12 8 -20 -4Z" fill="#bff5ec"/>`,
  }[c.aliran] || '';
  const emblem = {
    attack: `<path d="M50 4 Q63 30 57 54 L65 82 L50 72 L35 82 L43 54 Q37 30 50 4Z" fill="${col}" stroke="#fff2c8" stroke-width="1.6"/><path d="M29 64 L71 64 L65 76 L35 76Z" fill="#f2c14e"/>`,
    skill: `<path d="M50 5 L83 19 L77 54 Q69 76 50 85 Q31 76 23 54 L17 19Z" fill="#140b04" fill-opacity=".45" stroke="${col}" stroke-width="5.5"/><path d="M50 21 L67 30 L64 52 Q60 66 50 70 Q40 66 36 52 L33 30Z" fill="${col}" opacity=".9"/>`,
    power: `<circle cx="50" cy="42" r="30" fill="none" stroke="${col}" stroke-width="5"/><circle cx="50" cy="42" r="18" fill="none" stroke="#f2c14e" stroke-width="3"/><path d="M50 4 L55 18 L50 13 L45 18Z M50 80 L55 66 L50 71 L45 66Z M12 42 L26 47 L21 42 L26 37Z M88 42 L74 47 L79 42 L74 37Z" fill="${col}"/><circle cx="50" cy="42" r="6" fill="#fff2c8"/>`,
  }[c.type] || `<circle cx="50" cy="42" r="30" fill="none" stroke="${col}" stroke-width="5"/>`;
  return `<svg viewBox="0 0 100 86" class="card-art" aria-hidden="true">
    <defs><radialGradient id="ca${seed}" cx=".5" cy=".34" r=".8">
      <stop offset="0" stop-color="${col}" stop-opacity=".62"/><stop offset="1" stop-color="${col}" stop-opacity=".1"/>
    </radialGradient></defs>
    <rect x="1" y="1" width="98" height="84" rx="9" fill="url(#ca${seed})"/>
    <path d="M50 6 Q67 30 75 58 Q79 71 81 82 L19 82 Q21 71 25 58 Q33 30 50 6Z" fill="#140b04" opacity=".38"/>
    ${scene}${emblem}${pierce(seed, 8, 92, 5, 78, 22, '#fff2c8', 1.3)}</svg>`;
}
