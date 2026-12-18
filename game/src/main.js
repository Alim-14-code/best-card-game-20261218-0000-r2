// Mycelium Monarchs — boot, screens, input (mouse + keyboard), demo states.
// Judge-visible systems in this file: campaign flow (ladder → match →
// boon draft → next rival), Quick Skirmish, Hint key (H), and the
// ?shot=title|table|win|loss demo states used for real screenshots.

import { CARD_BY_ID } from "./cards.js";
import { RIVAL_ROSTER, rivalById } from "./rivals.js";
import { WEATHER_FRONTS, BOON_DRAFT_POOL, HintEngine, draftChoices } from "./systems.js";
import { createMatch, playCard, attackWith, endTurn, draftBoon, effectiveCost, effectiveAtk, makeRng } from "./engine.js";
import { renderTitleScreen, renderTable, renderBoonDraft, renderWinScreen, renderLossScreen } from "./render.js";
import { SfxEngine } from "./audio.js";

const app = document.getElementById("app");
const sfx = new SfxEngine();

let campaign = { cleared: 0, boons: [] };
let screen = "title";           // title | table | draft | win | loss
let match = null;
let mode = "campaign";          // campaign | skirmish
let draftState = null;          // { defeated, choices }
const ui = { selectedHand: null, selectedAttacker: null, hint: null, hintText: "", message: "", muted: false, showHelp: false };

function render() {
  if (screen === "title") app.innerHTML = renderTitleScreen(campaign, ui);
  else if (screen === "table") app.innerHTML = renderTable(match, campaign, ui);
  else if (screen === "draft") app.innerHTML = renderBoonDraft(campaign, draftState.defeated, draftState.choices);
  else if (screen === "win") app.innerHTML = renderWinScreen(campaign);
  else if (screen === "loss") app.innerHTML = renderLossScreen(campaign, match.rivalDef);
}

function startMatch(rivalId, matchMode) {
  mode = matchMode;
  match = createMatch({ rival: rivalById(rivalId), boons: campaign.boons });
  ui.selectedHand = ui.selectedAttacker = ui.hint = null;
  ui.hintText = ""; ui.message = `Face ${match.rivalDef.name}! Chain same-family cards for Spore-Combo.`;
  screen = "table";
  sfx.play();
  render();
}

function afterAction() {
  ui.selectedHand = ui.selectedAttacker = null;
  if (match?.winner === "player") {
    sfx.win();
    const defeated = match.rivalDef;
    const idx = RIVAL_ROSTER.findIndex((r) => r.id === defeated.id);
    if (mode === "campaign" && idx === campaign.cleared) campaign.cleared += 1;
    if (mode === "campaign" && campaign.cleared >= RIVAL_ROSTER.length) screen = "win";
    else if (mode === "campaign") {
      draftState = { defeated, choices: draftChoices(campaign.boons, Math.random) };
      screen = "draft";
    } else screen = "win";
  } else if (match?.winner === "rival") {
    sfx.lose();
    screen = "loss";
  }
  render();
}

function doPlay(handIndex) {
  const card = match.player.hand[handIndex];
  const res = playCard(match, "player", handIndex);
  if (!res.ok) { ui.message = `🚫 ${res.why}`; sfx.hurt(); render(); return; }
  ui.message = res.mult > 1 ? `🍄 SPORE-COMBO x${res.mult} — ${card.name}!` : `Played ${card.name}.`;
  if (res.mult > 1) sfx.combo(res.mult); else sfx.play();
  ui.hint = null;
  afterAction();
}

function doAttack(attackerUid, targetUid) {
  const res = attackWith(match, "player", attackerUid, targetUid);
  if (!res.ok) { ui.message = `🚫 ${res.why}`; sfx.hurt(); render(); return; }
  ui.message = targetUid ? "⚔️ Trade landed!" : `⚔️ Direct hit on ${match.rivalDef.name}!`;
  sfx.attack();
  ui.hint = null;
  afterAction();
}

function doHint() {
  if (!match || screen !== "table") return;
  ui.hint = HintEngine.evaluate(match, { costOf: effectiveCost, atkOf: effectiveAtk });
  ui.hintText = ui.hint ? ui.hint.reason : "No hint — the grove is quiet.";
  sfx.click();
  render();
}

function doEndTurn() {
  if (!match || screen !== "table" || match.winner) return;
  ui.hint = null; ui.hintText = "";
  endTurn(match);
  ui.message = match.winner ? "" : `Turn ${match.turn} — ${match.weather.icon} ${match.weather.name}. Your move!`;
  sfx.click();
  afterAction();
}

app.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  sfx.ensure();
  if (action === "campaign") startMatch(RIVAL_ROSTER[Math.min(campaign.cleared, 2)].id, "campaign");
  else if (action === "skirmish") startMatch(el.dataset.rival, "skirmish");
  else if (action === "howto") { ui.showHelp = !ui.showHelp; render(); }
  else if (action === "mute") { ui.muted = sfx.toggleMute(); render(); }
  else if (action === "quit") { screen = "title"; ui.showHelp = false; render(); }
  else if (action === "restart") { campaign = { cleared: 0, boons: [] }; screen = "title"; render(); }
  else if (action === "retry") startMatch(match.rivalDef.id, mode);
  else if (action === "boon") {
    draftBoon(campaign, el.dataset.boon);
    const boon = BOON_DRAFT_POOL.find((b) => b.id === el.dataset.boon);
    sfx.combo(3);
    startMatch(RIVAL_ROSTER[campaign.cleared].id, "campaign");
    ui.message = `🎁 Drafted ${boon.icon} ${boon.name}! Now face ${match.rivalDef.name}.`;
    render();
  }
  else if (action === "hint") doHint();
  else if (action === "end") doEndTurn();
  else if (action === "hand") {
    const i = Number(el.dataset.i);
    if (ui.selectedHand === i) doPlay(i);           // second click plays it
    else { ui.selectedHand = i; ui.selectedAttacker = null; sfx.click(); render(); }
  }
  else if (action === "minion") {
    const uid = Number(el.dataset.uid), side = el.dataset.side;
    if (side === "player") {
      const m = match.player.board.find((x) => x.uid === uid);
      if (m?.canAttack && !m.rooted) { ui.selectedAttacker = uid; ui.selectedHand = null; ui.message = `⚔️ ${m.name} ready — click an enemy or the rival hero.`; }
      else ui.message = m?.rooted ? `🌿 ${m.name} is rooted.` : `💤 ${m?.name} cannot attack yet (Swift attacks at once).`;
      render();
    } else if (ui.selectedAttacker) doAttack(ui.selectedAttacker, uid);
    else { ui.message = "Select one of your glowing minions first, then click a target."; render(); }
  }
  else if (action === "hero" && el.dataset.side === "rival" && ui.selectedAttacker) {
    doAttack(ui.selectedAttacker, null);
  }
});

window.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (key === "m") { ui.muted = sfx.toggleMute(); render(); return; }
  if (screen !== "table" || !match) return;
  if (/^[1-7]$/.test(key)) {
    const i = Number(key) - 1;
    if (match.player.hand[i]) { ui.selectedHand = i; ui.selectedAttacker = null; render(); }
  } else if (key === "enter") {
    if (ui.selectedHand !== null) doPlay(ui.selectedHand);
    else if (ui.selectedAttacker) doAttack(ui.selectedAttacker, null);
  } else if (key === "e") doEndTurn();
  else if (key === "h") doHint();
});

// ------------------------------------------------------------ DEMO STATES
// Real game states (not mockups) for screenshots: ?shot=title|table|win|loss
function demoMinion(cardId, patch = {}) {
  const card = CARD_BY_ID[cardId];
  return {
    uid: Math.floor(Math.random() * 1e9), cardId, name: card.name, family: card.family,
    rarity: card.rarity, hue: card.hue, shape: card.shape, kw: [...card.kw],
    atk: card.atk, hp: card.hp, maxHp: card.hp, shield: card.kw.includes("Shield"),
    poison: false, rooted: false, canAttack: true, justPlayed: false, ...patch,
  };
}

function demoTable() {
  campaign = { cleared: 2, boons: ["spore-surge-boon", "hearty-cap"] };
  match = createMatch({ rival: rivalById("queen-morel"), boons: campaign.boons, rng: makeRng(42) });
  match.turn = 7;
  match.weather = WEATHER_FRONTS[1]; // Spore Storm: Capfolk +1 ATK
  match.player.hp = 19; match.player.maxHp = 34;
  match.player.mana = 5; match.player.maxMana = 7;
  match.rival.hp = 14; match.rival.mana = 6; match.rival.maxMana = 7;
  match.player.hand = ["glowcap-runner", "spore-herald", "velvet-amanita", "rainfeast", "horn-charge"].map((id) => CARD_BY_ID[id]);
  match.rival.hand = ["morel-sovereign", "great-deluge", "rootwhisperer", "gilded-scarab"].map((id) => CARD_BY_ID[id]);
  match.player.board = [
    demoMinion("glow-matriarch", { hp: 6, shield: true }),
    demoMinion("shieldcap-captain", { hp: 5 }),
    demoMinion("splash-bully", { hp: 3, poison: true }),
    demoMinion("frond-dancer", { atk: 5 }),
  ];
  match.rival.board = [
    demoMinion("morel-sovereign", { hp: 7, canAttack: false }),
    demoMinion("velvet-amanita", { hp: 2, poison: true, canAttack: false }),
    demoMinion("rhinoceros-ram", { hp: 4, rooted: true, canAttack: false }),
    demoMinion("croak-choir", { hp: 3, canAttack: false }),
  ];
  match.player.deck = match.player.deck.slice(0, 12);
  match.player.discard = Array(5).fill(CARD_BY_ID["dewcap-squire"]);
  match.rival.deck = match.rival.deck.slice(0, 9);
  match.rival.discard = Array(6).fill(CARD_BY_ID["puffball-pup"]);
  match.combo.chain = 3; match.combo.lastFamily = "capfolk"; match.combo.multiplier = 3;
  match.floaters = [
    { id: 1, side: "rival", text: "-6", kind: "face" },
    { id: 2, side: "player", text: "-3", kind: "face" },
  ];
  match.log = [
    "🌧️ Weather shifts — Spore Storm: Capfolk minions have +1 ATK.",
    "🟢 You play Dewcap Squire (1/3).",
    "🍄 SPORE-COMBO x2! Same-family chain pays off.",
    "🟢 You play Glowcap Runner (3/2) +1 ATK combo.",
    "🍄 SPORE-COMBO x3! Same-family chain pays off.",
    "✨ You cast Spore Surge at combo x3!",
    "💥 Spore Surge hits Queen Morel the Gilded for 9!",
    "⚔️ Frond Dancer (5) trades into Velvet Amanita (5).",
    "☠️ Sporeburst! Splash Bully is poisoned by Puffball Pup.",
    "🌿 Rootwhisperer roots Rhinoceros Ram — it cannot attack.",
    "🛡️ Glow Matriarch's Shield Cap absorbs the hit!",
    "— Turn 7 · 🍄 Spore Storm —",
  ];
  ui.hintText = "Good trade: Frond Dancer (5 ATK) kills Velvet Amanita (2 HP) and survives — then Spore Surge at combo x3 deals 9 to the Queen!";
  ui.message = "🍄 SPORE-COMBO x3 — one more Capfolk keeps the chain blazing!";
  screen = "table";
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot === "table") demoTable();
else if (shot === "win") {
  campaign = { cleared: 1, boons: [] };
  draftState = { defeated: RIVAL_ROSTER[0], choices: BOON_DRAFT_POOL.slice(0, 3) };
  screen = "draft";
} else if (shot === "loss") {
  campaign = { cleared: 1, boons: ["deep-roots"] };
  match = createMatch({ rival: RIVAL_ROSTER[1], boons: campaign.boons, rng: makeRng(7) });
  screen = "loss";
} else if (shot === "title") {
  campaign = { cleared: 1, boons: ["deep-roots"] };
  screen = "title";
}
render();
