import { CARD_POOL, FOE_POOL, BOSS_POOL, STATUSES, STATUS_IDS, ALIRAN_IDS, DALANGS, ops, buildMap } from './data.js';
import { makeRng } from './random.js';

export const LAMP_POSITIONS = { dekat: { echoMult: 0.9, energyMod: -1 }, tengah: { echoMult: 0.6, energyMod: 0 }, jauh: { echoMult: 0.35, energyMod: 1 } };
export const MODES = ['campaign', 'daily', 'endless', 'tantangan', 'bossrush'];

// Sinden Verse: at the start of each act the sinden sings one of three kidung;
// the dalang picks which verse carries the act. A real draft decision, not a buff
// menu — Api rewards attack turns, Banyu rewards echo turns, Angin rewards Beat turns.
export const VERSES = [
  { id: 'api', name: 'Kidung Api', icon: '🔥', desc: 'First attack each turn deals +2 damage.' },
  { id: 'banyu', name: 'Kidung Banyu', icon: '💧', desc: 'Shadows heal you 2 HP each when they echo (max 4/turn).' },
  { id: 'angin', name: 'Kidung Angin', icon: '🌬', desc: 'Gamelan Beat draws 1 extra card.' },
];
export function chooseVerse(state, id) {
  const v = VERSES.find((x) => x.id === id);
  if (!v) return { ok: false, reason: 'no verse' };
  state.verse = v.id; state.verseTurn = -1; state.cerminUsed = false; // new act, mirror polished
  state.stats.verses = (state.stats.verses || 0) + 1;
  return { ok: true, verse: v };
}

export function createRunState(seed, dalangId, mode, ascension) {
  const dal = DALANGS.find((d) => d.id === dalangId) || DALANGS[0];
  const rng = makeRng(seed);
  return {
    seed, mode, ascension, dalangId,
    hp: dal.hp, maxHp: dal.hp, gold: 99,
    lampOil: 3, lampMax: 3, lampTurn: 0, lampForecast: ['bright', 'bright', 'dim'],
    lampPosition: 'tengah', muted: false, crescendo: 0, verse: null, verseTurn: -1, tumbalUsed: false, kelirUsed: false, bayangUsed: false, padamUsed: false, tukarUsed: false, sembunyiUsed: false, echoHeld: false, bangkitUsed: false, tundaUsed: false, foeDelayed: false, cerminUsed: false, mirrorArmed: false, utangUsed: false, oilDebt: 0, simpanUsed: false, simpanArmed: false, bayarUsed: false, redamUsed: false, serapUsed: false,
    act: 0, floor: 0, roomIndex: 0,
    deck: dal.deckIds.slice(),
    hand: [], drawPile: [], discardPile: [], exhaustPile: [],
    echoQueue: [],
    pusaka: [], jamu: [],
    map: buildMap(rng),
    status: 'map', result: null, currentFoes: [], battleTurn: 0,
    stats: { battlesWon: 0, cardsPlayed: 0, turnsPlayed: 0, damageDealt: 0, damageTaken: 0, goldSpent: 0 },
  };
}

export function applyOps(state, opsList, rng, targetIdx) {
  const log = [];
  for (const op of opsList) {
    if (op.t === 'dmg') {
      const foe = state.currentFoes[targetIdx];
      if (!foe || !foe.alive) continue;
      const dmg = Math.max(0, op.n + (state.str || 0));
      foe.hp -= dmg;
      state.stats.damageDealt += dmg;
      log.push(`dmg ${dmg} to foe ${targetIdx}`);
      if (foe.hp <= 0) { foe.alive = false; log.push('foe dead'); }
    } else if (op.t === 'aoe') {
      for (const foe of state.currentFoes) {
        if (!foe.alive) continue;
        const d = Math.max(0, op.n);
        foe.hp -= d;
        state.stats.damageDealt += d;
        if (foe.hp <= 0) { foe.alive = false; }
      }
      log.push(`aoe ${op.n}`);
    } else if (op.t === 'multi') {
      const foe = state.currentFoes[targetIdx];
      if (!foe || !foe.alive) continue;
      for (let h = 0; h < op.h; h++) {
        const d = Math.max(0, op.n);
        foe.hp -= d;
        state.stats.damageDealt += d;
      }
      log.push(`multi ${op.h}x${op.n}`);
    } else if (op.t === 'blk') {
      state.block = (state.block || 0) + op.n;
      log.push(`blk ${op.n}`);
    } else if (op.t === 'heal') {
      state.hp = Math.min(state.maxHp, state.hp + op.n);
      log.push(`heal ${op.n}`);
    } else if (op.t === 'drw') {
      for (let i = 0; i < op.n; i++) drawCard(state, rng);
      log.push(`draw ${op.n}`);
    } else if (op.t === 'enr') {
      state.lampOil = Math.min(state.lampMax, state.lampOil + op.n);
      log.push(`energy ${op.n}`);
    } else if (op.t === 'st') {
      const foe = state.currentFoes[targetIdx];
      if (!foe || !foe.alive) continue;
      foe.statusEffects.push({ s: op.s, n: op.n });
      log.push(`st ${op.s} ${op.n}`);
    } else if (op.t === 'exh') {
      log.push('exhaust');
    } else if (op.t === 'echo') {
      state.echoStrength = (state.echoStrength || 0) + op.n;
      log.push(`echo +${op.n}`);
    }
  }
  return log;
}

export function drawCard(state, rng) {
  if (state.drawPile.length === 0 && state.discardPile.length > 0) {
    state.drawPile = rng.shuffle(state.discardPile); state.discardPile = [];
    state.stats.turnsPlayed++; // count shuffle
  }
  if (state.drawPile.length === 0) return null;
  const card = state.drawPile.pop();
  state.hand.push(card);
  return card;
}

export function initBattle(state, rng, foeIds, boss) {
  state.currentFoes = (foeIds || []).map((id) => {
    const src = (BOSS_POOL.find((b) => b.id === id) || FOE_POOL.find((f) => f.id === id));
    if (!src) return null;
    return { ...src, hp: src.hp, maxHp: src.maxHp, block: 0, statusEffects: [], alive: true, intents: (src.intents || []).map((i) => ({ ...i })), phase: 1 };
  }).filter(Boolean);
  state.battleTurn = 0;
  state.block = 0;
  state.echoQueue = [];
  state.echoStrength = 0;
  state.hand = [];
  state.drawPile = state.deck.map((id) => CARD_POOL.find((c) => c.id === id) || { id, name: id, cost: 1, type: 'attack', desc: '', ops: [], rarity: 'common', aliran: 'api' }).filter(Boolean);
  state.discardPile = [];
  state.exhaustPile = [];
  state.lampOil = state.lampMax;
  state.tumbalUsed = false;
  state.kelirUsed = false;
  state.bayangUsed = false;
  state.padamUsed = false;
  state.tukarUsed = false;
  state.sembunyiUsed = false;
  state.echoHeld = false;
  state.bangkitUsed = false;
  state.tundaUsed = false;
  state.foeDelayed = false;
  state.mirrorArmed = false;
  state.utangUsed = false;
  state.oilDebt = 0;
  state.simpanUsed = false;
  state.simpanArmed = false;
  state.pecahUsed = false;
  state.bayarUsed = false;
  state.redamUsed = false;
  state.serapUsed = false;
  state.status = 'battle';
  startTurn(state, rng);
}

export function startTurn(state, rng) {
  state.battleTurn++;
  state.beatAliran = []; state.beatDone = false;
  state.lampMax = 3;
  const fg = state.lampForecast[0];
  const posMod = LAMP_POSITIONS[state.lampPosition].energyMod;
  let lampMod = 0;
  if (fg === 'bright') lampMod = 1;
  else if (fg === 'dim') lampMod = -1;
  state.lampOil = Math.max(0, Math.min(state.lampMax, 3 + lampMod + posMod) - (state.oilDebt || 0)); // Utang Lampu debt comes due
  state.oilDebt = 0;
  // Simpan Wayang: a kept hand stays; draw only back up to five cards.
  drawCards(state, rng, state.simpanArmed ? Math.max(0, 5 - state.hand.length) : 5);
  state.simpanArmed = false;
  playEchoes(state, rng);
  state.block = 0;
  // status tick on player
  (state.statusEffects || []).forEach((se) => {
    if (se.s === 'regen') state.hp = Math.min(state.maxHp, state.hp + se.n);
    if (se.s === 'burn') state.hp = Math.max(0, state.hp - se.n);
  });
}

export function drawCards(state, rng, n) {
  for (let i = 0; i < n; i++) drawCard(state, rng);
}

export function playEchoes(state, rng, force = false) {
  if (state.echoHeld && !force) {
    // Sembunyi Bayang: shadows stay hidden one extra turn and grow stronger.
    state.echoHeld = false;
    for (const e of state.echoQueue) e.strength = (e.strength || 1) + 1;
    return { held: state.echoQueue.length };
  }
  if (force) state.echoHeld = false;
  const queue = state.echoQueue.slice();
  state.echoQueue = [];
  if (state.verse === 'banyu' && queue.length) {
    const heal = Math.min(4, queue.length * 2);
    state.hp = Math.min(state.maxHp, state.hp + heal);
    state.stats.verseHeal = (state.stats.verseHeal || 0) + heal;
  }
  for (const entry of queue) {
    const strength = entry.strength || 1;
    const effective = strength * LAMP_POSITIONS[state.lampPosition].echoMult;
    if (effective < 0.1) continue;
    const target = state.currentFoes.findIndex((f) => f.alive);
    for (const op of entry.ops) {
      if (op.t === 'dmg' || op.t === 'multi' || op.t === 'aoe') {
        const scaled = { ...op, n: Math.ceil((op.n || 0) * effective) };
        applyOps(state, [scaled], rng, target);
      } else {
        applyOps(state, [op], rng, target);
      }
    }
  }
}

export function playEchoProjection(state) {
  let dmg = 0, blk = 0;
  const eff = LAMP_POSITIONS[state.lampPosition].echoMult;
  for (const entry of state.echoQueue) {
    const e = ((entry.strength || 1) + (state.echoHeld ? 1 : 0)) * eff;
    for (const op of entry.ops) {
      if (op.t === 'dmg') dmg += Math.ceil(op.n * e);
      if (op.t === 'multi') dmg += Math.ceil(op.h * op.n * e);
      if (op.t === 'aoe') dmg += Math.ceil((op.n || 0) * e) * Math.max(1, state.currentFoes.filter((f) => f.alive).length);
      if (op.t === 'blk') blk += Math.ceil(op.n * e);
    }
  }
  return { dmg, blk };
}

export function canPlay(state, card) {
  return card.cost <= state.lampOil;
}

export function playCard(state, rng, handIdx, targetIdx) {
  const card = state.hand[handIdx];
  if (!card) return { ok: false, reason: 'not found' };
  if (!canPlay(state, card)) return { ok: false, reason: 'no energy' };
  state.lampOil -= card.cost;
  state.hand.splice(handIdx, 1);
  if (card._bangkit) state.exhaustPile.push(card); else state.discardPile.push(card);
  let target = targetIdx;
  if (!state.currentFoes[target] || !state.currentFoes[target].alive) {
    target = state.currentFoes.findIndex((f) => f.alive);
  }
  queueEcho(state, card);
  let ops = card.ops;
  if (state.verse === 'api' && state.verseTurn !== state.battleTurn
      && card.ops.some((o) => o.t === 'dmg' || o.t === 'multi' || o.t === 'aoe')) {
    state.verseTurn = state.battleTurn;
    let boosted = false;
    ops = card.ops.map((o) => {
      if (!boosted && (o.t === 'dmg' || o.t === 'multi' || o.t === 'aoe')) { boosted = true; return { ...o, n: o.n + 2 }; }
      return o;
    });
    state.stats.verseDmg = (state.stats.verseDmg || 0) + 2;
  }
  applyOps(state, ops, rng, target);
  state.stats.cardsPlayed++;
  // Gamelan Beat: 3 distinct aliran in one turn -> +1 lamp oil, draw 1
  state.beatAliran = state.beatAliran || [];
  if (card.aliran && !state.beatAliran.includes(card.aliran)) state.beatAliran.push(card.aliran);
  let beat = false;
  if (!state.beatDone && state.beatAliran.length >= 3) {
    state.beatDone = true; beat = true;
    state.lampOil = Math.min(state.lampMax + 1, state.lampOil + 1);
    drawCards(state, rng, state.verse === 'angin' ? 2 : 1);
    state.stats.beats = (state.stats.beats || 0) + 1;
    state.crescendo = Math.min(3, (state.crescendo || 0) + 1); // Beat charges the Saron Finale
  }
  state.block = state.block || 0;
  return { ok: true, beat };
}

export function endTurn(state, rng) {
  if (!state.simpanArmed) { state.discardPile.push(...state.hand); state.hand = []; } // Simpan Wayang keeps the hand
  // foe intents act (Tunda Lakon: the whole scene waits one turn)
  const delayed = state.foeDelayed;
  state.foeDelayed = false;
  // Cermin Kelir: mirror the incoming attack intent as block, reflect half back
  let mirrorReflect = [];
  if (state.mirrorArmed && !delayed) {
    state.mirrorArmed = false;
    for (const foe of state.currentFoes) {
      if (!foe.alive) continue;
      const intent = foe.intents[state.battleTurn % foe.intents.length];
      if (intent && (intent.type === 'attack' || intent.type === 'aoe')) {
        state.block = (state.block || 0) + Math.ceil(intent.value / 2);
        mirrorReflect.push({ foe, dmg: Math.ceil(intent.value / 2) });
      }
    }
  } else if (state.mirrorArmed) state.mirrorArmed = false;
  for (const foe of delayed ? [] : state.currentFoes) {
    if (!foe.alive) continue;
    if (foe.block > 0) foe.block = 0;
    const intent = foe.intents[state.battleTurn % foe.intents.length];
    if (!intent) continue;
    if (intent.type === 'attack') {
      const dmg = Math.max(0, intent.value - (state.block || 0));
      state.hp = Math.max(0, state.hp - dmg);
      state.stats.damageTaken += dmg;
      if (state.block > 0) state.block = Math.max(0, state.block - intent.value);
    } else if (intent.type === 'defend') {
      foe.block += intent.value;
    } else if (intent.type === 'buff') {
      foe.str = (foe.str || 0) + Math.floor(intent.value / 3);
    } else if (intent.type === 'debuff') {
      state.statusEffects = state.statusEffects || [];
      state.statusEffects.push({ s: 'vuln', n: 1 });
    } else if (intent.type === 'aoe') {
      const dmg = Math.max(0, intent.value - (state.block || 0));
      state.hp = Math.max(0, state.hp - dmg);
      state.stats.damageTaken += dmg;
    }
    // boss phase transitions
    if (foe.boss) {
      const hpPct = foe.hp / foe.maxHp;
      if (hpPct <= 0.33 && foe.phase < 3) { foe.phase = 3; foe.intents = [{ type: 'aoe', value: Math.ceil(intent.value * 1.5) }, { type: 'attack', value: Math.ceil(intent.value * 1.2) }]; }
      else if (hpPct <= 0.66 && foe.phase < 2) { foe.phase = 2; foe.intents = [{ type: 'attack', value: Math.ceil(intent.value * 1.3) }, { type: 'defend', value: Math.ceil(intent.value * 0.8) }]; }
    }
  }
  for (const r of mirrorReflect) {
    if (!r.foe.alive) continue;
    r.foe.hp -= r.dmg;
    state.stats.damageDealt += r.dmg;
    state.stats.mirrorDmg = (state.stats.mirrorDmg || 0) + r.dmg;
    if (r.foe.hp <= 0) r.foe.alive = false;
  }
  // status tick on player
  (state.statusEffects || []).forEach((se) => {
    if (se.s === 'regen') state.hp = Math.min(state.maxHp, state.hp + se.n);
    if (se.s === 'burn') state.hp = Math.max(0, state.hp - se.n);
    if (se.s === 'poison') state.hp = Math.max(0, state.hp - se.n);
  });
  // foe status tick
  for (const foe of state.currentFoes) {
    if (!foe.alive) continue;
    (foe.statusEffects || []).forEach((se) => {
      if (se.s === 'burn') foe.hp = Math.max(0, foe.hp - se.n);
      if (se.s === 'poison') foe.hp = Math.max(0, foe.hp - se.n);
      if (se.s === 'vuln') { /* vuln reduces damage dealt next turn */ }
    });
  }
  if (state.hp <= 0) { state.status = 'gameover'; state.result = 'defeat'; return; }
  const foesAlive = state.currentFoes.filter((f) => f.alive && f.hp > 0);
  if (foesAlive.length === 0) {
    state.status = 'reward'; state.stats.battlesWon++;
    prepareRewards(state, rng);
  } else {
    state.lampForecast.shift();
    state.lampForecast.push(rng.next() > 0.5 ? 'bright' : 'dim');
    startTurn(state, rng);
  }
}

export function prepareRewards(state, rng) {
  const pool = CARD_POOL.filter((c) => !c.upgraded);
  state.rewardChoices = [];
  const shuffled = rng.shuffle(pool);
  for (let i = 0; i < 3 && i < shuffled.length; i++) state.rewardChoices.push(shuffled[i]);
  state.rewardChoices.push({ id: 'skip', name: 'Skip', type: 'skip' });
}

export function selectReward(state, rng, index) {
  const choices = state.rewardChoices || [];
  const pick = choices[index];
  if (pick && pick.id !== 'skip') { state.deck.push(pick.id); }
  state.rewardChoices = null;
  if (state.mode === 'bossrush') {
    state.floor++;
    if (state.floor >= 5) { state.status = 'victory'; state.result = 'win'; }
    else advanceRoom(state, rng);
  } else {
    advanceRoom(state, rng);
  }
}

function advanceRoom(state, rng) {
  state.roomIndex++;
  if (state.roomIndex >= state.map.length) {
    state.act++;
    state.roomIndex = 0;
    if (state.act > 3) { state.status = 'victory'; state.result = 'win'; }
    else state.map = buildMap(rng);
  }
  state.status = 'map';
}

export function setLampPosition(state, pos) {
  if (!LAMP_POSITIONS[pos]) return;
  state.lampPosition = pos;
}

export function changeLampForecast(state, forecast) {
  if (Array.isArray(forecast) && forecast.length === 3) state.lampForecast = forecast.slice();
}

export function queueEcho(state, card) {
  state.echoQueue.push({ name: card.name, ops: card.ops, strength: (state.echoStrength || 0) + 1 });
}

export function playPusaka(state, rng, pusakaId) {
  // pusaka effects handled via triggers in data; simple queue for now
  const src = CARD_POOL[Math.floor(Math.random() * CARD_POOL.length)];
  if (src) queueEcho(state, src);
}

export function winDefeat(result) {
  return result === 'win' || result === 'defeat';
}

// Saron Finale: spend 2 Beat charges -> 9 AoE damage + 2 burn to every living foe.
// Charges persist across battles within a run (max 3), so drafting for Beat pays off twice.
export const FINALE_COST = 2, FINALE_DMG = 9, FINALE_BURN = 2;
export function useFinale(state, rng) {
  if ((state.crescendo || 0) < FINALE_COST) return { ok: false, reason: 'no charge' };
  const alive = state.currentFoes.filter((f) => f.alive && f.hp > 0);
  if (!alive.length) return { ok: false, reason: 'no foes' };
  state.crescendo -= FINALE_COST;
  applyOps(state, [{ t: 'aoe', n: FINALE_DMG }], rng, 0);
  for (const foe of alive) if (foe.alive && foe.hp > 0) foe.statusEffects.push({ s: 'burn', n: FINALE_BURN });
  state.stats.finales = (state.stats.finales || 0) + 1;
  return { ok: true, dmg: FINALE_DMG, targets: alive.length };
}

// Tumbal Lampu: once per battle, burn 4 HP (never below 1) to feed the lamp —
// +2 oil now, draw 1, +1 saron charge. A real risk decision: tempo and a faster
// Finale, paid in the HP you need for the boss gate.
export const TUMBAL_HP = 4, TUMBAL_OIL = 2;
export function useTumbal(state, rng) {
  if (state.tumbalUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (state.hp <= TUMBAL_HP) return { ok: false, reason: 'too weak' };
  state.tumbalUsed = true;
  state.hp -= TUMBAL_HP;
  state.lampOil = Math.min(state.lampMax + TUMBAL_OIL, state.lampOil + TUMBAL_OIL);
  drawCards(state, rng, 1);
  state.crescendo = Math.min(3, (state.crescendo || 0) + 1);
  state.stats.tumbals = (state.stats.tumbals || 0) + 1;
  return { ok: true, hp: state.hp, oil: state.lampOil, charge: state.crescendo };
}

// Kelir Balik (Flip the Screen): once per battle, flip the kelir and fire the
// whole Shadow Echo queue NOW instead of next turn — same lamp-scaled strength,
// same Banyu heal. A tempo decision: take the kill / block before the foe intent
// lands, and give up next turn's free echo strike to do it.
export function useKelirBalik(state, rng) {
  if (state.kelirUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (!state.echoQueue.length) return { ok: false, reason: 'no shadows' };
  const fired = state.echoQueue.length;
  state.kelirUsed = true;
  playEchoes(state, rng, true);
  state.stats.kelir = (state.stats.kelir || 0) + 1;
  return { ok: true, fired };
}

// Bayang Ganda (Twin Shadow): once per battle, the lamp splits — copy the
// strongest queued shadow so it echoes twice. A timing decision: twin a fat
// attack before Kelir Balik fires the queue now, or twin block before a boss
// intent lands. The copy keeps the original's strength and lamp scaling.
export function echoScore(entry) {
  let s = 0;
  for (const op of entry.ops || []) {
    if (op.t === 'dmg') s += op.n;
    else if (op.t === 'multi') s += op.h * op.n;
    else if (op.t === 'aoe') s += op.n * 2;
    else if (op.t === 'blk') s += op.n * 0.8;
    else if (op.t === 'heal') s += op.n * 0.8;
    else if (op.t === 'drw') s += op.n * 3;
    else if (op.t === 'st') s += op.n * 2;
  }
  return s * (entry.strength || 1);
}
export function useBayangGanda(state) {
  if (state.bayangUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (!state.echoQueue.length) return { ok: false, reason: 'no shadows' };
  let best = state.echoQueue[0];
  for (const e of state.echoQueue) if (echoScore(e) > echoScore(best)) best = e;
  state.bayangUsed = true;
  state.echoQueue.push({ name: `${best.name} (twin)`, ops: best.ops.map((o) => ({ ...o })), strength: best.strength || 1 });
  state.stats.bayang = (state.stats.bayang || 0) + 1;
  return { ok: true, copied: best.name, queued: state.echoQueue.length };
}

// Padam Lampu (Snuff the Lamp): once per battle, snuff the lamp and burn the
// whole Shadow Echo queue for immediate cover — +6 block, heal 2 and +1 lamp oil per
// shadow consumed. A survival decision: trade next turn's echo strike (or a
// Kelir Balik kill) for block before a boss intent lands and oil to play on.
export const PADAM_BLOCK = 6, PADAM_OIL = 1;
export function usePadamLampu(state) {
  if (state.padamUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (!state.echoQueue.length) return { ok: false, reason: 'no shadows' };
  const burned = state.echoQueue.length;
  state.padamUsed = true;
  state.echoQueue = [];
  state.block = (state.block || 0) + PADAM_BLOCK * burned;
  state.hp = Math.min(state.maxHp, state.hp + 2 * burned);
  state.lampOil = Math.min(state.lampMax + PADAM_OIL * burned, state.lampOil + PADAM_OIL * burned);
  state.stats.padam = (state.stats.padam || 0) + 1;
  return { ok: true, burned, block: state.block, oil: state.lampOil };
}

// Tukar Lakon (Swap the Scene): once per battle, throw the whole hand into the
// discard and draw that many +1. A dead-hand decision: rescue a turn where every
// card costs more oil than you have, at the price of the good card you were
// saving for next turn — it goes to the discard with the rest.
export function useTukarLakon(state, rng) {
  if (state.tukarUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (state.hand.length < 2) return { ok: false, reason: 'hand too small' };
  const thrown = state.hand.length;
  state.tukarUsed = true;
  state.discardPile.push(...state.hand);
  state.hand = [];
  drawCards(state, rng, thrown + 1);
  state.stats.tukar = (state.stats.tukar || 0) + 1;
  return { ok: true, thrown, drawn: state.hand.length };
}

// Sembunyi Bayang (Hide the Shadow): once per battle, hold the whole Shadow
// Echo queue behind the kelir for one extra turn — it does not fire next turn,
// and every hidden shadow gains +1 strength before it finally strikes. A timing
// decision: delay a good queue into a devastating one (stack it with next turn's
// cards, Bayang Ganda, then Kelir Balik), at the price of eating this turn's foe
// intent with no echo block and no echo kill.
export function useSembunyiBayang(state) {
  if (state.sembunyiUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (!state.echoQueue.length) return { ok: false, reason: 'no shadows' };
  if (state.echoHeld) return { ok: false, reason: 'already hidden' };
  state.sembunyiUsed = true;
  state.echoHeld = true;
  state.stats.sembunyi = (state.stats.sembunyi || 0) + 1;
  return { ok: true, hidden: state.echoQueue.length };
}

// Bangkit Bayang (Raise the Shadow): once per battle, raise your strongest
// discarded card back into hand at 0 oil — it exhausts after you play it, so it
// leaves the run's cycle for this battle. A recursion decision: spend it now on
// the finisher you already burned, or hold it for the boss phase where the same
// card, echoed, ends the fight. The button names the card it will raise.
export function bangkitTarget(state) {
  let best = null, bestScore = -1;
  for (const c of state.discardPile || []) {
    const s = echoScore({ ops: c.ops || [], strength: 1 });
    if (s > bestScore) { bestScore = s; best = c; }
  }
  return best;
}
export function useBangkitBayang(state) {
  if (state.bangkitUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  const target = bangkitTarget(state);
  if (!target) return { ok: false, reason: 'no discard' };
  state.bangkitUsed = true;
  state.discardPile.splice(state.discardPile.indexOf(target), 1);
  state.hand.push({ ...target, cost: 0, _bangkit: true });
  state.stats.bangkit = (state.stats.bangkit || 0) + 1;
  return { ok: true, raised: target.name, hand: state.hand.length };
}

// Tunda Lakon (Delay the Scene): once per battle, the dalang holds the puppets
// still — every living foe skips its intent at the end of this turn (no attack,
// no defend, no buff, no phase shift), while your echoes still strike at dawn.
// A survival/timing decision: spend it to live through a boss phase intent and
// let the echo queue land, or waste it on a turn you would have survived anyway.
export function useTundaLakon(state) {
  if (state.tundaUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  const alive = state.currentFoes.filter((f) => f.alive && f.hp > 0);
  if (!alive.length) return { ok: false, reason: 'no foes' };
  if (state.foeDelayed) return { ok: false, reason: 'already delayed' };
  state.tundaUsed = true;
  state.foeDelayed = true;
  state.stats.tunda = (state.stats.tunda || 0) + 1;
  return { ok: true, delayed: alive.length };
}

// Cermin Kelir (Mirror the Screen): once per act, tilt a mirror behind the
// kelir — half of this turn's incoming attack intent becomes your block, and the
// other half (rounded up) reflects back into each attacker. A read-the-intent decision:
// mirror a boss slam and the foe wounds itself, mirror a defend turn and the
// mirror shows nothing. The button previews the exact incoming total.
export function incomingIntent(state) {
  let total = 0;
  for (const foe of state.currentFoes || []) {
    if (!foe.alive || foe.hp <= 0) continue;
    const intent = foe.intents[state.battleTurn % foe.intents.length];
    if (intent && (intent.type === 'attack' || intent.type === 'aoe')) total += intent.value;
  }
  return total;
}
export function useCerminKelir(state) {
  if (state.cerminUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  const incoming = incomingIntent(state);
  if (!incoming) return { ok: false, reason: 'no attack intent' };
  if (state.mirrorArmed) return { ok: false, reason: 'already armed' };
  state.cerminUsed = true;
  state.mirrorArmed = true;
  state.stats.cermin = (state.stats.cermin || 0) + 1;
  return { ok: true, incoming, reflect: Math.ceil(incoming / 2) };
}

// Utang Lampu (Borrow the Lamp): once per battle, borrow +2 lamp oil right now
// and repay it next turn (-2 oil when the turn starts, never below 0). A tempo
// loan decision: play the finisher / third aliran for the Beat this turn, or
// keep next turn whole — borrow to close a boss phase and the debt never lands,
// borrow early and you fight next turn on fumes.
export const UTANG_OIL = 2;
export function useUtangLampu(state) {
  if (state.utangUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  state.utangUsed = true;
  state.lampOil = Math.min(state.lampMax + UTANG_OIL, state.lampOil + UTANG_OIL);
  state.oilDebt = (state.oilDebt || 0) + UTANG_OIL;
  state.stats.utang = (state.stats.utang || 0) + 1;
  return { ok: true, oil: state.lampOil, debt: state.oilDebt };
}

// Simpan Wayang (Hold the Puppet): once per battle, keep your whole hand at
// end of turn instead of discarding it — next turn you draw only back up to
// five. A planning decision: hold the finisher you could not afford (or the
// three aliran that strike the Beat) for the boss phase, at the price of a
// fresh five-card draw and the one battle use. Arm it, then still play cards:
// whatever remains in hand is what stays.
export function useSimpanWayang(state) {
  if (state.simpanUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if (state.hand.length < 2) return { ok: false, reason: 'hand too small' };
  if (state.simpanArmed) return { ok: false, reason: 'already kept' };
  state.simpanUsed = true;
  state.simpanArmed = true;
  state.stats.simpan = (state.stats.simpan || 0) + 1;
  return { ok: true, retained: state.hand.length };
}

// Pecah Kelir (Shatter the Screen): once per battle, shatter the kelir itself —
// every point of block you are holding becomes damage to ALL foes, and the
// block is gone. A conversion decision: a block-heavy turn (Padam Lampu, echo
// block, Cermin) turns into a finisher, but the boss intent then lands on bare
// HP. Shatter for the kill, or keep the shield and live.
export function usePecahKelir(state, rng) {
  if (state.pecahUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  const alive = state.currentFoes.filter((f) => f.alive && f.hp > 0);
  if (!alive.length) return { ok: false, reason: 'no foes' };
  const dmg = state.block || 0;
  if (dmg < 3) return { ok: false, reason: 'block too small' };
  state.pecahUsed = true;
  state.block = 0;
  applyOps(state, [{ t: 'aoe', n: dmg }], rng, 0);
  state.stats.pecah = (state.stats.pecah || 0) + 1;
  return { ok: true, dmg, targets: alive.length };
}

// Bayar Lakon (Pay the Play): once per battle, throw 30 gold at the kelir —
// the sinden sings louder, the gamelan strikes: 12 damage to every foe and
// draw 1. An economy decision no other button makes: gold is shop pusaka and
// jamu later, or a finisher right now. Pay to close a boss phase, or keep
// the purse whole and fight poorer next act.
export const BAYAR_GOLD = 30;
export const BAYAR_DMG = 12;
export function useBayarLakon(state, rng) {
  if (state.bayarUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  const alive = state.currentFoes.filter((f) => f.alive && f.hp > 0);
  if (!alive.length) return { ok: false, reason: 'no foes' };
  if ((state.gold || 0) < BAYAR_GOLD) return { ok: false, reason: 'gold too small' };
  state.bayarUsed = true;
  state.gold -= BAYAR_GOLD;
  state.stats.goldSpent = (state.stats.goldSpent || 0) + BAYAR_GOLD;
  applyOps(state, [{ t: 'aoe', n: BAYAR_DMG }], rng, 0);
  drawCard(state, rng);
  state.stats.bayar = (state.stats.bayar || 0) + 1;
  return { ok: true, dmg: BAYAR_DMG, gold: state.gold, targets: alive.length };
}

// Redam Gong (Muffle the Gong): once per battle, press a palm to the great
// saron instead of ringing it — spend 1 crescendo charge to heal 5 HP and
// gain 7 block. The charge is half a Finale (9 AoE + burn); muffling it is
// survival now versus the finisher a Beat later. Muffle at 1 charge when a
// boss slam is coming, or hold both charges and ring the gong.
export const REDAM_HEAL = 5;
export const REDAM_BLOCK = 7;
export function useRedamGong(state) {
  if (state.redamUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  if ((state.crescendo || 0) < 1) return { ok: false, reason: 'no charge' };
  state.redamUsed = true;
  state.crescendo -= 1;
  const healed = Math.min(REDAM_HEAL, state.maxHp - state.hp);
  state.hp += healed;
  state.block = (state.block || 0) + REDAM_BLOCK;
  state.stats.redam = (state.stats.redam || 0) + 1;
  return { ok: true, healed, block: state.block, charge: state.crescendo };
}

// Serap Bara (Absorb the Embers): once per battle, draw every burn and vuln
// stack off the foes and into the lamp — heal 2 HP and gain 2 block per
// stack absorbed (needs 3+ stacks total). Those stacks are damage already
// promised: burn ticks and vuln softens the boss for the echo strike.
// Absorbing them is survival bought with the kill you had already set up.
export const SERAP_MIN = 3;
export const SERAP_HEAL = 2;
export const SERAP_BLOCK = 2;
export function serapStacks(state) {
  return (state.currentFoes || []).filter((f) => f.alive && f.hp > 0)
    .reduce((sum, f) => sum + (f.statusEffects || [])
      .filter((se) => se.s === 'burn' || se.s === 'vuln')
      .reduce((a, se) => a + (se.n || 0), 0), 0);
}
export function useSerapBara(state) {
  if (state.serapUsed) return { ok: false, reason: 'spent' };
  if (state.status !== 'battle') return { ok: false, reason: 'no battle' };
  const stacks = serapStacks(state);
  if (stacks < SERAP_MIN) return { ok: false, reason: 'too few stacks', stacks };
  state.serapUsed = true;
  for (const foe of state.currentFoes || []) {
    if (foe.alive && foe.hp > 0) foe.statusEffects = (foe.statusEffects || []).filter((se) => se.s !== 'burn' && se.s !== 'vuln');
  }
  const healed = Math.min(SERAP_HEAL * stacks, state.maxHp - state.hp);
  state.hp += healed;
  state.block = (state.block || 0) + SERAP_BLOCK * stacks;
  state.stats.serap = (state.stats.serap || 0) + 1;
  return { ok: true, stacks, healed, block: state.block };
}
