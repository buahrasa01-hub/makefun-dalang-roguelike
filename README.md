[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/buahrasa01-hub/makefun-dalang-roguelike/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/buahrasa01-hub/makefun-dalang-roguelike/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# DALANG — Bayangan Terakhir (The Last Shadow Play)

Wayang shadow-puppet roguelike deckbuilder for make.fun
`best-roguelike-deckbuilder-game-20261212-1600`.

**Entry title:** DALANG: Bayangan Terakhir — every card echoes next turn, lamp
stance bends energy: 384 cards (768 forms), 160 pusaka, 120 foes, 15
three-phase bosses, 90 events, 5 dalangs, 180-room kelir

## Signature systems
- **Shadow Echo** — every card played repeats its effect at the start of next
  turn. The echo queue shows each queued shadow with an exact projected
  damage/block total; hovering a card previews next turn's totals before commit.
- **Lamp Flicker** — energy is lamp oil. Bright turns +1 oil, stronger echoes;
  Dim turns −1 oil, weaker intents. A 3-turn forecast is always visible.
- **Sinden Verse** — at the start of each act, draft 1 of 3 kidung: Api
  (+2 on the first attack each turn), Banyu (echoes heal 2 HP each, max 4),
  Angin (Gamelan Beat draws an extra card). Draft around the song you pick.
- **Gamelan Beat + Saron Finale** — 3 aliran in one turn strikes the Beat
  (+1 oil, draw 1) and charges the saron; spend 2 charges for 9 AoE + burn.
- **Tumbal Lampu** — once per battle, burn 4 HP to feed the lamp: +2 oil,
  draw 1, +1 saron charge. Tempo now, paid in boss-gate HP.
- **Kelir Balik** — once per battle, flip the screen: the whole Shadow Echo
  queue fires immediately instead of next turn. Kill/block before the foe
  intent lands, at the cost of next turn's free echo strike.
- **Bayang Ganda** — once per battle, split the lamp: copy your strongest
  queued shadow so it echoes twice. Twin a fat attack, then Kelir Balik.
- **Padam Lampu** — once per battle, snuff the lamp: burn the whole echo
  queue for +6 block, heal 2 and +1 oil per shadow. Survival now, echoes never.
- **Tukar Lakon** — once per battle, swap the scene: discard your whole
  hand and draw that many +1. Rescue a dead hand, lose the card you saved.
- **Sembunyi Bayang** — once per battle, hide the whole echo queue one extra
  turn; every hidden shadow gains +1 strength. Delay into devastation, eat the
  intent meanwhile.
- **Bangkit Bayang** — once per battle, raise your strongest discarded
  card into hand at 0 oil; it exhausts after play. Recursion, timed.
- **Tunda Lakon** — once per battle, hold the puppets still: every foe
  skips its intent at the end of this turn while your echoes still strike.
- **Cermin Kelir** — once per act, mirror the screen: this turn's
  incoming attack intent splits: half becomes your block, half reflects
  into the attacker. Read the intent; the button previews the exact total.
- **Utang Lampu** — once per battle, borrow +2 lamp oil now and repay
  −2 oil next turn. Tempo on credit: close the phase, debt never lands.
- **Simpan Wayang** — once per battle, keep your whole hand at end of
  turn instead of discarding; next turn draws only back up to five.
  Hold the unaffordable finisher for the boss phase.
- **Pecah Kelir** — once per battle, shatter the screen: all your block
  (3+) becomes damage to every foe and the shield is gone. Convert a
  block-heavy turn into a finisher, or keep the shield and live.
- **Bayar Lakon** — once per battle, throw 30 gold at the kelir: 12 damage
  to every foe and draw 1. Shop money later, or a finisher right now.
- **Redam Gong** — once per battle, muffle the saron instead of ringing
  it: spend 1 crescendo charge to heal 5 HP and gain 7 block. Half a
  Finale, traded for survival.
- **Serap Bara** — once per battle, draw every burn and vuln stack off
  the foes into the lamp: heal 2 HP and gain 2 block per stack (3+
  stacks). Survival bought with the debuffs that were killing them.
- **Lamp Position** — Dekat (echo 90%, −1 oil), Tengah (60%), Jauh (35%,
  +1 oil, draw). The hero's shadow length on the kelir follows the lamp.

## Content (asserted in code + Codex)
384 cards / 768 Tempa forms (96 patterns × 4 aliran: Api, Bayangan, Bumi,
Angin), 160 pusaka, 120 foes (8 carved families), 15 three-phase bosses,
90 events, 48 jamu, 5 dalangs, 16 statuses, 3 acts × 15 floors = 180 rooms,
5 modes (Campaign, Daily Seed, Endless, Tantangan, Boss Rush), 10 ascensions.

## Play
Open `game/index.html` in desktop Chrome (offline, no network), or
`node serve.ts` then http://localhost:8080.
Keys: 1–9 play card, Space/E end turn, A/S/D lamp position, M mute, Esc menu.
Click a foe to aim, click cards to play.

## Verify
`node test/autoplay.mjs` — pool asserts, 1000 heuristic autoplay runs
(winrate printed), deterministic replay, exact echo projection.
Balance at submission: ~37% bot winrate, zero softlocks.

V2 visual overhaul: true wayang kulit language — strict-profile carved puppets
(halus long-nose almond eye vs kasar round eye + fangs), pierced-hide gold
filigree lit from inside, dark glowing kelir, gunungan/kayon looming behind
menu and battle, drifting echo ghosts, flickering blencong lamp, swaying
puppets, mixed-rarity hand (common/rare/epic/legend now really distributed),
card emblems per aliran. Screenshots 1280x720 (the gate's long-side cap),
JPEG quality maximized inside the 256 KiB cap.
All art is procedural SVG/CSS and all music synthesized WebAudio gamelan.
Built with AI assistance (Codex + Muse) for make.fun. MIT licensed.
