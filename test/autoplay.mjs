// DALANG autoplay: pool asserts, 1000 heuristic full runs, determinism, echo projection.
import { assertPools, CARD_POOL, FOE_POOL, DALANGS } from '../game/src/data.js';
import { createRunState, initBattle, playCard, endTurn, playEchoProjection, setLampPosition, useFinale, chooseVerse, VERSES, useTumbal, useKelirBalik, useBayangGanda, echoScore, usePadamLampu, useTukarLakon, useSembunyiBayang, playEchoes, useBangkitBayang, bangkitTarget, useTundaLakon, useCerminKelir, incomingIntent, useUtangLampu, useSimpanWayang, usePecahKelir, useBayarLakon, BAYAR_GOLD, useRedamGong, useSerapBara, serapStacks } from '../game/src/engine.js';
import { makeRng } from '../game/src/random.js';

assertPools();
const base = CARD_POOL.filter((c) => !c.upgraded).length;
const forms = CARD_POOL.length;
console.log(`pools cards=${base} forms=${forms} pusaka=160 foes=120 bosses=15 events=90 jamu=48 map=180`);

function botBattle(S, rng) {
  let guard = 0;
  while (S.status === 'battle' && guard++ < 200) {
    // lamp stance heuristic: dekat when echoes queued, jauh when hand is expensive
    setLampPosition(S, S.echoQueue.length >= 2 ? 'dekat' : 'tengah');
    { const bt = bangkitTarget(S); if (!S.bangkitUsed && bt && echoScore({ ops: bt.ops, strength: 1 }) >= 12 && S.currentFoes.some((f) => f.alive && f.boss)) useBangkitBayang(S); } // raise the finisher vs boss
    let played = true, inner = 0;
    while (played && inner++ < 12) {
      played = false;
      const order = S.hand.map((c, i) => [c, i]).sort((a, b) => (b[0].ops.some((o) => o.t === 'dmg') - a[0].ops.some((o) => o.t === 'dmg')));
      for (const [card, i] of order) {
        if (card.cost <= S.lampOil) {
          const target = S.currentFoes.findIndex((f) => f.alive);
          if (playCard(S, rng, i, target).ok) { played = true; break; }
        }
      }
      if (S.currentFoes.every((f) => !f.alive || f.hp <= 0)) break;
    }
    if (!S.bayangUsed && S.echoQueue.length >= 3 && Math.max(...S.echoQueue.map(echoScore)) >= 6 && S.currentFoes.some((f) => f.alive && (f.boss || f.hp > 25))) useBayangGanda(S); // twin the fattest shadow
    { const proj = playEchoProjection(S); const alive = S.currentFoes.filter((f) => f.alive && f.hp > 0); if (!S.kelirUsed && S.echoQueue.length >= 2 && alive.length && proj.dmg >= Math.min(...alive.map((f) => f.hp)) && (alive.some((f) => f.boss) || S.hp < 30)) useKelirBalik(S, rng); } // flip the screen for the kill
    if (!S.padamUsed && S.hp < 26 && S.echoQueue.length >= 3 && S.currentFoes.some((f) => f.alive && f.boss)) usePadamLampu(S); // snuff the lamp for cover when low
    if (!S.tukarUsed && S.hand.length >= 3 && S.hand.every((c) => c.cost > S.lampOil) && S.currentFoes.some((f) => f.alive && f.boss)) { if (useTukarLakon(S, rng).ok) continue; } // swap a dead hand, play the new one
    { const proj = playEchoProjection(S); const alive = S.currentFoes.filter((f) => f.alive && f.hp > 0); if (!S.sembunyiUsed && !S.echoHeld && S.echoQueue.length >= 3 && alive.some((f) => f.boss) && proj.dmg < Math.min(...alive.map((f) => f.hp)) && S.hp > 35) useSembunyiBayang(S); } // hide a fat queue vs boss, strike harder later
    if (!S.cerminUsed && incomingIntent(S) >= 12 && S.hp < 45 && S.currentFoes.some((f) => f.alive && f.boss)) useCerminKelir(S); // mirror a boss slam back
    { const alive = S.currentFoes.filter((f) => f.alive && f.hp > 0); const incoming = alive.reduce((a, f) => { const it = f.intents[S.battleTurn % f.intents.length]; return a + (it && (it.type === 'attack' || it.type === 'aoe') ? it.value : 0); }, 0); if (!S.tundaUsed && alive.some((f) => f.boss) && incoming >= 10 && S.hp - Math.max(0, incoming - (S.block || 0)) < 40) useTundaLakon(S); } // hold the puppets through a boss intent
    if (!S.utangUsed && S.lampOil === 0 && S.hand.some((c) => c.cost >= 1 && c.cost <= 2) && S.currentFoes.some((f) => f.alive && f.boss)) { if (useUtangLampu(S).ok) continue; } // borrow oil to play on vs boss, repay next turn
    if (!S.simpanUsed && S.hand.length >= 2 && S.hand.some((c) => echoScore({ ops: c.ops, strength: 1 }) >= 16) && S.currentFoes.some((f) => f.alive && f.boss)) useSimpanWayang(S); // keep the unaffordable finisher for next turn vs boss
    if (!S.tumbalUsed && S.hp > 30 && S.lampOil === 0 && S.currentFoes.some((f) => f.boss && f.alive)) useTumbal(S, rng); // burn HP for tempo when starved
    { const alive = S.currentFoes.filter((f) => f.alive && f.hp > 0); if (!S.pecahUsed && (S.block || 0) >= 8 && alive.length && S.block >= Math.min(...alive.map((f) => f.hp + (f.block || 0))) && alive.some((f) => f.boss)) usePecahKelir(S, rng); } // shatter block for the kill vs boss
    { const alive = S.currentFoes.filter((f) => f.alive && f.hp > 0); if (!S.bayarUsed && S.gold >= BAYAR_GOLD && alive.length && 12 >= Math.min(...alive.map((f) => f.hp + (f.block || 0))) && alive.some((f) => f.boss)) useBayarLakon(S, rng); } // pay gold for the kill vs boss
    if (!S.redamUsed && (S.crescendo || 0) === 1 && S.hp < 18 && S.currentFoes.some((f) => f.boss && f.alive)) useRedamGong(S); // muffle the lone charge to survive vs boss
    if (!S.serapUsed && S.hp < 20 && serapStacks(S) >= 4 && S.currentFoes.some((f) => f.boss && f.alive)) useSerapBara(S); // absorb debuffs to survive vs boss
    if ((S.crescendo || 0) >= 2) useFinale(S, rng); // ring the saron when charged
    if (S.currentFoes.every((f) => !f.alive || f.hp <= 0)) { S.status = 'reward'; S.stats.battlesWon++; break; }
    endTurn(S, rng);
  }
  return S.status;
}
function botRun(seed, dalangId) {
  const rng = makeRng(seed);
  const S = createRunState(seed, dalangId, 'campaign', 0);
  chooseVerse(S, VERSES[seed % 3].id);
  let guard = 0;
  while (guard++ < 400) {
    const nodes = S.map.filter((n) => n.act === S.act);
    const floorNodes = nodes.filter((n) => n.floor === S.floor);
    const node = floorNodes[rng.int(0, floorNodes.length - 1)];
    if (node.type === 'rest') S.hp = Math.min(S.maxHp, S.hp + Math.ceil(S.maxHp * 0.3));
    else if (node.type === 'shop' || node.type === 'event') { if (rng.next() > 0.5) S.deck.push(CARD_POOL[rng.int(0, 383)].id); }
    else {
      let foeIds;
      if (node.type === 'boss') foeIds = [node.bossId];
      else {
        const pool = FOE_POOL.filter((f) => f.act === S.act && (node.type === 'elite' ? f.elite : !f.elite));
        const count = node.type === 'elite' ? 1 : (S.floor > 6 ? 3 : 2);
        foeIds = Array.from({ length: count }, () => pool[rng.int(0, pool.length - 1)].id);
      }
      initBattle(S, rng, foeIds, node.type === 'boss');
      const scale = 1 + S.act * 0.12;
      S.currentFoes.forEach((f) => { f.maxHp = Math.ceil(f.maxHp * scale); f.hp = f.maxHp; });
      botBattle(S, rng);
      if (S.hp <= 0 || S.status === 'gameover') return { win: false, act: S.act, floor: S.floor };
      // draft
      const draft = rng.shuffle(CARD_POOL.filter((c) => !c.upgraded)).slice(0, 3);
      draft.sort((a, b) => (b.ops.find((o) => o.t === 'dmg')?.n || 0) - (a.ops.find((o) => o.t === 'dmg')?.n || 0));
      S.deck.push(draft[0].id);
      S.hp = Math.min(S.maxHp, S.hp + 12); // lamp-rest after victory
      S.gold += 20;
    }
    S.floor++;
    if (S.floor >= 15) {
      if (S.act >= 2) return { win: true, act: S.act, floor: S.floor };
      S.act++; S.floor = 0; S.hp = Math.min(S.maxHp, S.hp + 20); chooseVerse(S, VERSES[(seed + S.act) % 3].id);
    }
  }
  return { win: false, act: S.act, floor: S.floor, softlock: true };
}
const t0 = Date.now();
let wins = 0, softlocks = 0;
const perDalang = {};
for (let i = 0; i < 1000; i++) {
  const dal = DALANGS[i % DALANGS.length];
  const r = botRun(100000 + i * 37, dal.id);
  if (r.win) wins++;
  if (r.softlock) softlocks++;
  perDalang[dal.id] = perDalang[dal.id] || { w: 0, n: 0 };
  perDalang[dal.id].n++; if (r.win) perDalang[dal.id].w++;
}
console.log(`autoplay 1000 runs in ${((Date.now() - t0) / 1000).toFixed(1)}s winrate=${(wins / 10).toFixed(1)}% softlocks=${softlocks}`);
for (const [id, v] of Object.entries(perDalang)) console.log(`  ${id}: ${(100 * v.w / v.n).toFixed(1)}% (${v.w}/${v.n})`);
// determinism: same seed twice = same outcome
const a = botRun(424242, 'kresna'), b = botRun(424242, 'kresna');
console.log(`deterministic replay: ${JSON.stringify(a) === JSON.stringify(b) ? 'OK' : 'FAIL'} ${JSON.stringify(a)}`);
// echo projection exactness
{
  const rng = makeRng(7);
  const S = createRunState(7, 'arjuna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.echoQueue = [{ name: 't', ops: [{ t: 'dmg', n: 10 }, { t: 'blk', n: 5 }], strength: 1 }];
  setLampPosition(S, 'dekat');
  const p = playEchoProjection(S);
  console.log(`echo projection dekat: dmg=${p.dmg} blk=${p.blk} expected dmg=9 blk=5 ${p.dmg === 9 && p.blk === 5 ? 'OK' : 'FAIL'}`);
}
if (softlocks > 0) process.exit(1);

// saron finale exactness: 2 charges -> 9 AoE + burn, charge spent; 1 charge -> refused
{
  const rng = makeRng(11);
  const S = createRunState(11, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id, FOE_POOL[1].id], false);
  const hp0 = S.currentFoes.map((f) => f.hp);
  S.crescendo = 1;
  const refused = useFinale(S, rng).ok === false && S.crescendo === 1;
  S.crescendo = 2;
  const r = useFinale(S, rng);
  const dmgOk = S.currentFoes.every((f, i) => hp0[i] - f.hp === 9);
  const burnOk = S.currentFoes.every((f) => f.statusEffects.some((x) => x.s === 'burn' && x.n === 2));
  console.log(`saron finale: refused@1=${refused} ok=${r.ok} dmg9=${dmgOk} burn2=${burnOk} chargeLeft=${S.crescendo} ${refused && r.ok && dmgOk && burnOk && S.crescendo === 0 ? 'OK' : 'FAIL'}`);
  if (!(refused && r.ok && dmgOk && burnOk)) process.exit(1);
}

// sinden verse exactness: api +2 first attack only, banyu heal 2/echo cap 4, angin beat draws 2
{
  const rng = makeRng(23);
  const S = createRunState(23, 'arjuna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  chooseVerse(S, 'api');
  const atk = { id:'t', name:'T', cost:0, type:'attack', aliran:'api', rarity:'common', desc:'', ops:[{t:'dmg',n:5}] };
  S.hand = [atk, atk]; S.lampOil = 3;
  const hp0 = S.currentFoes[0].hp;
  playCard(S, rng, 0, 0); const first = hp0 - S.currentFoes[0].hp;
  const hp1 = S.currentFoes[0].hp;
  playCard(S, rng, 0, 0); const second = hp1 - S.currentFoes[0].hp;
  const apiOk = first === 7 && second === 5;
  // banyu: 4 echoes -> heal capped 6
  chooseVerse(S, 'banyu'); S.hp = 10;
  S.echoQueue = Array.from({length:4},()=>({name:'e',ops:[{t:'blk',n:1}],strength:1}));
  const { playEchoes } = await import('../game/src/engine.js');
  playEchoes(S, rng);
  const banyuOk = S.hp === 14;
  // angin: beat draws 2
  chooseVerse(S, 'angin');
  S.beatAliran = ['api','bumi']; S.beatDone = false; S.lampOil = 3;
  const mk=(al)=>({id:'t'+al,name:'T',cost:0,type:'skill',aliran:al,rarity:'common',desc:'',ops:[{t:'blk',n:1}]});
  S.hand=[mk('angin')]; const hand0=S.hand.length;
  const r=playCard(S,rng,0,0);
  const anginOk = r.beat === true && S.hand.length === hand0 - 1 + 2;
  console.log(`sinden verse: api ${first}/${second}=${apiOk} banyu hp=${S.hp}=${banyuOk} angin beatDraw=${anginOk} ${apiOk&&banyuOk&&anginOk?'OK':'FAIL'}`);
  if (!(apiOk && banyuOk && anginOk)) process.exit(1);
}

// tumbal lampu exactness: -4 HP, +2 oil, draw 1, +1 charge, once per battle, refused at <=4 HP
{
  const rng = makeRng(31);
  const S = createRunState(31, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.hp = 40; S.lampOil = 1; S.crescendo = 0;
  const hand0 = S.hand.length;
  const r = useTumbal(S, rng);
  const ok1 = r.ok && S.hp === 36 && S.lampOil === 3 && S.hand.length === hand0 + 1 && S.crescendo === 1;
  const refused2 = useTumbal(S, rng).ok === false && S.hp === 36;
  S.tumbalUsed = false; S.hp = 4;
  const refusedWeak = useTumbal(S, rng).ok === false && S.hp === 4;
  console.log(`tumbal lampu: hp36/oil3/draw/charge=${ok1} once=${refused2} weakRefused=${refusedWeak} ${ok1&&refused2&&refusedWeak?'OK':'FAIL'}`);
  if (!(ok1 && refused2 && refusedWeak)) process.exit(1);
}

// kelir balik exactness: queue fires now at lamp scale, queue empties, once per battle, empty refused
{
  const rng = makeRng(41);
  const S = createRunState(41, 'arjuna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  setLampPosition(S, 'dekat');
  const emptyRefused = useKelirBalik(S, rng).ok === false && !S.kelirUsed;
  S.echoQueue = [{ name: 't', ops: [{ t: 'dmg', n: 10 }, { t: 'blk', n: 5 }], strength: 1 },
                 { name: 'u', ops: [{ t: 'dmg', n: 10 }], strength: 1 }];
  const hp0 = S.currentFoes[0].hp; S.block = 0;
  const r = useKelirBalik(S, rng);
  const firedOk = r.ok && r.fired === 2 && hp0 - S.currentFoes[0].hp === 18 && S.block === 5 && S.echoQueue.length === 0;
  S.echoQueue = [{ name: 't', ops: [{ t: 'dmg', n: 10 }], strength: 1 }];
  const onceRefused = useKelirBalik(S, rng).ok === false && S.echoQueue.length === 1;
  console.log(`kelir balik: emptyRefused=${emptyRefused} fired2/dmg18/blk5=${firedOk} once=${onceRefused} ${emptyRefused&&firedOk&&onceRefused?'OK':'FAIL'}`);
  if (!(emptyRefused && firedOk && onceRefused)) process.exit(1);
}

// bayang ganda exactness: copies strongest shadow, queue +1, once per battle, empty refused
{
  const rng = makeRng(53);
  const S = createRunState(53, 'arjuna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  const emptyRefused = useBayangGanda(S).ok === false && !S.bayangUsed;
  S.echoQueue = [{ name: 'small', ops: [{ t: 'dmg', n: 4 }], strength: 1 },
                 { name: 'fat', ops: [{ t: 'dmg', n: 9 }, { t: 'st', s: 'burn', n: 2 }], strength: 1 },
                 { name: 'wall', ops: [{ t: 'blk', n: 8 }], strength: 1 }];
  const r = useBayangGanda(S);
  const copyOk = r.ok && r.copied === 'fat' && S.echoQueue.length === 4 && S.echoQueue[3].name === 'fat (twin)' && S.echoQueue[3].ops[0].n === 9;
  const onceRefused = useBayangGanda(S).ok === false && S.echoQueue.length === 4;
  console.log(`bayang ganda: emptyRefused=${emptyRefused} copiedFat/queue4=${copyOk} once=${onceRefused} ${emptyRefused&&copyOk&&onceRefused?'OK':'FAIL'}`);
  if (!(emptyRefused && copyOk && onceRefused)) process.exit(1);
}

// padam lampu exactness: burn queue -> +6 block/+1 oil per shadow, queue empties, once, empty refused
{
  const rng = makeRng(67);
  const S = createRunState(67, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  const emptyRefused = usePadamLampu(S).ok === false && !S.padamUsed;
  S.echoQueue = [{ name: 'a', ops: [{ t: 'dmg', n: 9 }], strength: 1 },
                 { name: 'b', ops: [{ t: 'blk', n: 8 }], strength: 1 },
                 { name: 'c', ops: [{ t: 'dmg', n: 6 }], strength: 1 }];
  S.block = 0; S.lampOil = 1; S.hp = 20;
  const r = usePadamLampu(S);
  const burnOk = r.ok && r.burned === 3 && S.block === 18 && S.lampOil === 4 && S.hp === 26 && S.echoQueue.length === 0;
  S.echoQueue = [{ name: 'a', ops: [{ t: 'dmg', n: 9 }], strength: 1 }];
  const onceRefused = usePadamLampu(S).ok === false && S.echoQueue.length === 1 && S.block === 18;
  console.log(`padam lampu: emptyRefused=${emptyRefused} burned3/blk18/heal6/oil4=${burnOk} once=${onceRefused} ${emptyRefused&&burnOk&&onceRefused?'OK':'FAIL'}`);
  if (!(emptyRefused && burnOk && onceRefused)) process.exit(1);
}

// tukar lakon exactness: throw 3 -> discard +3, draw 4, once, small hand refused
{
  const rng = makeRng(71);
  const S = createRunState(71, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.hand = [CARD_POOL[0]]; S.discardPile = [];
  const smallRefused = useTukarLakon(S, rng).ok === false && !S.tukarUsed && S.hand.length === 1;
  S.hand = [CARD_POOL[0], CARD_POOL[1], CARD_POOL[2]];
  S.drawPile = [CARD_POOL[10], CARD_POOL[11], CARD_POOL[12], CARD_POOL[13], CARD_POOL[14], CARD_POOL[15]];
  const r = useTukarLakon(S, rng);
  const swapOk = r.ok && r.thrown === 3 && S.hand.length === 4 && S.discardPile.length === 3 && S.drawPile.length === 2;
  const onceRefused = useTukarLakon(S, rng).ok === false && S.hand.length === 4;
  console.log(`tukar lakon: smallRefused=${smallRefused} thrown3/draw4/discard3=${swapOk} once=${onceRefused} ${smallRefused&&swapOk&&onceRefused?'OK':'FAIL'}`);
  if (!(smallRefused && swapOk && onceRefused)) process.exit(1);
}

// sembunyi bayang exactness: queue held one turn (+1 strength, no fire), then strikes scaled; once, empty refused; kelir force-fires hidden queue
{
  const rng = makeRng(83);
  const S = createRunState(83, 'arjuna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  setLampPosition(S, 'dekat');
  const emptyRefused = useSembunyiBayang(S).ok === false && !S.sembunyiUsed;
  S.echoQueue = [{ name: 't', ops: [{ t: 'dmg', n: 10 }], strength: 1 },
                 { name: 'u', ops: [{ t: 'dmg', n: 10 }], strength: 1 }];
  const r = useSembunyiBayang(S);
  S.currentFoes[0].hp = 100;
  const hp0 = S.currentFoes[0].hp;
  const heldRes = playEchoes(S, rng);
  const heldOk = r.ok && r.hidden === 2 && heldRes.held === 2 && S.currentFoes[0].hp === hp0 && S.echoQueue.length === 2 && S.echoQueue.every((e) => e.strength === 2) && !S.echoHeld;
  playEchoes(S, rng);
  const strikeOk = hp0 - S.currentFoes[0].hp === 36 && S.echoQueue.length === 0; // ceil(10*2*0.9)=18 each
  const onceRefused = useSembunyiBayang(S).ok === false;
  console.log(`sembunyi bayang: emptyRefused=${emptyRefused} held2/+1str/noFire=${heldOk} strike36=${strikeOk} once=${onceRefused} ${emptyRefused&&heldOk&&strikeOk&&onceRefused?'OK':'FAIL'}`);
  if (!(emptyRefused && heldOk && strikeOk && onceRefused)) process.exit(1);
}

// bangkit bayang exactness: raises strongest discard at 0 oil, exhausts after play, once, empty refused
{
  const rng = makeRng(97);
  const S = createRunState(97, 'arjuna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.discardPile = [];
  const emptyRefused = useBangkitBayang(S).ok === false && !S.bangkitUsed;
  const small = { id:'s', name:'Small', cost:1, type:'attack', aliran:'api', rarity:'common', desc:'', ops:[{t:'dmg',n:4}] };
  const fat = { id:'f', name:'Fat', cost:2, type:'attack', aliran:'api', rarity:'rare', desc:'', ops:[{t:'dmg',n:11}] };
  S.discardPile = [small, fat]; S.hand = []; S.exhaustPile = []; S.lampOil = 0;
  const r = useBangkitBayang(S);
  const raiseOk = r.ok && r.raised === 'Fat' && S.hand.length === 1 && S.hand[0].cost === 0 && S.discardPile.length === 1;
  S.currentFoes[0].hp = 100; const hp0 = S.currentFoes[0].hp;
  const pr = playCard(S, rng, 0, 0);
  const exhaustOk = pr.ok && hp0 - S.currentFoes[0].hp === 11 && S.exhaustPile.length === 1 && S.discardPile.length === 1 && S.hand.length === 0;
  const onceRefused = useBangkitBayang(S).ok === false && S.discardPile.length === 1;
  console.log(`bangkit bayang: emptyRefused=${emptyRefused} raisedFat/free=${raiseOk} dmg11/exhausted=${exhaustOk} once=${onceRefused} ${emptyRefused&&raiseOk&&exhaustOk&&onceRefused?'OK':'FAIL'}`);
  if (!(emptyRefused && raiseOk && exhaustOk && onceRefused)) process.exit(1);
}

// tunda lakon exactness: foes skip intent at end of turn (no damage), flag clears, once, no-foes refused
{
  const rng = makeRng(103);
  const S = createRunState(103, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.currentFoes = [];
  const noFoesRefused = useTundaLakon(S).ok === false && !S.tundaUsed;
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.currentFoes[0].intents = [{ type: 'attack', value: 14 }];
  S.battleTurn = 1; S.hp = 40; S.block = 0; S.hand = []; S.echoQueue = [];
  const r = useTundaLakon(S);
  endTurn(S, rng);
  const heldOk = r.ok && r.delayed === 1 && S.hp === 40 && !S.foeDelayed && S.status === 'battle';
  const onceRefused = useTundaLakon(S).ok === false && !S.foeDelayed;
  // control: same intent without Tunda does land
  S.currentFoes[0].intents = [{ type: 'attack', value: 14 }];
  S.battleTurn = 1; S.hand = []; S.echoQueue = []; S.block = 0;
  const hpBefore = S.hp;
  endTurn(S, rng);
  const controlOk = hpBefore - S.hp === 14;
  console.log(`tunda lakon: noFoesRefused=${noFoesRefused} held/noDmg=${heldOk} once=${onceRefused} controlDmg14=${controlOk} ${noFoesRefused&&heldOk&&onceRefused&&controlOk?'OK':'FAIL'}`);
  if (!(noFoesRefused && heldOk && onceRefused && controlOk)) process.exit(1);
}

// cermin kelir exactness: defend intent refused, attack intent -> block absorbs, half reflects, once
{
  const rng = makeRng(107);
  const S = createRunState(107, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.currentFoes[0].intents = [{ type: 'defend', value: 10 }];
  S.battleTurn = 1;
  const defendRefused = useCerminKelir(S).ok === false && !S.cerminUsed && incomingIntent(S) === 0;
  S.currentFoes[0].intents = [{ type: 'attack', value: 16 }];
  S.hp = 40; S.block = 0; S.hand = []; S.echoQueue = [];
  const foeHp = S.currentFoes[0].hp;
  const r = useCerminKelir(S);
  endTurn(S, rng);
  const mirrorOk = r.ok && r.incoming === 16 && S.hp === 32 && foeHp - S.currentFoes[0].hp === 8 && !S.mirrorArmed;
  const onceRefused = useCerminKelir(S).ok === false;
  console.log(`cermin kelir: defendRefused=${defendRefused} mirror/block/reflect8=${mirrorOk} once=${onceRefused} ${defendRefused&&mirrorOk&&onceRefused?'OK':'FAIL'}`);
  if (!(defendRefused && mirrorOk && onceRefused)) process.exit(1);
}

// utang lampu exactness: +2 oil now, debt -2 next turn start, once per battle
{
  const rng = makeRng(109);
  const S = createRunState(109, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.currentFoes[0].intents = [{ type: 'defend', value: 10 }];
  S.battleTurn = 1; S.hand = []; S.echoQueue = []; S.lampOil = 1;
  S.lampForecast = ['bright', 'bright', 'bright']; S.lampPosition = 'tengah';
  const r = useUtangLampu(S);
  const borrowOk = r.ok && S.lampOil === 3 && S.oilDebt === 2;
  const onceRefused = useUtangLampu(S).ok === false && S.oilDebt === 2;
  endTurn(S, rng); // next turn: bright+tengah base 3, debt -2 -> oil 1, debt cleared
  const repayOk = S.status === 'battle' && S.lampOil === 1 && S.oilDebt === 0;
  console.log(`utang lampu: borrow+2=${borrowOk} once=${onceRefused} repay-2next=${repayOk} ${borrowOk&&onceRefused&&repayOk?'OK':'FAIL'}`);
  if (!(borrowOk && onceRefused && repayOk)) process.exit(1);
}

// simpan wayang exactness: hand kept through end turn, draw back up to 5, once per battle, small hand refused
{
  const rng = makeRng(113);
  const S = createRunState(113, 'bima', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.currentFoes[0].intents = [{ type: 'defend', value: 10 }];
  S.battleTurn = 1; S.echoQueue = [];
  const keep = [1, 2, 3].map((i) => ({ id: `keep${i}`, name: `Keep${i}`, cost: 9, type: 'attack', aliran: 'api', ops: [{ t: 'dmg', n: 9 }] }));
  S.hand = keep.slice(); S.discardPile = [];
  const r = useSimpanWayang(S);
  const armOk = r.ok && r.retained === 3 && S.simpanArmed;
  const onceRefused = useSimpanWayang(S).ok === false;
  endTurn(S, rng); // kept hand stays, draws 2 back up to five
  const keptOk = S.status === 'battle' && S.hand.length === 5 && keep.every((k) => S.hand.some((c) => c.name === k.name)) && !S.discardPile.some((c) => c.name.startsWith('Keep')) && !S.simpanArmed;
  S.hand = [keep[0]]; S.simpanUsed = false;
  const smallRefused = useSimpanWayang(S).ok === false;
  console.log(`simpan wayang: arm=${armOk} once=${onceRefused} kept+drawTo5=${keptOk} smallRefused=${smallRefused} ${armOk&&onceRefused&&keptOk&&smallRefused?'OK':'FAIL'}`);
  if (!(armOk && onceRefused && keptOk && smallRefused)) process.exit(1);
}

// pecah kelir exactness: block -> AoE damage, block consumed, once per battle, small block refused
{
  const rng = makeRng(777); const S = createRunState(777, 'kresna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id, FOE_POOL[1].id], false);
  S.currentFoes.forEach((f) => { f.hp = 50; f.maxHp = 50; f.block = 0; f.alive = true; });
  S.block = 2;
  const smallRefused = usePecahKelir(S, rng).ok === false && S.block === 2;
  S.block = 11;
  const r = usePecahKelir(S, rng);
  const shatterOk = r.ok && r.dmg === 11 && r.targets === 2 && S.block === 0 && S.currentFoes.every((f) => f.hp === 39);
  S.block = 11;
  const onceRefused = usePecahKelir(S, rng).ok === false;
  console.log(`pecah kelir: smallRefused=${smallRefused} shatter11AoE=${shatterOk} once=${onceRefused} ${smallRefused&&shatterOk&&onceRefused?'OK':'FAIL'}`);
  if (!(smallRefused && shatterOk && onceRefused)) process.exit(1);
}

// bayar lakon exactness: 30 gold -> 12 AoE + draw 1, once per battle, poor refused
{
  const rng = makeRng(888); const S = createRunState(888, 'kresna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id, FOE_POOL[1].id], false);
  S.currentFoes.forEach((f) => { f.hp = 50; f.maxHp = 50; f.block = 0; f.alive = true; });
  S.gold = 29; const handBefore = S.hand.length;
  const poorRefused = useBayarLakon(S, rng).ok === false && S.gold === 29;
  S.gold = 80;
  const r = useBayarLakon(S, rng);
  const payOk = r.ok && r.dmg === 12 && r.targets === 2 && S.gold === 50 && S.hand.length === handBefore + 1 && S.currentFoes.every((f) => f.hp === 38);
  const onceRefused = useBayarLakon(S, rng).ok === false && S.gold === 50;
  console.log(`bayar lakon: poorRefused=${poorRefused} pay30g12AoE+draw=${payOk} once=${onceRefused} ${poorRefused&&payOk&&onceRefused?'OK':'FAIL'}`);
  if (!(poorRefused && payOk && onceRefused)) process.exit(1);
}

// redam gong exactness: 1 charge -> heal 5 + 7 block, once per battle, no charge refused
{
  const rng = makeRng(999); const S = createRunState(999, 'kresna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.crescendo = 0; S.hp = 20; S.block = 0;
  const noChargeRefused = useRedamGong(S).ok === false && S.hp === 20;
  S.crescendo = 2;
  const r = useRedamGong(S);
  const muffleOk = r.ok && r.healed === 5 && S.hp === 25 && S.block === 7 && S.crescendo === 1;
  const onceRefused = useRedamGong(S).ok === false && S.crescendo === 1 && S.hp === 25;
  console.log(`redam gong: noChargeRefused=${noChargeRefused} muffle1chargeHeal5Blk7=${muffleOk} once=${onceRefused} ${noChargeRefused&&muffleOk&&onceRefused?'OK':'FAIL'}`);
  if (!(noChargeRefused && muffleOk && onceRefused)) process.exit(1);
}

// serap bara exactness: 5 stacks (burn3+vuln2) -> heal 10 + 10 block, cleansed, once, <3 refused
{
  const rng = makeRng(1000); const S = createRunState(1000, 'kresna', 'campaign', 0);
  initBattle(S, rng, [FOE_POOL[0].id], false);
  S.hp = 20; S.block = 0;
  S.currentFoes[0].statusEffects = [{ s: 'burn', n: 2 }];
  const fewRefused = useSerapBara(S).ok === false && S.hp === 20 && serapStacks(S) === 2;
  S.currentFoes[0].statusEffects = [{ s: 'burn', n: 3 }, { s: 'vuln', n: 2 }];
  const r = useSerapBara(S);
  const absorbOk = r.ok && r.stacks === 5 && r.healed === 10 && S.hp === 30 && S.block === 10 && serapStacks(S) === 0 && S.currentFoes[0].statusEffects.length === 0;
  S.currentFoes[0].statusEffects = [{ s: 'burn', n: 5 }];
  const onceRefused = useSerapBara(S).ok === false && S.hp === 30 && serapStacks(S) === 5;
  console.log(`serap bara: fewRefused=${fewRefused} absorb5Heal10Blk10=${absorbOk} once=${onceRefused} ${fewRefused&&absorbOk&&onceRefused?'OK':'FAIL'}`);
  if (!(fewRefused && absorbOk && onceRefused)) process.exit(1);
}
