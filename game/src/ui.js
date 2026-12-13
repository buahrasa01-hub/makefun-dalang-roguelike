// DALANG ui: menu, battle (echo queue + lamp stance), map, codex, shop, rest, events.
import { CARD_POOL, PUSAKA_POOL, FOE_POOL, BOSS_POOL, EVENT_POOL, JAMU_POOL, DALANGS, MODES, assertPools } from './data.js';
import { createRunState, initBattle, playCard, endTurn, setLampPosition, playEchoProjection, LAMP_POSITIONS, useFinale, FINALE_COST, FINALE_DMG, VERSES, chooseVerse, useTumbal, TUMBAL_HP, useKelirBalik, useBayangGanda, echoScore, usePadamLampu, PADAM_BLOCK, useTukarLakon, useSembunyiBayang, useBangkitBayang, bangkitTarget, useTundaLakon, useCerminKelir, incomingIntent, useUtangLampu, UTANG_OIL, useSimpanWayang, usePecahKelir, useBayarLakon, BAYAR_GOLD, BAYAR_DMG, useRedamGong, REDAM_HEAL, REDAM_BLOCK, useSerapBara, serapStacks, SERAP_MIN, SERAP_HEAL, SERAP_BLOCK } from './engine.js';
import { makeRng, dailySeed } from './random.js';
import { puppetSVG, lampSVG, batikStrip, gununganSVG, cardArtSVG, ALIRAN_COLOR, intentIcon, familyInfo } from './render.js';
import { sfx, startAudio, toggleMute, isMuted, setMood } from './audio.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let stage, S = null, rng = null, selDalang = 'arjuna', selMode = 'campaign', selAsc = 0;
let screen = 'menu', codexTab = 'cards', codexQ = '', logMsg = '', bannerMsg = '', hoverCard = null;
const NODE_ICON = { battle: '⚔', elite: '★', shop: '◉', rest: '☾', event: '?', boss: '♛' };

export function init(el) {
  stage = el; assertPools();
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) return shotScene(shot);
  render();
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', () => startAudio(), { once: true });
}
function frame(inner, act = 0) {
  stage.innerHTML = `<div class="embers" aria-hidden="true"></div><div class="batik top">${batikStrip(act)}</div><div class="screen">${inner}</div><div class="batik bot">${batikStrip(act)}</div><div class="vignette" aria-hidden="true"></div>
  ${bannerMsg ? `<div class="banner">${esc(bannerMsg)}</div>` : ''}${logMsg ? `<div class="log-line">${esc(logMsg)}</div>` : ''}`;
}
function topbar(extra = '') {
  if (!S) return '';
  const dal = DALANGS.find((d) => d.id === S.dalangId);
  return `<div class="topbar"><span class="pill">${esc(dal.name)}</span>
    <span class="pill">HP <b>${Math.max(0, S.hp)}/${S.maxHp}</b></span>
    <span class="pill">Gold <b>${S.gold}</b></span>
    <span class="pill">Deck <b>${S.deck.length}</b></span>
    <span class="pill">Pusaka <b>${S.pusaka.length}</b></span>
    <span class="pill">Act <b>${S.act + 1}</b> · Floor <b>${S.floor + 1}/15</b></span>
    ${S.verse ? `<span class="pill verse-pill">♪ ${esc(VERSES.find((v) => v.id === S.verse).name)}</span>` : ''}
    <span class="spacer"></span>${extra}
    <button class="btn small" data-act="mute">${isMuted() ? 'Sound Off' : 'Sound On'}</button>
    <button class="btn small" data-act="menu">Menu</button></div>`;
}
function bind() {
  stage.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => act(b.dataset.act, b.dataset.arg)));
}
function act(name, arg) {
  sfx('click');
  if (name === 'mute') { toggleMute(); render(); }
  else if (name === 'menu') { screen = 'menu'; S = null; setMood('menu'); render(); }
  else if (name === 'dalang') { selDalang = arg; render(); }
  else if (name === 'new') newRun(selMode === 'daily' ? dailySeed() : (Date.now() % 2147483647));
  else if (name === 'continue') continueRun();
  else if (name === 'codex') { screen = 'codex'; render(); }
  else if (name === 'how') { screen = 'how'; render(); }
  else if (name === 'tab') { codexTab = arg; render(); }
  else if (name === 'node') enterNode(+arg);
  else if (name === 'endturn') doEndTurn();
  else if (name === 'finale') doFinale();
  else if (name === 'tumbal') doTumbal();
  else if (name === 'kelir') doKelir();
  else if (name === 'bayang') doBayang();
  else if (name === 'padam') doPadam();
  else if (name === 'tukar') doTukar();
  else if (name === 'sembunyi') doSembunyi();
  else if (name === 'bangkit') doBangkit();
  else if (name === 'tunda') doTunda();
  else if (name === 'cermin') doCermin();
  else if (name === 'utang') doUtang();
  else if (name === 'simpan') doSimpan();
  else if (name === 'pecah') doPecah();
  else if (name === 'bayar') doBayar();
  else if (name === 'redam') doRedam();
  else if (name === 'serap') doSerap();
  else if (name === 'verse') { chooseVerse(S, arg); const v=VERSES.find(x=>x.id===arg); logMsg=`♪ ${v.name} carries Act ${S.act+1}.`; screen='map'; save(); render(); }
  else if (name === 'pos') { setLampPosition(S, arg); sfx('lamp'); logMsg = `Lamp ${arg}: echoes ${Math.round(LAMP_POSITIONS[arg].echoMult * 100)}%`; save(); render(); }
  else if (name === 'reward') pickReward(+arg);
  else if (name === 'shop-buy') shopBuy(arg);
  else if (name === 'shop-leave' || name === 'rest-leave' || name === 'event-leave') { advance(); }
  else if (name === 'rest-heal') { S.hp = Math.min(S.maxHp, S.hp + Math.ceil(S.maxHp * 0.3)); logMsg = 'Rested by the lamp.'; advance(); }
  else if (name === 'rest-tempa') tempa();
  else if (name === 'event-choice') eventChoice(+arg);
  else if (name === 'jamu') useJamu(+arg);
}
function newRun(seed) {
  rng = makeRng(seed);
  S = createRunState(seed, selDalang, selMode, selAsc);
  S.floor = 0; S.act = 0; S.nodeId = null; S.jamu = [JAMU_POOL[0], JAMU_POOL[16]];
  screen = 'verse'; logMsg = `Seed ${seed} — the sinden waits. Choose the verse for Act 1.`;
  save(); render();
}
function save() { try { localStorage.setItem('dalang-save', JSON.stringify({ S, screen })); } catch {} }
function continueRun() {
  try {
    const raw = localStorage.getItem('dalang-save');
    if (!raw) { logMsg = 'No saved run.'; render(); return; }
    const data = JSON.parse(raw); S = data.S; screen = ['battle','verse','reward'].includes(data.screen) ? data.screen : 'map';
    rng = makeRng(S.seed + S.stats.turnsPlayed * 7919 + S.floor * 104729);
    render();
  } catch { logMsg = 'Save unreadable.'; render(); }
}
function render() {
  bannerMsg = '';
  if (screen === 'menu') return renderMenu();
  if (screen === 'codex') return renderCodex();
  if (screen === 'how') return renderHow();
  if (!S) { screen = 'menu'; return renderMenu(); }
  if (S.status === 'victory' || S.status === 'gameover') return renderEnd();
  if (screen === 'verse') return renderVerse();
  if (screen === 'battle') return renderBattle();
  if (screen === 'reward') return renderReward();
  if (screen === 'shop') return renderShop();
  if (screen === 'rest') return renderRest();
  if (screen === 'event') return renderEvent();
  return renderMap();
}
function renderMenu() {
  setMood('menu');
  const cards = DALANGS.map((d, i) => `<div class="dalang-card ${selDalang === d.id ? 'sel' : ''}" data-act="dalang" data-arg="${d.id}">
    ${puppetSVG({ family: i, hero: true })}
    <div class="aliran-badge" style="border-color:${ALIRAN_COLOR[d.aliran]};color:${ALIRAN_COLOR[d.aliran]}">${esc(d.aliran).toUpperCase()}</div><h3>${esc(d.name)}</h3><div class="hp">${d.hp} HP · ${esc(d.aliran)}</div><p>${esc(d.passive)}</p></div>`).join('');
  frame(`${gununganSVG('menu-gunungan')}<h1 class="title">DALANG</h1><div class="subtitle">Bayangan Terakhir — The Last Shadow Play</div>
  <div class="tagline">Every card is the shadow of your deed — it returns to collect next turn. Move the lamp, and the past changes shape.</div>
  <div class="mech-strip"><span>◆ Echo</span><span>🔔 Saron 9 AoE</span><span>♪ Beat 3 aliran</span><span>🎵 Verse</span><span>🪔 Tumbal −4 HP</span><span>🪞 Kelir: NOW</span><span>👥 Bayang: twin</span><span>🌑 Padam: burn</span><span>🎭 Tukar: redraw+1</span><span>🌘 Sembunyi: hold+1</span><span>🪦 Bangkit: raise</span><span>⏳ Tunda: skip</span><span>🔮 Cermin: reflect</span><span>🏮 Utang: +2/−2 oil</span><span>✋ Simpan: retain</span><span>💥 Pecah: block→AoE</span><span>🪙 Bayar: 30g→12 AoE</span><span>🔕 Redam: charge→heal</span><span>🧲 Serap: status→heal</span></div>
  <div class="dalang-row">${cards}</div>
  <div class="menu-bar">
    <select id="mode">${MODES.map((m) => `<option value="${m.id}" ${selMode === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
    <select id="asc">${Array.from({ length: 10 }, (_, i) => `<option value="${i}" ${selAsc === i ? 'selected' : ''}>Tingkat Lampu ${i}</option>`).join('')}</select>
    <button class="btn primary" data-act="new">New Run</button>
    <button class="btn" data-act="continue">Continue</button>
    <button class="btn" data-act="codex">Codex</button>
    <button class="btn" data-act="how">How to Play</button>
    <button class="btn" data-act="mute">${isMuted() ? 'Sound Off' : 'Sound On'}</button>
  </div>
  <div class="counts"><span class="pill"><b>384</b> cards · 768 forms</span><span class="pill"><b>160</b> pusaka</span><span class="pill"><b>120</b> foes</span><span class="pill"><b>15</b> three-phase bosses</span><span class="pill"><b>90</b> events</span><span class="pill"><b>180</b> rooms</span></div>
  <div class="disclosure">An original game built with AI assistance for make.fun. All art and music are generated in code; plays fully offline.</div>`);
  $('#mode').addEventListener('change', (e) => { selMode = e.target.value; });
  $('#asc').addEventListener('change', (e) => { selAsc = +e.target.value; });
  bind();
}
function renderHow() {
  frame(`<div class="panel"><h2>How to Play</h2><div class="help-list">
  <p><b>Shadow Echo:</b> every card played repeats its effect at the start of next turn. The echo queue (left of the foes) shows exactly what is coming, with projected damage/block.</p>
  <p><b>Lamp Flicker:</b> energy is lamp oil. Bright turns grant +1 oil and stronger echoes; Dim turns cost 1 oil but weaken enemy intents. The 3-turn forecast is always shown.</p>
  <p><b>Gamelan Beat:</b> play cards of 3 different aliran (api, bumi, angin, bayangan) in one turn and the gamelan strikes — +1 lamp oil and draw 1. The beat meter sits under the turn timeline.</p>
  <p><b>Saron Finale:</b> every Gamelan Beat struck charges the great saron gong (max 3, charges carry between battles). Spend 2 charges from the battle bar to ring it — 9 damage and 2 burn to every foe.</p>
  <p><b>Sinden Verse:</b> at the start of each act, choose 1 of 3 kidung — Api (+2 on your first attack each turn), Banyu (echoes heal 2 HP each, max 4), or Angin (Gamelan Beat draws an extra card). The verse pill rides the top bar all act.</p>
  <p><b>Tumbal Lampu:</b> once per battle, burn 4 HP to feed the lamp — +2 oil immediately, draw 1, and +1 saron charge. Tempo now, paid in boss-gate HP. The button sits beside Saron Finale and greys out once spent.</p>
  <p><b>Kelir Balik:</b> once per battle, flip the screen and fire the whole Shadow Echo queue immediately instead of next turn — same lamp-scaled strength. Take the kill or the block before the foe intent lands, and give up next turn's free echo strike. The button lives in the echo queue panel.</p>
  <p><b>Bayang Ganda:</b> once per battle, split the lamp and copy your strongest queued shadow so it echoes twice — twin a fat attack, then Kelir Balik to fire the whole queue now, or twin block before a boss intent lands. The button sits under Kelir Balik in the echo panel and names the shadow it will copy.</p>
  <p><b>Padam Lampu:</b> once per battle, snuff the lamp and burn the whole Shadow Echo queue for immediate cover — +6 block, heal 2 and +1 lamp oil per shadow consumed. Trade next turn's echo strike for survival before a boss intent lands. The button sits under Bayang Ganda in the echo panel and shows the block it will grant.</p>
  <p><b>Tukar Lakon:</b> once per battle, swap the scene — throw your whole hand into the discard and draw that many +1. Rescue a dead hand where every card costs more oil than you have, at the price of the good card you were saving. The button sits in the battle bar and shows how many you will draw.</p>
  <p><b>Sembunyi Bayang:</b> once per battle, hide the whole Shadow Echo queue behind the kelir for one extra turn — it does not fire next turn, and every hidden shadow gains +1 strength before it strikes. Stack it with next turn's cards, twin it, then Kelir Balik for one huge strike — at the price of eating this turn's intent with no echo help. The button sits under Padam Lampu in the echo panel.</p>
  <p><b>Bangkit Bayang:</b> once per battle, raise your strongest discarded card back into hand at 0 oil — it exhausts after you play it. Spend it on the finisher you already burned, or hold it for the boss phase where that card, echoed, ends the fight. The button sits under Sembunyi Bayang in the echo panel and names the card it will raise.</p>
  <p><b>Tunda Lakon:</b> once per battle, hold the puppets still — every foe skips its intent at the end of this turn (no attack, defend, buff or phase shift), while your shadows still echo at dawn. Spend it to live through a boss phase intent and let the echo queue land. The button sits in the battle bar beside Tukar Lakon.</p>
  <p><b>Cermin Kelir:</b> once per act, tilt a mirror behind the screen — half of this turn's incoming attack intent becomes your block, and the other half reflects back into each attacker. Read the intent first: mirror a boss slam and the foe wounds itself; the button previews the exact incoming total and refuses a defend turn.</p>
  <p><b>Utang Lampu:</b> once per battle, borrow +2 lamp oil right now and repay it next turn (−2 oil when the turn starts). Play the finisher or strike the Beat this turn, then fight next turn on fumes — borrow to close the boss phase and the debt never lands. The button sits in the battle bar and shows the debt once taken.</p>
  <p><b>Simpan Wayang:</b> once per battle, keep your whole hand at end of turn instead of discarding it — next turn you draw only back up to five. Hold the finisher you could not afford, or the aliran set that strikes the Beat, for the boss phase; the price is the fresh five-card draw. Arm it in the battle bar, then play what you like: whatever remains stays.</p>
  <p><b>Pecah Kelir:</b> once per battle, shatter the screen itself — every point of block you hold becomes damage to all foes, and the block is gone (needs 3+ block). Turn a block-heavy turn into a finisher, but the boss intent then lands on bare HP: shatter for the kill, or keep the shield and live. The button in the battle bar previews the exact conversion.</p>
  <p><b>Bayar Lakon:</b> once per battle, throw 30 gold at the kelir — 12 damage to every foe and draw 1. Gold is shop pusaka and jamu later, or a finisher right now: pay to close the boss phase, or keep the purse whole. The button in the battle bar shows the price and your purse.</p>
  <p><b>Redam Gong:</b> once per battle, press a palm to the great saron instead of ringing it — spend 1 crescendo charge to heal 5 HP and gain 7 block. That charge is half a Saron Finale: muffle it to live through the boss slam, or hold both charges and ring the gong. The button sits beside Saron Finale and greys out with no charge.</p>
  <p><b>Serap Bara:</b> once per battle, draw every burn and vuln stack off the foes and into the lamp — heal 2 HP and gain 2 block per stack absorbed (needs 3+ stacks). Those stacks are damage already promised: burn ticks, vuln softens the boss for the echo strike. Absorb them to live, or leave the embers on the foe and let them finish the kill. The button previews the exact stacks and conversion.</p>
  <p><b>Lamp Position (A/S/D):</b> Dekat = echoes 90%, −1 oil. Tengah = 60%. Jauh = 35%, +1 oil and draw. Your shadow length on the kelir follows the lamp.</p>
  <p>Click a card (or keys 1–9) to play it on the first living foe; click a foe first to aim. Space ends the turn. Draft cards, buy pusaka and jamu, rest or Tempa-forge upgrades, and cross 3 acts of 15 floors — the boss gate ends each act and the run.</p>
  <p>Modes: Campaign, Daily Seed, Endless Kelir, Tantangan modifiers, Boss Rush. Ten Tingkat Lampu ascensions raise foe strength.</p></div>
  <div class="choice-row"><button class="btn primary" data-act="menu">Back</button></div></div>`);
  bind();
}

function cardHTML(c, idx = -1) {
  const playable = !S || c.cost <= S.lampOil;
  return `<div class="card ${c.rarity} ${playable ? '' : 'unplayable'}" ${idx >= 0 ? `data-card="${idx}"` : ''}>
    <div class="cost">${c.cost}</div><h4>${esc(c.name)}</h4>
    <div class="meta" style="color:${ALIRAN_COLOR[c.aliran]}">${esc(c.aliran)} · ${esc(c.type)} · ${esc(c.rarity)}</div>
    <div class="art">${cardArtSVG(c)}</div>
    <p>${esc(c.desc)}</p><div class="echo-foot">↩ ECHO ${S ? '×' + Math.round(LAMP_POSITIONS[S.lampPosition].echoMult * 100) + '%' : 'next turn'}</div>${idx >= 0 ? `<span class="key">${idx + 1}</span>` : ''}</div>`;
}
function foeHTML(f, i, echoDmg = 0) {
  const intent = f.intents[S.battleTurn % f.intents.length] || { type: 'attack', value: 0 };
  const pct = Math.max(0, Math.min(100, (f.hp / f.maxHp) * 100));
  const echoPct = f.alive ? Math.max(0, Math.min(pct, (echoDmg / f.maxHp) * 100)) : 0;
  const statuses = (f.statusEffects || []).map((s) => `${s.s} ${s.n}`).join(' · ');
  return `<div class="foe ${f.boss ? 'boss' : ''} ${f.alive ? 'targetable' : 'dead'}" data-foe="${i}">
    ${f.alive ? `<div class="intent ${intent.type}">${intentIcon(intent.type)} ${intent.value}<small>${intent.type}${f.boss ? ` · phase ${f.phase || 1}/3` : ''}</div>` : ''}
    ${puppetSVG({ family: f.family ?? (i + 2), flip: true })}
    <div class="foe-name">${esc(f.name)}${f.boss?`<span class="phase-pips">${[1,2,3].map(n=>`<i class="${n<=(f.phase||1)?'on':''}"></i>`).join('')}</span><span class="phase-tag">PHASE ${f.phase||1}/3</span>`:''}</div>
    <div class="hpbar"><i style="width:${pct}%"></i>${echoPct ? `<u class="echo-seg" style="left:${pct - echoPct}%;width:${echoPct}%"></u><em class="echo-tag">echo −${echoDmg}</em>` : ''}<span>${Math.max(0, f.hp)}/${f.maxHp}${f.block ? ` · block ${f.block}` : ''}</span></div>
    <div class="status-row">${esc(statuses)}</div></div>`;
}
function renderBattle() {
  const proj = playEchoProjection(S);
  const fc = S.lampForecast.map((f, i) => `<div class="fc ${f} ${i === 0 ? 'now' : ''}">${f === 'bright' ? '☀ Bright' : '☾ Dim'}<br>${i === 0 ? 'now' : '+' + i}</div>`).join('');
  const mult = LAMP_POSITIONS[S.lampPosition].echoMult;
  const echoes = S.echoQueue.length
    ? S.echoQueue.map((e) => {
      const dmg = (e.ops || []).filter((o) => o.t === 'dmg').reduce((a, o) => a + Math.ceil(o.n * mult * ((e.strength||1)+(S.echoHeld?1:0))), 0);
      const blk = (e.ops || []).filter((o) => o.t === 'blk').reduce((a, o) => a + Math.ceil(o.n * mult * ((e.strength||1)+(S.echoHeld?1:0))), 0);
      const fx = [dmg ? `−${dmg} HP` : '', blk ? `+${blk} block` : ''].filter(Boolean).join(' · ') || 'status';
      return `<div class="echo-item"><span>${esc(e.name)}</span><b>${fx}</b></div>`;
    }).join('')
    : '<div class="echo-item"><span>No shadows queued</span></div>';
  const hoverProj = hoverCard ? (() => {
    const dmg = hoverCard.ops.filter((o) => o.t === 'dmg').reduce((a, o) => a + Math.ceil(o.n * mult), 0);
    const blk = hoverCard.ops.filter((o) => o.t === 'blk').reduce((a, o) => a + Math.ceil(o.n * mult), 0);
    return `<div class="proj">With hover: <b>−${proj.dmg + dmg} HP</b> · +${proj.blk + blk} block</div>`;
  })() : `<div class="proj">Next turn: <b>−${proj.dmg} HP</b> · +${proj.blk} block</div>`;
  const bangkitBest = bangkitTarget(S);
  const twinBest = S.echoQueue.length ? S.echoQueue.reduce((a, e) => (echoScore(e) > echoScore(a) ? e : a)) : null;
  const shadowW = { dekat: 340, tengah: 230, jauh: 140 }[S.lampPosition];
  setMood(S.currentFoes.some((f) => f.boss && f.alive) ? 'boss' : S.lampForecast[0]);
  frame(`${topbar()}
  <div class="arena"><div class="kelir-back"></div><div class="kelir-rays"></div><div class="kelir-cloth"></div>${gununganSVG('battle-gunungan')}<div class="giant-shadow gs-hero">${puppetSVG({ hero: true, ghost: true, family: DALANGS.findIndex((d) => d.id === S.dalangId) })}</div><div class="giant-shadow gs-foe">${puppetSVG({ ghost: true, flip: true, family: (S.currentFoes.find((f) => f.alive) || {}).family ?? 2 })}</div><div class="curtain curtain-l"></div><div class="curtain curtain-r"></div><div class="floor-line"></div>
    <div class="echo-ghosts">${puppetSVG({ hero: true, ghost: true, family: DALANGS.findIndex((d) => d.id === S.dalangId) })}${puppetSVG({ hero: true, ghost: true, family: DALANGS.findIndex((d) => d.id === S.dalangId) })}</div>
    <div class="lamp-panel">${lampSVG(S.lampForecast[0])}
      <div class="energy">${S.lampOil}/${S.lampMax}<small>LAMP OIL</small></div>
      <div><div class="forecast">${fc}</div>
      <div class="pos-row" style="margin-top:6px">${['dekat', 'tengah', 'jauh'].map((p) => `<button class="pos-btn ${S.lampPosition === p ? 'sel' : ''}" data-act="pos" data-arg="${p}">${p[0].toUpperCase() + p.slice(1)} ${Math.round(LAMP_POSITIONS[p].echoMult * 100)}%</button>`).join('')}</div></div>
    </div>
    <div class="turn-timeline"><span class="tl now">▶ NOW · Turn ${S.battleTurn}</span><i>→</i><span class="tl echo">↩ ECHO −${proj.dmg} next turn</span><i>→</i><span class="tl lamp">${S.lampForecast.map((f) => f === 'bright' ? '☀' : '☾').join(' → ')} lamp</span></div>
    <div class="beat-meter">${['api','bumi','angin','bayangan'].map(a=>`<span class="beat-dot ${(S.beatAliran||[]).includes(a)?'lit':''}" style="--bc:${ALIRAN_COLOR[a]}" title="${a}"></span>`).join('')}<b>${S.beatDone?'♪ BEAT STRUCK +1 oil · draw 1':`♪ GAMELAN BEAT ${(S.beatAliran||[]).length}/3 aliran → +1 oil, draw 1`}</b></div>
    <div class="stage-spot hero-spot"></div><div class="stage-spot foe-spot"></div><div class="echo-dmg">ECHO<br><b>-${proj.dmg}</b><small>next turn</small></div><div class="hero-shadow" style="width:${shadowW}px"></div>
    <div class="hero-wrap">${puppetSVG({ hero: true, family: DALANGS.findIndex((d) => d.id === S.dalangId) })}
      <div class="hpbar"><i style="width:${(S.hp / S.maxHp) * 100}%"></i><span>${Math.max(0, S.hp)}/${S.maxHp}${S.block ? ` · block ${S.block}` : ''}</span></div>
      <div class="foe-name">${esc(DALANGS.find((d) => d.id === S.dalangId).name)} · Turn ${S.battleTurn}</div></div>
    <div class="echo-strike" aria-hidden="true"><svg viewBox="0 0 520 180"><defs><linearGradient id="echoArc" x1="0" x2="1"><stop offset="0" stop-color="#9a86ff" stop-opacity="0"/><stop offset=".55" stop-color="#c9a6ff"/><stop offset="1" stop-color="#ffd97a"/></linearGradient></defs><path d="M8 150 Q240 -30 492 92" fill="none" stroke="url(#echoArc)" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/><path d="M492 92 l-34 -4 l20 22 l-26 8 l34 12z" fill="#ffd97a"/><circle cx="492" cy="92" r="17" fill="none" stroke="#ffd97a" stroke-width="4"/><circle cx="492" cy="92" r="5" fill="#fff2c8"/></svg><b>ECHO ×${Math.round(LAMP_POSITIONS[S.lampPosition].echoMult * 100)}%</b></div>
    <div class="echo-queue"><h4>SHADOW ECHO QUEUE</h4>${echoes}${hoverProj}<button class="btn kelir" data-act="kelir" ${S.kelirUsed || !S.echoQueue.length ? 'disabled' : ''} title="Once per battle: fire every queued echo right now instead of next turn">🪞 KELIR BALIK${S.kelirUsed ? ' · spent' : S.echoQueue.length ? ` — fire ${S.echoQueue.length} echoes NOW` : ' — no shadows'}</button><button class="btn bayang" data-act="bayang" ${S.bayangUsed || !S.echoQueue.length ? 'disabled' : ''} title="Once per battle: copy your strongest queued shadow so it echoes twice">👥 BAYANG GANDA${S.bayangUsed ? ' · spent' : twinBest ? ` — twin ${esc(twinBest.name)}` : ' — no shadows'}</button><button class="btn padam" data-act="padam" ${S.padamUsed || !S.echoQueue.length ? 'disabled' : ''} title="Once per battle: burn every queued shadow for +6 block, heal 2 and +1 oil each">🌑 PADAM LAMPU${S.padamUsed ? ' · spent' : S.echoQueue.length ? ` — burn ${S.echoQueue.length} = +${PADAM_BLOCK * S.echoQueue.length} blk, +${2 * S.echoQueue.length} HP, +${S.echoQueue.length} oil` : ' — no shadows'}</button><button class="btn sembunyi" data-act="sembunyi" ${S.sembunyiUsed || !S.echoQueue.length || S.echoHeld ? 'disabled' : ''} title="Once per battle: hold every queued shadow one extra turn; each gains +1 strength">🌘 SEMBUNYI BAYANG${S.sembunyiUsed ? (S.echoHeld ? ' · hidden +1' : ' · spent') : S.echoQueue.length ? ` — hold ${S.echoQueue.length}, +1 strength` : ' — no shadows'}</button><button class="btn bangkit" data-act="bangkit" ${S.bangkitUsed || !bangkitBest ? 'disabled' : ''} title="Once per battle: raise your strongest discarded card into hand at 0 oil; it exhausts after play">🪦 BANGKIT BAYANG${S.bangkitUsed ? ' · spent' : bangkitBest ? ` — raise ${esc(bangkitBest.name)} free` : ' — discard empty'}</button></div>
    <div class="foes">${S.currentFoes.map((f, i) => foeHTML(f, i, i === (S.aim ?? 0) ? proj.dmg : 0)).join('')}</div>
  </div>
  <div class="battle-bar">
    <div class="piles"><span>Draw ${S.drawPile.length}</span><span>Discard ${S.discardPile.length}</span><span>Exhaust ${S.exhaustPile.length}</span>
    <span>${S.jamu.map((j, i) => `<button class="btn small" data-act="jamu" data-arg="${i}" title="${esc(j.desc)}">${esc(j.name)}</button>`).join(' ')}</span></div>
    <span class="finale-wrap"><button class="btn bayar" data-act="bayar" ${S.bayarUsed || (S.gold||0) < BAYAR_GOLD ? 'disabled' : '' } title="Once per battle: pay 30 gold for 12 damage to every foe and draw 1">🪙 Bayar Lakon${S.bayarUsed ? ' · spent' : (S.gold||0) >= BAYAR_GOLD ? ` — ${BAYAR_GOLD}g → ${BAYAR_DMG} AoE` : ` — need ${BAYAR_GOLD}g`}</button></span>
    <span class="finale-wrap"><button class="btn pecah" data-act="pecah" ${S.pecahUsed || (S.block||0) < 3 ? 'disabled' : '' } title="Once per battle: shatter the kelir — all your block becomes damage to every foe, block gone">💥 Pecah Kelir${S.pecahUsed ? ' · spent' : (S.block||0) >= 3 ? ` — ${S.block} block → ${S.block} AoE` : ' — need 3+ block'}</button></span>
    <span class="finale-wrap"><button class="btn simpan" data-act="simpan" ${S.simpanUsed || S.hand.length < 2 ? 'disabled' : '' } title="Once per battle: keep your whole hand at end of turn; next turn draw only back up to five">✋ Simpan Wayang${S.simpanUsed ? (S.simpanArmed ? ' · hand kept' : ' · spent') : ` — retain ${S.hand.length}`}</button></span>
    <span class="finale-wrap"><button class="btn utang" data-act="utang" ${S.utangUsed ? 'disabled' : '' } title="Once per battle: borrow +2 lamp oil now, repay -2 oil next turn">🏮 Utang Lampu${S.utangUsed ? (S.oilDebt ? ` · debt −${S.oilDebt} next turn` : ' · spent') : ' +2 oil, −2 next'}</button></span>
    <span class="finale-wrap"><button class="btn cermin" data-act="cermin" ${S.cerminUsed || !incomingIntent(S) ? 'disabled' : ''} title="Once per act: half the incoming attack becomes block, half reflects back">🔮 Cermin Kelir${S.cerminUsed ? (S.mirrorArmed ? ' · mirror set' : ' · spent') : incomingIntent(S) ? ` — mirror ${incomingIntent(S)}` : ' — no attack'}</button></span>
    <span class="finale-wrap"><button class="btn tunda" data-act="tunda" ${S.tundaUsed ? 'disabled' : ''} title="Once per battle: every foe skips its intent at the end of this turn">⏳ Tunda Lakon${S.tundaUsed ? (S.foeDelayed ? ' · foes held' : ' · spent') : ' — skip intent'}</button></span>
    <span class="finale-wrap"><button class="btn tukar" data-act="tukar" ${S.tukarUsed || S.hand.length < 2 ? 'disabled' : ''} title="Once per battle: discard your whole hand and draw that many +1">🎭 Tukar Lakon${S.tukarUsed ? ' · spent' : ` — redraw ${S.hand.length}+1`}</button></span>
    <span class="finale-wrap"><button class="btn tumbal" data-act="tumbal" ${S.tumbalUsed || S.hp <= TUMBAL_HP ? 'disabled' : ''} title="Once per battle: burn ${TUMBAL_HP} HP for +2 oil, draw 1, +1 saron charge">🪔 Tumbal Lampu −${TUMBAL_HP} HP${S.tumbalUsed ? ' · spent' : ' = +2 oil, charge'}</button></span>
    <span class="finale-wrap"><button class="btn serap" data-act="serap" ${S.serapUsed || serapStacks(S) < SERAP_MIN ? 'disabled' : '' } title="Once per battle: absorb every burn/vuln stack on foes — heal ${SERAP_HEAL} HP and gain ${SERAP_BLOCK} block per stack, debuffs gone">🧲 Serap Bara${S.serapUsed ? ' · spent' : serapStacks(S) >= SERAP_MIN ? ` — ${serapStacks(S)} status → +${SERAP_HEAL*serapStacks(S)}HP +${SERAP_BLOCK*serapStacks(S)}blk` : ` — need ${SERAP_MIN}+ status`}</button></span>
    <span class="finale-wrap"><button class="btn redam" data-act="redam" ${S.redamUsed || (S.crescendo||0) < 1 ? 'disabled' : ''} title="Once per battle: spend 1 saron charge to heal ${REDAM_HEAL} HP and gain ${REDAM_BLOCK} block instead of ringing the Finale">🔕 Redam Gong${S.redamUsed ? ' · spent' : (S.crescendo||0) >= 1 ? ` −1🔔 +${REDAM_HEAL}HP +${REDAM_BLOCK}blk` : ' — no charge'}</button></span>
    <span class="finale-wrap"><button class="btn finale ${(S.crescendo||0)>=FINALE_COST?'ready':''}" data-act="finale" ${(S.crescendo||0)>=FINALE_COST?'':'disabled'}>🔔 Saron Finale ${'●'.repeat(S.crescendo||0)}${'○'.repeat(3-(S.crescendo||0))} · ${FINALE_DMG} AoE+burn</button></span>
    <button class="btn primary" data-act="endturn" style="font-size:20px;padding:14px 34px">End Turn ⏎</button>
  </div>
  <div class="hand">${S.hand.map((c, i) => cardHTML(c, i)).join('') || '<p style="font-size:18px">Hand empty — end the turn and let the shadows strike.</p>'}</div>`, S.act);
  bind();
  stage.querySelectorAll('[data-card]').forEach((el) => {
    el.addEventListener('click', () => playFromHand(+el.dataset.card));
    el.addEventListener('mouseenter', () => { hoverCard = S.hand[+el.dataset.card]; renderBattle(); });
  });
  stage.querySelectorAll('[data-foe]').forEach((el) => el.addEventListener('click', () => { S.aim = +el.dataset.foe; logMsg = `Aiming at ${S.currentFoes[S.aim].name}`; renderBattle(); }));
}
function playFromHand(i) {
  const card = S.hand[i]; if (!card) return;
  const before = S.currentFoes.map((f) => f.hp);
  const res = playCard(S, rng, i, S.aim ?? 0);
  if (!res.ok) { logMsg = 'Not enough lamp oil.'; renderBattle(); return; }
  sfx(card.type === 'attack' ? 'hit' : 'card');
  logMsg = res.beat ? `♪ Gamelan Beat! +1 oil, draw 1, saron charge ${S.crescendo}/3.` : `${card.name} — its shadow echoes next turn.`;
  hoverCard = null; save();
  if (S.currentFoes.every((f) => !f.alive || f.hp <= 0)) { finishBattle(); return; }
  renderBattle();
  S.currentFoes.forEach((f, fi) => { const lost = before[fi] - f.hp; if (lost > 0) floatDmg(fi, lost); });
}
function floatDmg(foeIdx, n) {
  const el = stage.querySelectorAll('.foe')[foeIdx]; if (!el) return;
  el.classList.add('shake');
  const d = document.createElement('div'); d.className = 'dmg-float'; d.textContent = `-${n}`;
  d.style.left = '60px'; d.style.top = '40px'; el.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}
function doFinale() {
  const before = S.currentFoes.map((f) => f.hp);
  const res = useFinale(S, rng);
  if (!res.ok) { logMsg = 'Saron not charged — strike a Gamelan Beat first.'; renderBattle(); return; }
  sfx('hit'); bannerMsg = '🔔 SARON FINALE';
  logMsg = `Saron Finale rings: ${res.dmg} damage + burn to ${res.targets} foe(s).`;
  save();
  if (S.currentFoes.every((f) => !f.alive || f.hp <= 0)) { finishBattle(); return; }
  renderBattle();
  S.currentFoes.forEach((f, fi) => { const lost = before[fi] - f.hp; if (lost > 0) floatDmg(fi, lost); });
}
function doTumbal() {
  const res = useTumbal(S, rng);
  if (!res.ok) { logMsg = res.reason === 'too weak' ? 'Too weak to feed the lamp.' : 'Tumbal already spent this battle.'; renderBattle(); return; }
  sfx('lamp'); bannerMsg = '🪔 TUMBAL LAMPU';
  logMsg = `You burn ${TUMBAL_HP} HP: oil ${res.oil}, draw 1, saron charge ${res.charge}/3.`;
  save(); renderBattle();
}
function doKelir() {
  const before = S.currentFoes.map((f) => f.hp);
  const res = useKelirBalik(S, rng);
  if (!res.ok) { logMsg = res.reason === 'no shadows' ? 'No shadows queued to flip.' : 'Kelir Balik already spent this battle.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '🪞 KELIR BALIK';
  logMsg = `The screen flips: ${res.fired} shadow(s) strike now, not next turn.`;
  save();
  if (S.currentFoes.every((f) => !f.alive || f.hp <= 0)) { finishBattle(); return; }
  renderBattle();
  S.currentFoes.forEach((f, fi) => { const lost = before[fi] - f.hp; if (lost > 0) floatDmg(fi, lost); });
}
function doBayang() {
  const res = useBayangGanda(S);
  if (!res.ok) { logMsg = res.reason === 'no shadows' ? 'No shadow to twin yet.' : 'Bayang Ganda already spent this battle.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '👥 BAYANG GANDA';
  logMsg = `The lamp splits: ${res.copied} will echo twice (${res.queued} shadows queued).`;
  save(); renderBattle();
}
function doPadam() {
  const res = usePadamLampu(S);
  if (!res.ok) { logMsg = res.reason === 'no shadows' ? 'No shadows to burn.' : 'Padam Lampu already spent this battle.'; renderBattle(); return; }
  sfx('lamp'); bannerMsg = '🌑 PADAM LAMPU';
  logMsg = `The lamp goes dark: ${res.burned} shadow(s) burned for block ${res.block} and oil ${res.oil}.`;
  save(); renderBattle();
}
function doTukar() {
  const res = useTukarLakon(S, rng);
  if (!res.ok) { logMsg = res.reason === 'hand too small' ? 'Hand too small to swap the scene.' : 'Tukar Lakon already spent this battle.'; renderBattle(); return; }
  sfx('card'); bannerMsg = '🎭 TUKAR LAKON'; hoverCard = null;
  logMsg = `The scene swaps: ${res.thrown} card(s) discarded, ${res.drawn} drawn.`;
  save(); renderBattle();
}
function doSembunyi() {
  const res = useSembunyiBayang(S);
  if (!res.ok) { logMsg = res.reason === 'no shadows' ? 'No shadows to hide yet.' : 'Sembunyi Bayang already spent this battle.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '🌘 SEMBUNYI BAYANG';
  logMsg = `${res.hidden} shadow(s) hide behind the kelir — they strike a turn later, +1 strength each.`;
  save(); renderBattle();
}
function doBangkit() {
  const res = useBangkitBayang(S);
  if (!res.ok) { logMsg = res.reason === 'no discard' ? 'Discard is empty — nothing to raise.' : 'Bangkit Bayang already spent this battle.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '🪦 BANGKIT BAYANG';
  logMsg = `${res.raised} rises from the discard at 0 oil — it exhausts after you play it.`;
  save(); renderBattle();
}
function doTunda() {
  const res = useTundaLakon(S);
  if (!res.ok) { logMsg = res.reason === 'no foes' ? 'No foes left to hold.' : 'Tunda Lakon already spent this battle.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '⏳ TUNDA LAKON';
  logMsg = `The puppets freeze: ${res.delayed} foe(s) skip their intent this turn — your shadows still echo at dawn.`;
  save(); renderBattle();
}
function doCermin() {
  const res = useCerminKelir(S);
  if (!res.ok) { logMsg = res.reason === 'no attack intent' ? 'No attack intent to mirror this turn.' : 'Cermin Kelir already spent this act.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '🔮 CERMIN KELIR';
  logMsg = `The mirror tilts: ${res.incoming} incoming splits: half block, half reflects into the attacker.`;
  save(); renderBattle();
}
function doUtang() {
  const res = useUtangLampu(S);
  if (!res.ok) { logMsg = 'Utang Lampu already spent this battle.'; renderBattle(); return; }
  sfx('lamp'); bannerMsg = '🏮 UTANG LAMPU';
  logMsg = `You borrow ${UTANG_OIL} oil (now ${res.oil}) — next turn starts at −${res.debt} oil.`;
  save(); renderBattle();
}
function doSimpan() {
  const res = useSimpanWayang(S);
  if (!res.ok) { logMsg = 'Simpan Wayang already spent this battle.'; renderBattle(); return; }
  sfx('lamp'); bannerMsg = '✋ SIMPAN WAYANG';
  logMsg = `The puppets hold still: ${res.retained} cards stay in hand; next turn draws only back up to five.`;
  save(); renderBattle();
}
function doPecah() {
  const res = usePecahKelir(S, rng);
  if (!res.ok) { logMsg = res.reason === 'block too small' ? 'Pecah Kelir needs 3+ block to shatter.' : 'Pecah Kelir already spent this battle.'; renderBattle(); return; }
  sfx('echo'); bannerMsg = '💥 PECAH KELIR';
  logMsg = `The screen shatters: ${res.dmg} block becomes ${res.dmg} damage to every foe — your shield is gone.`;
  save(); renderBattle();
}
function doBayar() {
  const res = useBayarLakon(S, rng);
  if (!res.ok) { logMsg = res.reason === 'gold too small' ? `Bayar Lakon needs ${BAYAR_GOLD} gold.` : 'Bayar Lakon already spent this battle.'; renderBattle(); return; }
  sfx('coin'); bannerMsg = '🪙 BAYAR LAKON';
  logMsg = `Gold rains on the kelir: ${BAYAR_GOLD}g becomes ${res.dmg} damage to every foe, draw 1. Purse: ${res.gold}g.`;
  save(); renderBattle();
}
function doRedam() {
  const res = useRedamGong(S);
  if (!res.ok) { logMsg = res.reason === 'no charge' ? 'Redam Gong needs a saron charge — strike a Gamelan Beat first.' : 'Redam Gong already spent this battle.'; renderBattle(); return; }
  sfx('lamp'); bannerMsg = '🔕 REDAM GONG';
  logMsg = `A palm muffles the saron: heal ${res.healed}, block ${res.block}, charge ${res.charge}/3 — survival instead of the Finale.`;
  save(); renderBattle();
}
function doSerap() {
  const res = useSerapBara(S);
  if (!res.ok) { logMsg = res.reason === 'too few stacks' ? `Serap Bara needs ${SERAP_MIN}+ burn/vuln stacks on foes.` : 'Serap Bara already spent this battle.'; renderBattle(); return; }
  sfx('lamp'); bannerMsg = '🧲 SERAP BARA';
  logMsg = `Embers drawn into the lamp: ${res.stacks} stacks absorbed, heal ${res.healed}, block ${res.block} — the foes stand cleansed.`;
  save(); renderBattle();
}
function doEndTurn() {
  const echoCount = S.echoQueue.length;
  endTurn(S, rng);
  if (echoCount) sfx('echo');
  save();
  if (S.status === 'gameover') { sfx('lose'); render(); return; }
  if (S.status === 'reward') { finishBattle(true); return; }
  logMsg = echoCount ? 'Shadows struck at dawn of the turn.' : '';
  renderBattle();
}
function finishBattle(fromEnd = false) {
  if (!fromEnd) {
    S.status = 'reward'; S.stats.battlesWon++;
    const pool = CARD_POOL.filter((c) => !c.upgraded);
    S.rewardChoices = [...rng.shuffle(pool).slice(0, 3), { id: 'skip', name: 'Skip', type: 'skip' }];
  }
  S.gold += 18 + S.act * 6; S.hp = Math.min(S.maxHp, S.hp + 12); sfx('coin');
  screen = 'reward'; save(); render();
}
function renderVerse() {
  setMood('menu');
  frame(`${topbar()}<div class="panel verse-panel">${gununganSVG('reward-gunungan')}<h2>🎵 The Sinden Sings — Act ${S.act + 1}</h2>
  <p>Choose the kidung that carries this act. Api feeds attack turns, Banyu feeds echo turns, Angin feeds Beat turns — draft around the song you pick.</p>
  <div class="choice-row">${VERSES.map((v) => `<div class="verse-card" data-act="verse" data-arg="${v.id}"><div class="verse-icon">${v.icon}</div><h3>${esc(v.name)}</h3><p>${esc(v.desc)}</p><button class="btn primary">Sing ${esc(v.name.split(' ')[1])}</button></div>`).join('')}</div></div>`, S.act);
  bind();
}
function renderReward() {
  const choices = (S.rewardChoices || []).filter((c) => c.id !== 'skip');
  const wonPusaka = PUSAKA_POOL.find((p) => p.id === S.pusaka[S.pusaka.length - 1]);
  const wonName = wonPusaka ? wonPusaka.name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\bon /, 'of ') : '';
  frame(`${topbar()}<div class="panel reward-panel"><div class="reward-flank left">${puppetSVG({ hero: true, family: DALANGS.findIndex((d) => d.id === S.dalangId) })}</div><div class="reward-flank right">${puppetSVG({ hero: true, ghost: true, family: DALANGS.findIndex((d) => d.id === S.dalangId) })}</div>${gununganSVG('reward-gunungan')}<h2>Victory — Draft a Card</h2>
  <p>The kelir dims. Choose one puppet for your deck, or skip for +15 gold.</p>
  <div class="reward-strip"><span class="pill">Boss felled · Act ${S.act + 1}</span><span class="pill">Gold <b>${S.gold}</b></span><span class="pill">Pusaka <b>${S.pusaka.length}</b></span><span class="pill">Deck <b>${S.deck.length} → ${S.deck.length + 1}</b></span><span class="pill pusaka-won">✦ Pusaka won${wonName ? `: ${esc(wonName)}` : ''}</span></div>
  <div class="choice-row">${choices.map((c, i) => `<div data-reward="${i}" class="draft-wrap" style="cursor:pointer">${cardHTML(c)}<div class="synergy">${c.type === 'power' ? '◆ ECHO ENGINE' : (()=>{const n=S.deck.filter(id=>{const d=CARD_POOL.find(x=>x.id===id);return d&&d.aliran===c.aliran}).length;return '♪ '+(n?c.aliran.toUpperCase()+' ×'+n+' in deck':'adds '+c.aliran.toUpperCase()+' to Beat')})()}</div></div>`).join('')}</div>
  <div class="choice-row"><button class="btn" data-act="reward" data-arg="3">Skip (+15 gold)</button></div></div>`, S.act);
  bind();
  stage.querySelectorAll('[data-reward]').forEach((el) => el.addEventListener('click', () => pickReward(+el.dataset.reward)));
}
function pickReward(i) {
  const pick = (S.rewardChoices || [])[i];
  if (pick && pick.id !== 'skip') { S.deck.push(pick.id); logMsg = `${pick.name} joins the deck (${S.deck.length} cards).`; }
  else { S.gold += 15; logMsg = 'Skipped the draft.'; }
  S.rewardChoices = null; advance();
}

function actNodes() { return S.map.filter((n) => n.act === S.act); }
function availableNodes() {
  const nodes = actNodes();
  if (!S.nodeId) return nodes.filter((n) => n.floor === 0);
  const cur = nodes.find((n) => n.id === S.nodeId);
  if (!cur) return nodes.filter((n) => n.floor === 0);
  return nodes.filter((n) => cur.links.includes(n.id));
}
function renderMap() {
  setMood('menu');
  const nodes = actNodes(), avail = new Set(availableNodes().map((n) => n.id));
  const pos = (n) => ({ x: 90 + n.floor * 76, y: 92 + n.pos * 118 + (n.floor % 2) * 26 });
  let lines = '';
  for (const n of nodes) for (const lid of n.links) {
    const t = nodes.find((x) => x.id === lid); if (!t) continue;
    const a = pos(n), b = pos(t);
    const hot = (n.id === S.nodeId && avail.has(lid)) || (n.visited && t.visited);
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#35c9a7' : '#8a5a2a66'}" stroke-width="${hot ? 5 : 2}" ${hot ? 'style="filter:drop-shadow(0 0 5px #35c9a7)"' : ''}/>`;
  }
  const nodeHTML = nodes.map((n) => {
    const p = pos(n), idx = S.map.indexOf(n);
    const cls = (n.id === S.nodeId ? 'current ' : '') + (n.visited ? 'done' : avail.has(n.id) ? 'avail' : '');
    return `<div class="map-node type-${n.type} ${cls} ${n.type === 'boss' ? 'boss' : ''}" style="left:${p.x}px;top:${p.y}px" ${avail.has(n.id) ? `data-act="node" data-arg="${idx}"` : ''} title="${n.type}">${NODE_ICON[n.type]}${avail.has(n.id)?`<span class="node-label">${n.type.toUpperCase()}</span>`:''}${n.id === S.nodeId ? '<span class="you-pin">YOU</span>' : ''}</div>`;
  }).join('');
  frame(`${topbar(`<span class="pill">180 rooms · Act ${S.act + 1} of 3</span>`)}
  <h2 style="text-align:center;font-size:30px;margin-top:4px">Kelir Map — Act ${S.act + 1}: ${['The Village Screen', 'The River of Shadows', 'The Last Lamp'][S.act]}</h2>
  <div class="act-progress"><span>Act ${S.act + 1} of 3</span><i><b style="width:${Math.round(((S.floor + 1) / 15) * 100)}%"></b></i><span>Floor ${S.floor + 1}/15 · boss gate ahead</span></div><div class="map-wrap">${gununganSVG('map-gunungan')}<svg class="map-svg" viewBox="0 0 1192 520" preserveAspectRatio="none">${lines}</svg>${nodeHTML}
  <div class="boss-gate-panel"><b>♛</b><span>BOSS<br>GATE</span><small>Act ${S.act + 1} finale</small><em>3 phases</em><em>floor 15</em></div>
  <div class="map-edge start">START</div><div class="map-edge gate">BOSS GATE</div>
  <div class="map-legend">⚔ battle · ★ elite · ◉ shop · ☾ rest · ? event · ♛ boss gate</div></div>`, S.act);
  bind();
}
function enterNode(idx) {
  const node = S.map[idx]; if (!node) return;
  node.visited = true; S.nodeId = node.id; S.floor = node.floor; S.aim = 0;
  if (node.type === 'shop') { screen = 'shop'; makeShop(); }
  else if (node.type === 'rest') screen = 'rest';
  else if (node.type === 'event') { screen = 'event'; S.currentEvent = EVENT_POOL[rng.int(0, EVENT_POOL.length - 1)]; }
  else {
    let foeIds;
    if (node.type === 'boss') { foeIds = [node.bossId]; sfx('gong'); bannerMsg = 'BOSS GATE'; }
    else {
      const pool = FOE_POOL.filter((f) => f.act === S.act && (node.type === 'elite' ? f.elite : !f.elite));
      const count = node.type === 'elite' ? 1 : (S.floor > 6 ? 3 : 2);
      foeIds = Array.from({ length: count }, () => pool[rng.int(0, pool.length - 1)].id);
    }
    initBattle(S, rng, foeIds, node.type === 'boss');
    // ascension + act scaling
    const scale = 1 + S.ascension * 0.06 + S.act * 0.12;
    S.currentFoes.forEach((f) => { f.maxHp = Math.ceil(f.maxHp * scale); f.hp = f.maxHp; });
    screen = 'battle'; logMsg = node.type === 'boss' ? 'The boss gate closes behind you.' : 'Shadows gather on the kelir.';
  }
  save(); render();
}
function advance() {
  const cur = S.map.find((n) => n.id === S.nodeId);
  if (cur && cur.type === 'boss') {
    if (S.act >= 2 || S.mode === 'bossrush') { S.status = 'victory'; S.result = 'win'; sfx('win'); }
    else { S.act++; S.floor = 0; S.nodeId = null; S.verse = null; S.hp = Math.min(S.maxHp, S.hp + 20); logMsg = `Act ${S.act + 1} begins — choose a new verse.`; screen = 'verse'; save(); render(); return; }
  }
  if (S.mode === 'endless' && S.status === 'victory') { S.status = 'map'; S.act = 0; S.nodeId = null; }
  screen = 'map'; save(); render();
}
function makeShop() {
  const cards = rng.shuffle(CARD_POOL.filter((c) => !c.upgraded)).slice(0, 4);
  S.shop = {
    cards: cards.map((c) => ({ kind: 'card', id: c.id, name: c.name, desc: c.desc, price: 45 + c.cost * 15 })),
    pusaka: rng.shuffle(PUSAKA_POOL).slice(0, 2).map((p) => ({ kind: 'pusaka', id: p.id, name: p.name, desc: p.desc, price: 90 })),
    jamu: rng.shuffle(JAMU_POOL).slice(0, 2).map((j) => ({ kind: 'jamu', id: j.id, name: j.name, desc: j.desc, price: 35 })),
  };
}
function renderShop() {
  const items = [...S.shop.cards, ...S.shop.pusaka, ...S.shop.jamu];
  frame(`${topbar()}<div class="panel" style="max-width:980px"><h2>Pasar Bayangan — Shadow Market</h2>
  <p>Gold ${S.gold}. Cards, pusaka relics and jamu tonics, carved fresh tonight.</p>
  <div class="shop-grid">${items.map((it, i) => `<div class="mini"><h4>${esc(it.name)}</h4><p>${esc(it.desc)}</p>
    <button class="btn small" data-act="shop-buy" data-arg="${i}" ${S.gold < it.price || it.sold ? 'disabled' : ''}>${it.sold ? 'Sold' : `Buy ${it.price}g`}</button></div>`).join('')}</div>
  <div class="choice-row"><button class="btn primary" data-act="shop-leave">Leave Market</button></div></div>`, S.act);
  bind();
}
function shopBuy(i) {
  const items = [...S.shop.cards, ...S.shop.pusaka, ...S.shop.jamu];
  const it = items[+i]; if (!it || it.sold || S.gold < it.price) return;
  S.gold -= it.price; it.sold = true; sfx('coin');
  if (it.kind === 'card') S.deck.push(it.id);
  else if (it.kind === 'pusaka') S.pusaka.push(it.id);
  else S.jamu.push(JAMU_POOL.find((j) => j.id === it.id));
  logMsg = `Bought ${it.name}.`; save(); renderShop();
}
function renderRest() {
  frame(`${topbar()}<div class="panel"><h2>Rest by the Lamp</h2>
  <p>The dalang trims the wick. Heal ${Math.ceil(S.maxHp * 0.3)} HP, or Tempa-forge one card into its stronger form (768 forms in the pool).</p>
  <div class="choice-row"><button class="btn primary" data-act="rest-heal">Rest & Heal</button>
  <button class="btn" data-act="rest-tempa">Tempa Upgrade</button>
  <button class="btn" data-act="rest-leave">Move On</button></div></div>`, S.act);
  bind();
}
function tempa() {
  const idx = S.deck.findIndex((id) => { const c = CARD_POOL.find((x) => x.id === id); return c && !c.upgraded; });
  if (idx < 0) { logMsg = 'Every card already forged.'; renderRest(); return; }
  const base = CARD_POOL.find((c) => c.id === S.deck[idx]);
  const up = CARD_POOL.find((c) => c.upgraded && c.name.startsWith(base.name));
  if (up) { S.deck[idx] = up.id; logMsg = `Tempa: ${base.name} → ${up.name}`; }
  else logMsg = 'The forge finds no stronger form.';
  advance();
}
function renderEvent() {
  const ev = S.currentEvent || EVENT_POOL[0];
  frame(`${topbar()}<div class="panel"><h2>${esc(ev.title)}</h2><p>${esc(ev.body)}</p>
  <p style="margin-top:10px">Cost: ${ev.cost.hp || 0} HP, ${ev.cost.gold || 0} gold · Reward: ${esc(JSON.stringify(ev.reward))}</p>
  <div class="choice-row"><button class="btn primary" data-act="event-choice" data-arg="0">Accept the tale</button>
  <button class="btn" data-act="event-choice" data-arg="1">Walk past the screen</button></div></div>`, S.act);
  bind();
}
function eventChoice(i) {
  const ev = S.currentEvent;
  if (i === 0 && ev) {
    S.hp = Math.max(1, S.hp - (ev.cost.hp || 0)); S.gold = Math.max(0, S.gold - (ev.cost.gold || 0));
    if (ev.reward.heal) S.hp = Math.min(S.maxHp, S.hp + ev.reward.heal);
    if (ev.reward.gold) S.gold += ev.reward.gold;
    if (ev.reward.card) S.deck.push(CARD_POOL[rng.int(0, 383)].id);
    logMsg = 'The tale leaves its mark.';
  } else logMsg = 'You walk past.';
  advance();
}
function useJamu(i) {
  const j = S.jamu[i]; if (!j) return;
  S.jamu.splice(i, 1);
  if (j.effect === 'heal') S.hp = Math.min(S.maxHp, S.hp + 6 * j.tier);
  else if (j.effect === 'block') S.block = (S.block || 0) + 5 * j.tier;
  else if (j.effect === 'energy') S.lampOil = Math.min(S.lampMax + 1, S.lampOil + j.tier);
  else S.hp = Math.min(S.maxHp, S.hp + 3 * j.tier);
  logMsg = `Drank ${j.name}.`; sfx('card'); save(); renderBattle();
}
function renderEnd() {
  const win = S.status === 'victory';
  frame(`<div class="panel" style="margin-top:70px"><h2>${win ? '☀ The Last Shadow Dances' : '☾ The Lamp Goes Out'}</h2>
  <p>${win ? 'Three acts crossed, the final boss gate behind you. The kelir glows.' : 'The shadows fold the screen. The dalang will light the lamp again.'}</p>
  <div class="stats-grid">
    <span>Battles won</span><b>${S.stats.battlesWon}</b>
    <span>Cards played</span><b>${S.stats.cardsPlayed}</b>
    <span>Damage dealt</span><b>${S.stats.damageDealt}</b>
    <span>Damage taken</span><b>${S.stats.damageTaken}</b>
    <span>Deck size</span><b>${S.deck.length}</b>
    <span>Seed</span><b>${S.seed}</b>
  </div>
  <div class="choice-row"><button class="btn primary" data-act="menu">Back to Menu</button></div></div>`, S.act);
  localStorage.removeItem('dalang-save'); bind();
}
function renderCodex() {
  const tabs = [['cards', 'Cards 384'], ['pusaka', 'Pusaka 160'], ['foes', 'Foes 120'], ['bosses', 'Bosses 15'], ['events', 'Events 90'], ['jamu', 'Jamu 48']];
  let items = '';
  const q = codexQ.toLowerCase();
  if (codexTab === 'cards') {
    const list = CARD_POOL.filter((c) => !c.upgraded && c.name.toLowerCase().includes(q)).slice(0, 60);
    items = list.map((c) => cardHTML(c)).join('');
  } else if (codexTab === 'pusaka') items = PUSAKA_POOL.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 60).map((p) => `<div class="mini"><h4>${esc(p.name)}</h4><p>${esc(p.bahan)} · ${esc(p.trigger)}</p><p>${esc(p.desc)}</p></div>`).join('');
  else if (codexTab === 'foes') items = FOE_POOL.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 60).map((f) => `<div class="mini">${puppetSVG({ family: f.family })}<h4>${esc(f.name)}</h4><p>${familyInfo(f.family).name} · ${f.maxHp} HP${f.elite ? ' · ELITE' : ''}</p></div>`).join('');
  else if (codexTab === 'bosses') items = BOSS_POOL.map((b) => `<div class="mini">${puppetSVG({ family: 6 })}<h4>${esc(b.name)}</h4><p>Act ${b.act + 1} · ${b.maxHp} HP · 3 phases</p></div>`).join('');
  else if (codexTab === 'events') items = EVENT_POOL.slice(0, 60).map((e) => `<div class="mini"><h4>${esc(e.title)}</h4><p>${esc(e.body)}</p></div>`).join('');
  else items = JAMU_POOL.map((j) => `<div class="mini"><h4>${esc(j.name)}</h4><p>${esc(j.desc)}</p></div>`).join('');
  frame(`<div class="topbar"><span style="font-size:26px">Codex of the Kelir</span><span class="spacer"></span>
    <input type="search" id="codex-q" placeholder="Search…" value="${esc(codexQ)}">
    <button class="btn small" data-act="menu">Back</button></div>
  <div class="counts"><span class="pill"><b>384</b> cards (768 forms)</span><span class="pill"><b>160</b> pusaka</span><span class="pill"><b>120</b> foes</span><span class="pill"><b>15</b> bosses</span><span class="pill"><b>90</b> events</span><span class="pill"><b>48</b> jamu</span><span class="pill"><b>5</b> dalangs</span><span class="pill"><b>180</b> rooms</span></div>
  <div class="tabs">${tabs.map(([id, label]) => `<button class="btn small ${codexTab === id ? 'primary' : ''}" data-act="tab" data-arg="${id}">${label}</button>`).join('')}</div>
  <div class="grid">${items}</div>`);
  bind();
  const input = $('#codex-q');
  input.addEventListener('input', () => { codexQ = input.value; renderCodex(); const el = $('#codex-q'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
}
function onKey(e) {
  if (screen === 'battle' && S) {
    if (e.key >= '1' && e.key <= '9') playFromHand(+e.key - 1);
    else if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') { e.preventDefault(); doEndTurn(); }
    else if (e.key.toLowerCase() === 'a') act('pos', 'dekat');
    else if (e.key.toLowerCase() === 's') act('pos', 'tengah');
    else if (e.key.toLowerCase() === 'd') act('pos', 'jauh');
  }
  if (e.key.toLowerCase() === 'm') act('mute');
  if (e.key === 'Escape') act('menu');
}
// Deterministic screenshot scenes (?shot=menu|battle|map|codex)
function shotScene(shot) {
  document.addEventListener('keydown', onKey);
  if (shot === 'codex') { screen = 'codex'; renderCodex(); return; }
  if (shot === 'reward') {
    rng = makeRng(20261213); S = createRunState(20261213, 'kresna', 'campaign', 0);
    S.act = 1; S.floor = 8; S.gold = 214; S.pusaka = ['p0', 'p40', 'p80', 'p120'];
    const pick = (aliran, rarity, type) => CARD_POOL.find((c) => !c.upgraded && c.aliran === aliran && c.rarity === rarity && c.type === type)
      || CARD_POOL.find((c) => !c.upgraded && c.aliran === aliran && c.type === type);
    S.rewardChoices = [pick('api', 'legend', 'attack'), pick('bayangan', 'epic', 'power'), pick('bumi', 'rare', 'skill'),
      { id: 'skip', name: 'Skip', type: 'skip' }];
    screen = 'reward'; renderReward(); return;
  }
  if (shot === 'menu') { screen = 'menu'; renderMenu(); return; }
  rng = makeRng(20261213);
  S = createRunState(20261213, 'kresna', 'campaign', 0);
  S.jamu = [JAMU_POOL[0], JAMU_POOL[20]];
  S.pusaka = ['p0', 'p40', 'p80'];
  if (shot === 'map') {
    S.act = 0; S.floor = 6;
    S.map.forEach((n) => { if (n.act === 0 && n.floor < 6 && n.pos === 1) n.visited = true; });
    const cur = S.map.find((n) => n.act === 0 && n.floor === 5 && n.pos === 1);
    cur.visited = true; S.nodeId = cur.id;
    screen = 'map'; renderMap(); return;
  }
  // battle: mid-fight, echo queue filled, lamp forecast visible
  const boss = BOSS_POOL.find((b) => b.act === 1) || BOSS_POOL[0];
  initBattle(S, rng, [boss.id], true);
  // mixed hand for the cover shot: 4 aliran x attack/skill/power, rare->legend
  const pick = (aliran, rarity, type) => CARD_POOL.find((c) => !c.upgraded && c.aliran === aliran && c.rarity === rarity && c.type === type)
    || CARD_POOL.find((c) => !c.upgraded && c.aliran === aliran && c.type === type);
  S.hand = [pick('api', 'legend', 'attack'), pick('bayangan', 'epic', 'power'), pick('bumi', 'rare', 'skill'),
    pick('angin', 'common', 'attack'), pick('api', 'rare', 'skill')].filter(Boolean);
  S.act = 1; S.floor = 8; S.battleTurn = 3; S.hp = 54; S.block = 9; S.lampOil = 3;
  S.lampForecast = ['bright', 'dim', 'bright']; S.lampPosition = 'dekat';
  S.currentFoes[0].hp = Math.ceil(S.currentFoes[0].maxHp * 0.55);
  S.currentFoes[0].statusEffects = [{ s: 'burn', n: 3 }, { s: 'vuln', n: 2 }]; S.currentFoes[0].phase = 2;
  S.currentFoes[0].intents = [{ type: 'attack', value: 12 }, { type: 'defend', value: 10 }, { type: 'buff', value: 6 }, { type: 'attack', value: 16 }];
  S.echoQueue = [
    { name: S.hand[0]?.name || 'Menikam Bayangan', ops: [{ t: 'dmg', n: 9 }], strength: 1 },
    { name: 'Perisai Kelir', ops: [{ t: 'blk', n: 8 }], strength: 1 },
    { name: 'Sabet Api', ops: [{ t: 'dmg', n: 6 }, { t: 'st', s: 'burn', n: 2 }], strength: 1 },
  ];
  S.discardPile = [pick('api', 'rare', 'attack'), pick('bumi', 'common', 'skill')].filter(Boolean);
  S.beatAliran = ['api', 'bayangan']; S.beatDone = false; S.crescendo = 2; S.verse = 'api';
  hoverCard = S.hand[0] || null;
  screen = 'battle'; renderBattle();
}
