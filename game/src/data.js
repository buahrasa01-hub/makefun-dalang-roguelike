export const STATUSES = [
  { id: 'burn', name: 'Terbakar', desc: 'Takes burn damage each turn, halves then ends.' },
  { id: 'poison', name: 'Racun', desc: 'Takes poison damage each turn, decays slow.' },
  { id: 'weak', name: 'Lemah', desc: 'Deals 25% less damage.' },
  { id: 'frail', name: 'Rapuh', desc: 'Gains 25% less block.' },
  { id: 'vuln', name: 'Rentan', desc: 'Takes 30% more damage.' },
  { id: 'str', name: 'Kuat', desc: '+X attack damage from skills.' },
  { id: 'dex', name: 'Cekatan', desc: '+X block from skills.' },
  { id: 'focus', name: 'Fokus', desc: 'Echo strength +10% each stack.' },
  { id: 'rage', name: 'Marah', desc: 'Each hit gains +1 energy.' },
  { id: 'thorns', name: 'Duri', desc: 'Reflect X damage when attacked.' },
  { id: 'regen', name: 'Tumbuh', desc: 'Heals X HP each turn.' },
  { id: 'taunt', name: 'Tantang', desc: 'Focus attacks on this enemy.' },
  { id: 'dodge', name: 'Lenggang', desc: '50% chance to avoid attacks.' },
  { id: 'echoEx', name: 'Gema', desc: 'Boosts next echo effect.' },
  { id: 'lampAd', name: 'Terang', desc: '+X lamp energy next turn.' },
  { id: 'lampDim', name: 'Redup', desc: '-X lamp energy next turn.' },
];
export const STATUS_IDS = STATUSES.map((s) => s.id);

export const ALIRAN = {
  api: { id: 'api', name: 'Api', color: '#c0392b', rider: 'burn rider', desc: 'Attacks sear foes with Terbakar.' },
  bayangan: { id: 'bayangan', name: 'Bayangan', color: '#1f6fc4', rider: 'echo rider', desc: 'Echoes +25% stronger.' },
  bumi: { id: 'bumi', name: 'Bumi', color: '#7a6a2e', rider: 'block rider', desc: 'Every card grants Tempa block.' },
  angin: { id: 'angin', name: 'Angin', color: '#2e8f7a', rider: 'draw rider', desc: 'Cards drift extra draw.' },
};
export const ALIRAN_IDS = Object.keys(ALIRAN);

export const ops = {
  dmg: (n) => ({ t: 'dmg', n }),
  blk: (n) => ({ t: 'blk', n }),
  drw: (n) => ({ t: 'drw', n }),
  enr: (n) => ({ t: 'enr', n }),
  heal: (n) => ({ t: 'heal', n }),
  st: (s, n) => ({ t: 'st', s, n }),
  aoe: (n) => ({ t: 'aoe', n }),
  multi: (h, n) => ({ t: 'multi', h, n }),
  exh: () => ({ t: 'exh' }),
  retain: () => ({ t: 'retain' }),
  echo: (n) => ({ t: 'echo', n }),
  lamp: (n) => ({ t: 'lamp', n }),
  gold: (n) => ({ t: 'gold', n }),
  upg: () => ({ t: 'upg' }),
  potion: (n) => ({ t: 'potion', n }),
};

export const WAYANG_LEX = {
  hero: ['Arjuna', 'Bima', 'Yudhistira', 'Nakula', 'Sadewa', 'Srikandi', 'Gatotkaca', 'Hanoman', 'Kresna', 'Karna', 'Semar', 'Gareng', 'Petruk', 'Bagong', 'Damarwulan', 'Panji', 'Rama', 'Laksmana', 'Bambang', 'Batarakala', 'Antareja', 'Burisrawa', 'Wisanggeni', 'Setyaki'],
  foe: ['Buta Cakil', 'Raksasa Banda', 'Kala Marcu', 'Naga Brata', 'Garuda', 'Singa Barong', 'Macan Putih', 'Banteng Siluman', 'Kuda Sembrani', 'Gajah Minak', 'Buta Bajra', 'Raksasa Lumpuh'],
  item: ['Keris Pusaka', 'Topeng Keong', 'Sarung Sutra', 'Gapit Emas', 'Cempala Sakti', 'Blencong Api', 'Kotak Wayang', 'Gedog Parwa', 'Pecut Samudra', 'Tombak Trisula', 'Panah Pasopati', 'Gada Rukmuka', 'Kampak Kuku', 'Tameng Sangkala'],
  verb: ['Menyabet', 'Menebas', 'Menikam', 'Menghunus', 'Mengayun', 'Melontar', 'Memukul', 'Menusuk', 'Menggetar', 'Melayang', 'Menjerat', 'Menguncang', 'Menjalin', 'Meniup', 'Menghembus', 'Mentransformasi'],
};

function pickIdx(rng, n) { return rng.int(n); }

export const RARITY = ['common', 'rare', 'epic', 'legend'];
export const RARITY_WEIGHT = { common: 52, rare: 30, epic: 14, legend: 4 };
// 96 effect patterns (36 attack, 36 skill, 24 power), 4 aliran each = 384 cards
function genCardPatterns(rng) {
  const patterns = [];
  const usedNames = new Set();
  const attackBase = [
    { name: 'Menyabet', cost: 1, ops: [ops.dmg(6)] },
    { name: 'Menebas', cost: 1, ops: [ops.multi(2, 4)] },
    { name: 'Menikam', cost: 0, ops: [ops.dmg(4)] },
    { name: 'Menghunus', cost: 1, ops: [ops.dmg(8)] },
    { name: 'Mengayun', cost: 2, ops: [ops.dmg(10), ops.st('weak', 1)] },
    { name: 'Melontar', cost: 1, ops: [ops.dmg(5), ops.st('burn', 2)] },
    { name: 'Memukul', cost: 1, ops: [ops.dmg(6), ops.st('vuln', 1)] },
    { name: 'Menusuk', cost: 1, ops: [ops.dmg(7)] },
    { name: 'Menggetar', cost: 2, ops: [ops.aoe(5)] },
    { name: 'Melayang', cost: 1, ops: [ops.multi(3, 3)] },
    { name: 'Menjerat', cost: 1, ops: [ops.dmg(4), ops.st('weak', 2)] },
    { name: 'Menguncang', cost: 2, ops: [ops.aoe(7), ops.st('vuln', 1)] },
    { name: 'Menjalin', cost: 1, ops: [ops.dmg(3), ops.drw(1)] },
    { name: 'Meniup', cost: 1, ops: [ops.dmg(4), ops.st('poison', 2)] },
    { name: 'Menghembus', cost: 1, ops: [ops.dmg(9), ops.exh()] },
    { name: 'Mentransformasi', cost: 2, ops: [ops.dmg(5), ops.upg()] },
    { name: 'Menyeringap', cost: 1, ops: [ops.dmg(6), ops.st('str', 1)] },
    { name: 'Menggigit', cost: 1, ops: [ops.dmg(4), ops.enr(1)] },
    { name: 'Mengantam', cost: 2, ops: [ops.dmg(12)] },
    { name: 'Menindih', cost: 1, ops: [ops.dmg(5), ops.st('frail', 1)] },
    { name: 'Menyapu', cost: 1, ops: [ops.dmg(4), ops.heal(2)] },
    { name: 'Menghantui', cost: 2, ops: [ops.multi(4, 4)] },
    { name: 'Menembus', cost: 1, ops: [ops.dmg(5), ops.retain()] },
    { name: 'Menenggelam', cost: 2, ops: [ops.dmg(8), ops.st('poison', 3)] },
    { name: 'Menyala', cost: 1, ops: [ops.aoe(4), ops.st('burn', 2)] },
    { name: 'Menyilang', cost: 1, ops: [ops.multi(2, 5)] },
    { name: 'Menjerit', cost: 1, ops: [ops.dmg(3), ops.st('weak', 1), ops.st('vuln', 1)] },
    { name: 'Menyambar', cost: 1, ops: [ops.dmg(7), ops.lamp(1)] },
    { name: 'Menghujam', cost: 2, ops: [ops.dmg(6), ops.upg()] },
    { name: 'Menjelajah', cost: 1, ops: [ops.dmg(4), ops.drw(1)] },
    { name: 'Menyulut', cost: 1, ops: [ops.dmg(3), ops.st('burn', 3)] },
    { name: 'Menyambut', cost: 1, ops: [ops.dmg(6), ops.st('thorns', 2)] },
    { name: 'Menyapit', cost: 1, ops: [ops.multi(3, 3)] },
    { name: 'Menyilaukan', cost: 2, ops: [ops.aoe(6), ops.st('burn', 1)] },
    { name: 'Menjepit', cost: 1, ops: [ops.dmg(5), ops.st('frail', 2)] },
    { name: 'Menyampaikan', cost: 1, ops: [ops.dmg(4), ops.potion(1)] },
  ];
  return { patterns, usedNames, attackBase };
}

export const SKILL_BASE = [
  { name: 'Tameng Bumi', cost: 1, ops: [ops.blk(6)] },
  { name: 'Lindung Kelir', cost: 1, ops: [ops.blk(8), ops.st('dex', 1)] },
  { name: 'Napak Air', cost: 1, ops: [ops.blk(5), ops.drw(1)] },
  { name: 'Sorot Lampu', cost: 1, ops: [ops.blk(4), ops.lamp(1)] },
  { name: 'Tarik Bayang', cost: 1, ops: [ops.blk(3), ops.echo(1)] },
  { name: 'Payung Terbang', cost: 1, ops: [ops.blk(6), ops.st('regen', 2)] },
  { name: 'Jejak Anak', cost: 0, ops: [ops.blk(3)] },
  { name: 'Cahaya Terang', cost: 1, ops: [ops.blk(4), ops.st('lampAd', 1)] },
  { name: 'Cahaya Redup', cost: 0, ops: [ops.blk(2), ops.enr(1)] },
  { name: 'Gerak Abadi', cost: 1, ops: [ops.blk(5), ops.heal(3)] },
  { name: 'Panah Ganda', cost: 1, ops: [ops.blk(4), ops.drw(1)] },
  { name: 'Lempar Pusaka', cost: 1, ops: [ops.blk(6), ops.st('thorns', 1)] },
  { name: 'Nyalakan Api', cost: 1, ops: [ops.blk(3), ops.st('burn', 2)] },
  { name: 'Hidupkan Kembali', cost: 2, ops: [ops.heal(8), ops.blk(4)] },
  { name: 'Sabit Kilau', cost: 1, ops: [ops.blk(5), ops.gold(10)] },
  { name: 'Meraba Jalan', cost: 0, ops: [ops.drw(2)] },
  { name: 'Sesaji Kurma', cost: 1, ops: [ops.heal(5), ops.blk(2)] },
  { name: 'Gambuh Parwa', cost: 1, ops: [ops.blk(7), ops.st('frail', 1)] },
  { name: 'Retak Kelir', cost: 1, ops: [ops.blk(4), ops.upg()] },
  { name: 'Menari Sunyi', cost: 1, ops: [ops.drw(1), ops.st('dex', 1)] },
  { name: 'Langit Ganda', cost: 1, ops: [ops.drw(2), ops.enr(1)] },
  { name: 'Tepas Upacara', cost: 2, ops: [ops.blk(12)] },
  { name: 'Bakar Sesajen', cost: 1, ops: [ops.blk(4), ops.potion(1)] },
  { name: 'Semangat Pahlawan', cost: 1, ops: [ops.blk(5), ops.st('str', 1)] },
  { name: 'Perisai Pusaka', cost: 1, ops: [ops.blk(8)] },
  { name: 'Kilau Cahaya', cost: 1, ops: [ops.blk(6), ops.st('lampAd', 1)] },
  { name: 'Giliran Nyawa', cost: 2, ops: [ops.heal(6), ops.drw(1)] },
  { name: 'Sumpah Bayang', cost: 1, ops: [ops.blk(3), ops.echo(2)] },
  { name: 'Badai Meluruh', cost: 1, ops: [ops.blk(4), ops.st('weak', 1)] },
  { name: 'Lagu Gending', cost: 1, ops: [ops.blk(5), ops.drw(1)] },
  { name: 'Ruh Pusaka', cost: 1, ops: [ops.blk(6), ops.upg()] },
  { name: 'Cakup Kudus', cost: 1, ops: [ops.blk(7), ops.exh()] },
  { name: 'Sebut Nama', cost: 1, ops: [ops.blk(3), ops.st('taunt', 1)] },
  { name: 'Selendang Bayang', cost: 1, ops: [ops.blk(5), ops.retain()] },
  { name: 'Putri Pusaka', cost: 1, ops: [ops.blk(6), ops.heal(4)] },
  { name: 'Ajian Semandang', cost: 2, ops: [ops.blk(8), ops.drw(1)] },
];

export const POWER_BASE = [
  { name: 'Takdir Abadi', cost: 2, ops: [ops.st('str', 2)] },
  { name: 'Kekuatan Leluhur', cost: 2, ops: [ops.st('dmg')] , custom: 'str' },
  { name: 'Aura Penjaga', cost: 1, ops: [ops.st('thorns', 3)] },
  { name: 'Semangat Api', cost: 2, ops: [ops.st('focus', 2)] },
  { name: 'Bayangan Kuat', cost: 1, ops: [ops.st('echoEx', 2)] },
  { name: 'Cahaya Abadi', cost: 2, ops: [ops.st('lampAd', 2)] },
  { name: 'Tenaga Dalam', cost: 1, ops: [ops.st('regen', 3)] },
  { name: 'Kecepatan Angin', cost: 2, ops: [ops.st('dmg')], custom: 'drawEvery' },
  { name: 'Benteng Bumi', cost: 2, ops: [ops.st('dex', 3)] },
  { name: 'Rahasia Dalang', cost: 1, ops: [ops.st('focus', 1)] },
  { name: 'Langkah Ringan', cost: 1, ops: [ops.st('dodge', 1)] },
  { name: 'Pusaka Warisan', cost: 3, ops: [ops.st('str', 3)] },
  { name: 'Kelir Tak Tembus', cost: 2, ops: [ops.st('dex', 2)] },
  { name: 'Nafas Naga', cost: 2, ops: [ops.st('rage', 1)] },
  { name: 'Serap Bayangan', cost: 2, ops: [ops.st('echoEx', 3)] },
  { name: 'Kekuatan Bintang', cost: 3, ops: [ops.st('str', 2), ops.st('dex', 2)] },
  { name: 'Jimat Kuat', cost: 1, ops: [ops.st('thorns', 2)] },
  { name: 'Pandangan Tajam', cost: 1, ops: [ops.st('focus', 1)] },
  { name: 'Hati Pemberani', cost: 2, ops: [ops.st('str', 1), ops.st('regen', 2)] },
  { name: 'Getar Kemenangan', cost: 2, ops: [ops.st('dmg')], custom: 'echoEvery' },
  { name: 'Tari Api', cost: 1, ops: [ops.st('thorns', 1), ops.st('focus', 1)] },
  { name: 'Angin Menuntun', cost: 2, ops: [ops.st('drawEvery', 1)] },
  { name: 'Bumi Menopang', cost: 1, ops: [ops.st('regen', 2)] },
  { name: 'Sinar Sejati', cost: 3, ops: [ops.st('str', 2), ops.st('focus', 1)] },
];


export const ATTACK_BASE = [
  { name: 'Menyabet', cost: 1, ops: [ops.dmg(6)] },
  { name: 'Menebas', cost: 1, ops: [ops.multi(2, 4)] },
  { name: 'Menikam', cost: 0, ops: [ops.dmg(4)] },
  { name: 'Menghunus', cost: 1, ops: [ops.dmg(8)] },
  { name: 'Mengayun', cost: 2, ops: [ops.dmg(10), ops.st('weak', 1)] },
  { name: 'Melontar', cost: 1, ops: [ops.dmg(5), ops.st('burn', 2)] },
  { name: 'Memukul', cost: 1, ops: [ops.dmg(6), ops.st('vuln', 1)] },
  { name: 'Menusuk', cost: 1, ops: [ops.dmg(7)] },
  { name: 'Menggetar', cost: 2, ops: [ops.aoe(5)] },
  { name: 'Melayang', cost: 1, ops: [ops.multi(3, 3)] },
  { name: 'Menjerat', cost: 1, ops: [ops.dmg(4), ops.st('weak', 2)] },
  { name: 'Menguncang', cost: 2, ops: [ops.aoe(7), ops.st('vuln', 1)] },
  { name: 'Menjalin', cost: 1, ops: [ops.dmg(3), ops.drw(1)] },
  { name: 'Meniup', cost: 1, ops: [ops.dmg(4), ops.st('poison', 2)] },
  { name: 'Menghembus', cost: 1, ops: [ops.dmg(9), ops.exh()] },
  { name: 'Mentransformasi', cost: 2, ops: [ops.dmg(5), ops.upg()] },
  { name: 'Menyeringap', cost: 1, ops: [ops.dmg(6), ops.st('str', 1)] },
  { name: 'Menggigit', cost: 1, ops: [ops.dmg(4), ops.enr(1)] },
  { name: 'Mengantam', cost: 2, ops: [ops.dmg(12)] },
  { name: 'Menindih', cost: 1, ops: [ops.dmg(5), ops.st('frail', 1)] },
  { name: 'Menyapu', cost: 1, ops: [ops.dmg(4), ops.heal(2)] },
  { name: 'Menghantui', cost: 2, ops: [ops.multi(4, 4)] },
  { name: 'Menembus', cost: 1, ops: [ops.dmg(5), ops.retain()] },
  { name: 'Menenggelam', cost: 2, ops: [ops.dmg(8), ops.st('poison', 3)] },
  { name: 'Menyala', cost: 1, ops: [ops.aoe(4), ops.st('burn', 2)] },
  { name: 'Menyilang', cost: 1, ops: [ops.multi(2, 5)] },
  { name: 'Menjerit', cost: 1, ops: [ops.dmg(3), ops.st('weak', 1), ops.st('vuln', 1)] },
  { name: 'Menyambar', cost: 1, ops: [ops.dmg(7), ops.lamp(1)] },
  { name: 'Menghujam', cost: 2, ops: [ops.dmg(6), ops.upg()] },
  { name: 'Menjelajah', cost: 1, ops: [ops.dmg(4), ops.drw(1)] },
  { name: 'Menyulut', cost: 1, ops: [ops.dmg(3), ops.st('burn', 3)] },
  { name: 'Menyambut', cost: 1, ops: [ops.dmg(6), ops.st('thorns', 2)] },
  { name: 'Menyapit', cost: 1, ops: [ops.multi(3, 3)] },
  { name: 'Menyilaukan', cost: 2, ops: [ops.aoe(6), ops.st('burn', 1)] },
  { name: 'Menjepit', cost: 1, ops: [ops.dmg(5), ops.st('frail', 2)] },
  { name: 'Menyampaikan', cost: 1, ops: [ops.dmg(4), ops.potion(1)] },
];

export const PATTERN_TYPES = ['attack', 'skill', 'power'];
const KINDS = [
  ...ATTACK_BASE.map((p) => ({ ...p, type: 'attack' })),
  ...SKILL_BASE.map((p) => ({ ...p, type: 'skill' })),
  ...POWER_BASE.map((p) => ({ ...p, type: 'power' })),
];

// apply an aliran rider to pattern ops -> distinct mechanics
function applyRider(aliran, opsList) {
  const out = opsList.map((op) => ({ ...op }));
  if (aliran === 'api') {
    const hasDmg = out.some((op) => op.t === 'dmg' || op.t === 'multi' || op.t === 'aoe');
    if (hasDmg) out.push(ops.st('burn', 1));
  } else if (aliran === 'bayangan') {
    out.push(ops.echo(1));
  } else if (aliran === 'bumi') {
    out.push(ops.blk(3));
  } else if (aliran === 'angin') {
    out.push(ops.drw(1));
  }
  return out;
}

function buildCardPool() {
  const cards = [];
  // rarity by deterministic hash of the pattern name (weighted 52/30/14/4),
  // cost-2 patterns shifted one tier rarer — real common/rare/epic/legend mix
  const rarityOf = (kind) => {
    let h = 2166136261;
    for (const ch of kind.name) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    let roll = ((h >>> 0) % 100) - (kind.cost >= 2 ? 10 : 0);
    return roll < 2 ? 'legend' : roll < 12 ? 'epic' : roll < 42 ? 'rare' : 'common';
  };
  const seen = new Set();
  let uid = 0;
  for (const kind of KINDS) {
    const rarity = rarityOf(kind);
    for (const aliranId of ALIRAN_IDS) {
      const riderOps = applyRider(aliranId, kind.ops);
      const name = `${kind.name} ${aliranId.charAt(0).toUpperCase() + aliranId.slice(1)}`;
      if (seen.has(name)) continue;
      seen.add(name);
      cards.push({
        id: `c${uid++}`, name, cost: kind.cost, type: kind.type, rarity, aliran: aliranId,
        desc: buildDesc(riderOps), ops: riderOps, upgraded: false,
      });
    }
    for (const aliranId of ALIRAN_IDS) {
      const riderOps = applyRider(aliranId, kind.ops).map((op) => {
        if (op.t === 'dmg' || op.t === 'multi') return { ...op, n: Math.ceil((op.n || 0) * 1.5) };
        if (op.t === 'blk') return { ...op, n: Math.ceil(op.n * 1.5) };
        return op;
      });
      const name = `${kind.name} ${aliranId.charAt(0).toUpperCase() + aliranId.slice(1)}+`;
      if (seen.has(name)) continue;
      seen.add(name);
      cards.push({
        id: `c${uid++}`, name, cost: kind.cost, type: kind.type, rarity, aliran: aliranId,
        desc: buildDesc(riderOps), ops: riderOps, upgraded: true,
      });
    }
  }
  return cards;
}
function buildDesc(opsList) {
  return opsList.map((op) => {
    if (op.t === 'dmg') return `${op.n} damage`;
    if (op.t === 'blk') return `Gain ${op.n} block`;
    if (op.t === 'drw') return `Draw ${op.n}`;
    if (op.t === 'enr') return op.n > 0 ? `Gain ${op.n} energy` : `Lose ${-op.n} energy`;
    if (op.t === 'heal') return `Heal ${op.n} HP`;
    if (op.t === 'st') return `Apply ${op.n} ${op.s}`;
    if (op.t === 'aoe') return `All foes: ${op.n} damage`;
    if (op.t === 'multi') return `Hit ${op.h} times for ${op.n}`;
    if (op.t === 'exh') return 'Exhaust';
    if (op.t === 'retain') return 'Retain';
    if (op.t === 'echo') return `Echo +${op.n}`;
    if (op.t === 'lamp') return `Lamp ${op.n > 0 ? '+' : ''}${op.n}`;
    if (op.t === 'gold') return `+${op.n} gold`;
    if (op.t === 'upg') return 'Upgrade a card';
    if (op.t === 'potion') return `+${op.n} potion`;
    return '';
  }).join('; ');
}
export const CARD_POOL = buildCardPool();

// Pusaka: 40 triggers x 4 bahan = 160
export const PUSAKA_TRIGGERS = ['turnStart', 'turnEnd', 'onAttack', 'onBlock', 'onHeal', 'onStatus', 'onEcho', 'onLamp', 'onPlay', 'onDiscard', 'onExhaust', 'onKill', 'onHurt', 'onDraw', 'onUpgrade', 'onGold', 'onPotion', 'onFoeDeath', 'onShuffle', 'onFirstTurn', 'onLastTurn', 'onBossPhase', 'onFoeTurn', 'onFoeAttack', 'onGainBlock', 'onLoseBlock', 'onStatusTick', 'onLampChange', 'onCardPlay', 'onAoe', 'onMultiHit', 'onExhaust0', 'onHp25', 'onHp50', 'onHp75', 'onLowHp', 'onHighBlock', 'onLowEnergy', 'onDraw0', 'onUpgradeFirst'];
const BAHAN = [
  { id: 'kayu', name: 'Kayu', desc: 'steady', mult: 1 },
  { id: 'kuningan', name: 'Kuningan', desc: 'resonant', mult: 2 },
  { id: 'perak', name: 'Perak', desc: 'piercing', mult: 3 },
  { id: 'emas', name: 'Emas', desc: 'radiant', mult: 4 },
];
export function buildPusakaPool() {
  const pool = [];
  let uid = 0;
  for (const trig of PUSAKA_TRIGGERS) {
    for (const bah of BAHAN) {
      pool.push({ id: `p${uid++}`, trigger: trig, bahan: bah.id, name: `${bah.name} ${trig}`, desc: `On ${trig}: ${bah.desc} effect x${bah.mult}`, mult: bah.mult });
    }
  }
  return pool;
}
export const PUSAKA_POOL = buildPusakaPool();

const FOE_BASE_NAMES = [
  'Buta Cakil', 'Raksasa Banda', 'Kala Marcu', 'Naga Brata', 'Garuda Rajas',
  'Singa Barong', 'Macan Putih', 'Banteng Siluman', 'Kuda Sembrani', 'Gajah Minak',
  'Buta Bajra', 'Raksasa Lumpuh', 'Prajurit Kelir', 'Pengawal Malam', 'Roh Senja',
  'Bayangan Kelam', 'Hantu Keling', 'Jelang Siang', 'Malam Kelam', 'Anakonda',
  'Kucing Gaib', 'Kupu Malam', 'Semut Raksasa', 'Nyamuk Gila', 'Lalat Api',
  'Ular Tanah', 'Cacing Bara', 'Kalajengking', 'Laba Hitam', 'Tokek Raksasa',
  'Tokek Cahaya', 'Semar Mesem',
];
const INTENTS = ['attack', 'defend', 'buff', 'debuff', 'aoe', 'special'];
const FOE_INTENT_POOLS = [
  ['attack', 'attack', 'defend'], ['attack', 'defend', 'buff'],
  ['attack', 'aoe', 'defend'], ['debuff', 'attack', 'attack'],
  ['defend', 'defend', 'buff'], ['aoe', 'attack', 'defend'],
  ['special', 'attack', 'defend'], ['buff', 'attack', 'attack'],
  ['attack', 'attack', 'aoe'], ['defend', 'debuff', 'attack'],
  ['attack', 'buff', 'attack'], ['debuff', 'attack', 'buff'],
  ['defend', 'attack', 'attack'], ['aoe', 'defend', 'buff'],
  ['special', 'defend', 'buff'], ['attack', 'special', 'defend'],
  ['buff', 'debuff', 'attack'], ['defend', 'attack', 'aoe'],
  ['attack', 'debuff', 'defend'], ['attack', 'attack', 'special'],
  ['defend', 'buff', 'attack'], ['aoe', 'attack', 'aoe'],
  ['debuff', 'buff', 'attack'], ['attack', 'defend', 'special'],
  ['buff', 'attack', 'buff'], ['special', 'attack', 'buff'],
  ['defend', 'defend', 'aoe'], ['attack', 'buff', 'aoe'],
  ['debuff', 'defend', 'attack'], ['aoe', 'buff', 'defend'],
  ['attack', 'defend', 'buff'], ['special', 'aoe', 'defend'],
];
export function buildFoePool() {
  const pool = [];
  let uid = 0;
  for (let ki = 0; ki < FOE_BASE_NAMES.length; ki++) {
    const baseName = FOE_BASE_NAMES[ki];
    const intents = FOE_INTENT_POOLS[ki % FOE_INTENT_POOLS.length];
    const baseHp = 14 + ki;
    for (let act = 0; act <= 2; act++) {
      const hp = Math.floor(baseHp * (1 + act * 0.5));
      const mult = 1 + act * 0.4;
      pool.push({ id: `f${uid++}`, name: `${baseName} (Act ${act + 1})`, baseName, family: ki % 4, maxHp: hp, hp, act, intents: intents.map((i) => ({ type: i, value: Math.ceil(4 * mult) })), block: 0, statusEffects: [], alive: true });
    }
  }
  const ELITE_NAMES = ['Raja Buta', 'Naga Angkara', 'Singa Mahaguru', 'Gajah Purwa', 'Garuda Bhattara', 'Raksasa Kembar', 'Buta Rajas', 'Naga Akhir'];
  for (let ki = 0; ki < ELITE_NAMES.length; ki++) {
    const name = ELITE_NAMES[ki];
    const baseHp = 42 + ki * 6;
    for (let act = 0; act <= 2; act++) {
      const hp = Math.floor(baseHp * (1 + act * 0.6));
      const intents = FOE_INTENT_POOLS[ki % FOE_INTENT_POOLS.length];
      const mult = 1 + act * 0.5;
      pool.push({ id: `e${uid++}`, name: `${name} (Act ${act + 1})`, baseName: name, family: 4 + (ki % 4), maxHp: hp, hp, act, intents: intents.map((i) => ({ type: i, value: Math.ceil(8 * mult) })), block: 0, statusEffects: [], alive: true, elite: true });
    }
  }
  return pool;
}
export const FOE_POOL = buildFoePool();

// 15 bosses: 5 per act, 3 acts; 3 phases (100-66%, 66-33%, 33-0%) with phase-3 echo/lamp attacks
const BOSS_BASE = [
  { name: 'Kala Raju', act: 0, hp: 50, phase2: 'enrage', phase3: 'echo' },
  { name: 'Buta Sepuh', act: 0, hp: 56, phase2: 'block', phase3: 'lamp' },
  { name: 'Naga Buruk', act: 0, hp: 53, phase2: 'summon', phase3: 'echo' },
  { name: 'Raksasa Purwa', act: 0, hp: 63, phase2: 'enrage', phase3: 'lamp' },
  { name: 'Semar Kelam', act: 0, hp: 85, phase2: 'heal', phase3: 'echo' },
  { name: 'Buta Bataral', act: 1, hp: 100, phase2: 'summon', phase3: 'lamp' },
  { name: 'Garuda Mahkota', act: 1, hp: 106, phase2: 'enrage', phase3: 'echo' },
  { name: 'Singa Purnama', act: 1, hp: 103, phase2: 'block', phase3: 'lamp' },
  { name: 'Raksasa Kembar', act: 1, hp: 116, phase2: 'summon', phase3: 'echo' },
  { name: 'Naga Andadara', act: 1, hp: 100, phase2: 'heal', phase3: 'lamp' },
  { name: 'Kala Kencana', act: 2, hp: 173, phase2: 'enrage', phase3: 'echo' },
  { name: 'Buta Manggala', act: 2, hp: 186, phase2: 'block', phase3: 'lamp' },
  { name: 'Naga Abisara', act: 2, hp: 180, phase2: 'summon', phase3: 'echo' },
  { name: 'Singa Rajasiva', act: 2, hp: 193, phase2: 'heal', phase3: 'lamp' },
  { name: 'Dalang Kegelapan', act: 2, hp: 206, phase2: 'enrage', phase3: 'echo' },
];
export function buildBossPool() {
  return BOSS_BASE.map((b, i) => ({ id: `boss${i}`, name: b.name, act: b.act, maxHp: b.hp, hp: b.hp, phase: 1, phase2: b.phase2, phase3: b.phase3, block: 0, statusEffects: [], alive: true, boss: true, intents: [{ type: 'attack', value: 12 + b.act * 4 }, { type: 'defend', value: 10 }] }));
}
export const BOSS_POOL = buildBossPool();

// 90 events: 30 frames x 3 locations
const EVENT_FRAMES = [
  { title: 'Kisah Leluhur', body: 'A carved story is told at the lamp.', cost: { hp: 0, gold: 0 }, reward: { heal: 4 } },
  { title: 'Pelangi Senja', body: 'The sky breaks into gold and dust.', cost: { gold: 12 }, reward: { heal: 2 } },
  { title: 'Sumur Peninggalan', body: 'A dry well holds an old token.', cost: { hp: 4 }, reward: { gold: 25 } },
  { title: 'Api Unggun', body: 'Strangers share warmth and tales.', cost: { hp: 3 }, reward: { block: 6 } },
  { title: 'Pohon Raksasa', body: 'A giant tree blocks the moon.', cost: { gold: 18 }, reward: { upg: 1 } },
  { title: 'Angin Timur', body: 'A cold wind steals your shadow.', cost: { hp: 5 }, reward: { energy: 2 } },
  { title: 'Pasir Gading', body: 'Golden sand sparkles in the lamp.', cost: { gold: 22 }, reward: { gold: 20 } },
  { title: 'Gamelan Hening', body: 'Silence follows a forgotten song.', cost: { hp: 6 }, reward: { block: 8 } },
  { title: 'Gerbang Batu', body: 'An archway of carved giants.', cost: { gold: 28 }, reward: { card: 1 } },
  { title: 'Tukang Tenun', body: 'A weaver braids a new tale.', cost: { hp: 4 }, reward: { jamu: 1 } },
  { title: 'Mimpi Kelam', body: 'Dark visions stir the lamp.', cost: { gold: 15 }, reward: { burn: 1 } },
  { title: 'Sungai Gading', body: 'Warm waters heal tired limbs.', cost: { gold: 20 }, reward: { heal: 8 } },
  { title: 'Pasar Rempah', body: 'Spices cloud the air with heat.', cost: { hp: 5 }, reward: { str: 1 } },
  { title: 'Gua Berbisik', body: 'Whispers name your true shapes.', cost: { gold: 30 }, reward: { draw: 2 } },
  { title: 'Taman Leluhur', body: 'Statues bow as you pass.', cost: { hp: 6 }, reward: { heal: 5 } },
  { title: 'Kisah Leluhur', body: 'A carved story is told at the lamp.', cost: { hp: 0, gold: 0 }, reward: { heal: 4 } },
  { title: 'Pedagang Pusaka', body: 'A merchant offers a trinket.', cost: { gold: 30 }, reward: { pusaka: 1 } },
  { title: 'Dukun Kelir', body: 'An old shaman mends your kelir.', cost: { hp: 5 }, reward: { block: 8 } },
  { title: 'Tukang Kayu', body: 'A woodcarver shapes a new puppet.', cost: { gold: 20 }, reward: { card: 1 } },
  { title: 'Anak Gembala', body: 'A child shows a hidden path.', cost: { hp: 3 }, reward: { gold: 40 } },
  { title: 'Pasar Malam', body: 'A bustling night market.', cost: { gold: 15 }, reward: { jamu: 1 } },
  { title: 'Perahu Terbang', body: 'A strange vessel drifts past.', cost: { hp: 4 }, reward: { draw: 2 } },
  { title: 'Sang Harimau', body: 'A tiger blocks your path.', cost: { hp: 8 }, reward: { str: 1 } },
  { title: 'Kupu Penuntun', body: 'Moths guide your lamp.', cost: { gold: 10 }, reward: { energy: 1 } },
  { title: 'Batu Bertulis', body: 'Ancient runes glow softly.', cost: { hp: 5 }, reward: { upg: 1 } },
  { title: 'Sungai Api', body: 'A river of flame runs through.', cost: { hp: 6 }, reward: { burn: 2 } },
  { title: 'Kota Gading', body: 'A crumbling ivory city.', cost: { gold: 25 }, reward: { heal: 6 } },
  { title: 'Pesta Gamelan', body: 'Musicians celebrate victory.', cost: { gold: 20 }, reward: { block: 10 } },
  { title: 'Gua Kelam', body: 'A dark cave echoes your steps.', cost: { hp: 7 }, reward: { gold: 60 } },
  { title: 'Pasar Hewan', body: 'Talking beasts trade secrets.', cost: { gold: 30 }, reward: { status: 'str' } },
];
export function buildEventPool() {
  const pool = [];
  let uid = 0;
  for (let fi = 0; fi < EVENT_FRAMES.length; fi++) {
    const base = EVENT_FRAMES[fi];
    for (let loc = 0; loc < 3; loc++) {
      pool.push({ id: `ev${uid++}`, title: base.title, body: base.body, location: loc, act: loc, cost: { ...base.cost, gold: Math.ceil(base.cost.gold * (1 + loc * 0.5)) }, reward: { ...base.reward } });
    }
  }
  return pool;
}
export const EVENT_POOL = buildEventPool();

// 48 jamu: 16 effects x 3 strengths
const JAMU_FX = ['heal', 'block', 'energy', 'draw', 'str', 'dex', 'thorns', 'regen', 'burn', 'poison', 'weak', 'vuln', 'focus', 'gold', 'lampAd', 'upg'];
export function buildJamuPool() {
  const pool = [];
  let uid = 0;
  for (const fx of JAMU_FX) {
    for (let tier = 1; tier <= 3; tier++) {
      pool.push({ id: `j${uid++}`, effect: fx, tier, name: `Jamu ${fx[0].toUpperCase() + fx.slice(1)} ${tier}`, desc: `${fx} +${tier}`, slots: 3 });
    }
  }
  return pool;
}
export const JAMU_POOL = buildJamuPool();

// 5 dalangs: distinct starter decks, passive, favored aliran, lamp behavior
export const DALANGS = [
  { id: 'arjuna', name: 'Arjuna', aliran: 'api', hp: 90, passive: 'Attacks apply +1 burn', lampMode: 'bright', deckIds: ['c0', 'c4', 'c8', 'c12', 'c16', 'c20', 'c24', 'c28', 'c32', 'c36'] },
  { id: 'bima', name: 'Bima', aliran: 'bumi', hp: 105, passive: 'Always gains +2 block from cards', lampMode: 'dim', deckIds: ['c1', 'c5', 'c9', 'c13', 'c17', 'c21', 'c25', 'c29', 'c33', 'c37'] },
  { id: 'semar', name: 'Semar', aliran: 'angin', hp: 80, passive: 'First card drawn each turn is free', lampMode: 'bright', deckIds: ['c2', 'c6', 'c10', 'c14', 'c18', 'c22', 'c26', 'c30', 'c34', 'c38'] },
  { id: 'kresna', name: 'Kresna', aliran: 'bayangan', hp: 98, passive: 'Echo strength +10% always', lampMode: 'dim', deckIds: ['c3', 'c7', 'c11', 'c15', 'c19', 'c23', 'c27', 'c31', 'c35', 'c39'] },
  { id: 'gatotkaca', name: 'Gatotkaca', aliran: 'api', hp: 95, passive: 'Gains 1 energy on first turn', lampMode: 'bright', deckIds: ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'] },
];

// Map: 3 acts x 15 floors x 4 nodes/floor = 60 nodes/act = 180 total
export const FLOOR_TYPES = ['battle', 'elite', 'shop', 'rest', 'event', 'boss'];
export function buildMap(rng) {
  const all = [];
  for (let act = 0; act < 3; act++) {
    for (let floor = 0; floor < 15; floor++) {
      for (let pos = 0; pos < 4; pos++) {
        const isBoss = floor === 14;
        const node = {
          id: `m${act}${floor}${pos}`, act, floor, pos, type: 'battle',
          links: [], visited: false,
        };
        if (isBoss) { node.type = 'boss'; node.bossId = `boss${act * 5 + (pos % 5)}`; }
        else if (floor === 0) node.type = 'battle';
        else if (floor === 7) node.type = 'event';
        else if (floor === 13) node.type = 'rest';
        else {
          const r = rng.next();
          if (r < 0.1) node.type = 'elite';
          else if (r < 0.2) node.type = 'shop';
          else if (r < 0.3) node.type = 'rest';
          else if (r < 0.5) node.type = 'event';
        }
        all.push(node);
      }
    }
  }
  // link nodes: floor N connects to floor N+1 (limited path lines)
  for (let act = 0; act < 3; act++) {
    for (let floor = 0; floor < 14; floor++) {
      for (let pos = 0; pos < 4; pos++) {
        const cur = all.find((n) => n.act === act && n.floor === floor && n.pos === pos);
        const nextFloor = floor + 1;
        for (let np = Math.max(0, pos - 1); np <= Math.min(3, pos + 1); np++) {
          const target = all.find((n) => n.act === act && n.floor === nextFloor && n.pos === np);
          if (target) cur.links.push(target.id);
        }
      }
    }
  }
  return all;
}

export const MODES = [
  { id: 'campaign', name: 'Campaign', desc: 'Full 3-act journey' },
  { id: 'daily', name: 'Daily', desc: 'Same seed for all today' },
  { id: 'endless', name: 'Endless', desc: 'Unlimited acts' },
  { id: 'tantangan', name: 'Tantangan', desc: '12 modifiers' },
  { id: 'bossrush', name: 'Boss Rush', desc: 'Bosses only' },
];
export const ASCENSIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const PUSAKA_COUNT = 160;
export const CARD_COUNT = CARD_POOL.length;
export const FOE_COUNT = FOE_POOL.length;
export const BOSS_COUNT = BOSS_POOL.length;
export const EVENT_COUNT = EVENT_POOL.length;
export const JAMU_COUNT = JAMU_POOL.length;
export const STATUS_COUNT = STATUSES.length;
export const DALANG_COUNT = DALANGS.length;

export function assertPools() {
  const checks = [
    ['cards', CARD_POOL.length, 768],
    ['pusaka', PUSAKA_POOL.length, 160],
    ['foes', FOE_POOL.length, 120],
    ['bosses', BOSS_POOL.length, 15],
    ['events', EVENT_POOL.length, 90],
    ['jamu', JAMU_POOL.length, 48],
    ['statuses', STATUSES.length, 16],
    ['dalangs', DALANGS.length, 5],
  ];
  for (const [label, actual, expected] of checks) {
    if (actual !== expected) throw new Error(`Pool assert failed: ${label} = ${actual}, expected ${expected}`);
  }
  console.log(`[DALANG data] cards=768 pusaka=160 foes=120 bosses=15 events=90 jamu=48 statuses=16 dalangs=5 all asserted.`);
  return true;
}
