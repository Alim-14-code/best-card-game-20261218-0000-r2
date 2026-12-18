# Mycelium Monarchs — Spore-Combo Campaign, Rainfront Weather & Boon Draft

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Alim-14-code/best-card-game-20261218-0000-r2/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Alim-14-code/best-card-game-20261218-0000-r2/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A bright bioluminescent mushroom card battler. Climb a campaign ladder of three
grove monarchs, draft a permanent boon after each victory, chain same-family
cards into a Spore-Combo multiplier, and read the Rainfront weather before it
reads you.

## The systems

- **🏆 Campaign Ladder** — three named rivals in order, each with its own SVG
  portrait, themed deck and AI personality: **Duchess Dewcap** (defensive
  heal/regen walls), **Prior Puffball** (cheap spore swarm with Sporeburst),
  and boss **Queen Morel the Gilded** (36 HP, epic & legendary royalty).
  Locked / next / cleared status on the title screen, plus Quick Skirmish
  against any rival.
- **🎁 Boon Draft** — after beating a rival, pick **1 of 3 boons** (Hearty Cap,
  Spore Surge, Raincloak, Deep Roots, Gilded Cap, Swift Spores) that stack
  for the rest of the campaign and show as chips on the table.
- **🍄 Spore-Combo Chain** — play cards of the same family back-to-back in one
  turn to raise the multiplier **x1 → x2 → x3**: spell damage/heal multiply,
  minions gain +ATK. Big combo meter on the table, resets each turn.
- **🌧️ Rainfront Weather** — a new front every 2 turns changes real rules:
  Rainfront heals Capfolk, Spore Storm buffs their ATK, Sunbreak discounts
  Fernkin, Frostcap Night taxes big cards. Banner + effect text on the table.
- **💡 Hint Engine** — press **H**: it evaluates the real board (lethal first,
  then favourable trades, then tempo), highlights the card/minion/target and
  explains why in the hint panel.
- **🃏 48 original cards, 4 families** — Capfolk (mushroom folk), Fernkin,
  Beetle Guard, Pondkin (frogs & snails); common/rare/epic/legendary frames;
  keywords Guard, Swift, Sporeburst (poison), Regen, Splash, Root, Shield;
  every card has its own layered SVG creature art (grove, rain, spore motes).
- Full battler table: both hands face-up, two minion boards, big life totals,
  mana, deck + discard counts, combat log, floating damage numbers, status
  icons, CSS animations, WebAudio SFX with mute, win/defeat/champion screens.

## How to play

Open `game/index.html` in a browser (static files, no network needed), or
serve the folder: `python3 -m http.server -d game`.

- **Mouse:** click a hand card (click again to play it), click a glowing
  minion then an enemy minion or the rival hero. Guard minions must be
  attacked first.
- **Keyboard:** `1`–`7` select a card, `Enter` play it / attack the hero,
  `E` end turn, `H` hint, `M` mute.
- Mana refills and grows each turn. Reduce the rival to 0 HP before she
  reduces you. Lose and you retry the same rival, keeping drafted boons;
  clear all three monarchs to become Champion of the Grove.

Demo states for screenshots: `game/index.html?shot=title|table|win|loss`.

## Layout

- `main.ts` — Node 22 entry: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/src/cards.js` — `CARD_CATALOG` (48 cards), families, rarities.
- `game/src/rivals.js` — `CAMPAIGN_LADDER`, `RIVAL_ROSTER` (portraits, decks, AI).
- `game/src/systems.js` — `WEATHER_FRONTS`, `BOON_DRAFT_POOL`, `ComboMeter`, `HintEngine`.
- `game/src/engine.js` — match state, combat, weather/combo math, rival AI.
- `game/src/render.js` — title, ladder, table, card art, boon draft, end screens.
- `game/src/audio.js` — WebAudio `SfxEngine`. `game/src/main.js` — boot + input.
- `screenshots/` — 4 renders of the real game (cover table, title/campaign,
  victory boon draft, defeat).
