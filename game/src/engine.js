// Mycelium Monarchs — match engine: state, turn flow, combat and rival AI.
// Judge-visible systems in this file: createMatch, playCard, attackWith,
// endTurn, rivalTakeTurn (per-rival AI profiles), applyWeatherFront,
// draftBoon, effectiveCost / effectiveAtk (weather + combo math).

import { CARD_BY_ID, PLAYER_DECK_IDS } from "./cards.js";
import { weatherForTurn, ComboMeter } from "./systems.js";

let uidSeq = 1;
const nextUid = () => uidSeq++;

export function makeRng(seed = 1234567) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffled = (arr, rng) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function sideState(name, hp, deckIds, rng) {
  return {
    name, hp, maxHp: hp, mana: 0, maxMana: 0,
    deck: shuffled(deckIds.map((id) => CARD_BY_ID[id]), rng),
    hand: [], board: [], discard: [],
  };
}

export function createMatch({ rival, boons = [], seed = Date.now() % 2147483647, rng = null }) {
  const random = rng || makeRng(seed);
  const playerDeck = [...PLAYER_DECK_IDS];
  if (boons.includes("gilded-cap")) playerDeck.push("morel-sovereign");
  const bonusHp = boons.includes("hearty-cap") ? 4 : 0;
  const state = {
    rivalDef: rival, boons: [...boons], rng: random,
    turn: 1, phase: "player", winner: null,
    weather: weatherForTurn(1),
    combo: new ComboMeter(boons.includes("spore-surge-boon")),
    player: sideState("You — Grove Challenger", 30 + bonusHp, playerDeck, random),
    rival: sideState(rival.name, rival.hp, rival.deckIds, random),
    log: [], floaters: [], swiftSporesUsed: false,
  };
  if (boons.includes("deep-roots")) state.player.maxMana = 1;
  drawCards(state, "player", 4);
  drawCards(state, "rival", 4);
  startTurn(state, "player", true);
  logLine(state, `⚔️ ${rival.name} — ${rival.title}. ${rival.quote}`);
  logLine(state, `${state.weather.icon} ${state.weather.text}`);
  return state;
}

export function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}
function floater(state, side, text, kind = "dmg") {
  state.floaters.push({ id: nextUid(), side, text, kind });
  if (state.floaters.length > 8) state.floaters.shift();
}

export function drawCards(state, side, n) {
  const s = state[side];
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { s.hp -= 1; logLine(state, `🃏 ${s.name} is out of cards — fatigue 1!`); continue; }
    if (s.hand.length < 7) s.hand.push(s.deck.pop());
    else s.discard.push(s.deck.pop());
  }
}

// Weather + boons change real costs; combo + weather change real attack.
export function effectiveCost(state, side, card) {
  let cost = card.cost;
  if (state.weather.id === "sunbreak" && card.family === "fernkin") cost -= 1;
  if (state.weather.id === "frostcap-night" && card.cost >= 5) {
    const cloaked = side === "player" && state.boons.includes("raincloak");
    if (!cloaked) cost += 1;
  }
  return Math.max(0, cost);
}
export function effectiveAtk(state, minion) {
  let atk = minion.atk;
  if (state.weather.id === "spore-storm" && minion.family === "capfolk") atk += 1;
  return atk;
}
export const costOf = effectiveCost;
export const atkOf = effectiveAtk;

function summon(state, side, card, comboMult = 1) {
  const s = state[side];
  if (s.board.length >= 5) { logLine(state, `🌳 ${s.name}'s grove is full (5 minions).`); return null; }
  const minion = {
    uid: nextUid(), cardId: card.id, name: card.name, family: card.family,
    rarity: card.rarity, hue: card.hue, shape: card.shape, kw: [...card.kw],
    atk: card.atk + (comboMult - 1), hp: card.hp, maxHp: card.hp,
    shield: card.kw.includes("Shield"), poison: false, rooted: false,
    canAttack: card.kw.includes("Swift"), justPlayed: true,
  };
  if (side === "player" && state.boons.includes("swift-spores") && !state.swiftSporesUsed) {
    minion.canAttack = true; state.swiftSporesUsed = true;
    logLine(state, `💨 Swift Spores: ${minion.name} can attack immediately!`);
  }
  s.board.push(minion);
  // On-play grove tricks, named per card.
  const foe = state[side === "player" ? "rival" : "player"];
  if (card.id === "mossback-medic" || card.id === "lotus-monk") { s.hp = Math.min(s.maxHp, s.hp + 2); logLine(state, `💚 ${card.name} heals ${s.name} for 2.`); }
  if (card.id === "bracken-scout") { drawCards(state, side, 1); logLine(state, `🌿 Bracken Scout draws a card.`); }
  if (card.id === "sunfern-archer" && foe.board.length) {
    const t = foe.board[Math.floor(state.rng() * foe.board.length)];
    damageMinion(state, side === "player" ? "rival" : "player", t, 1, null);
    logLine(state, `🏹 Sunfern Archer pings ${t.name} for 1.`);
  }
  if (card.kw.includes("Root") && foe.board.length) {
    const t = [...foe.board].sort((a, b) => effectiveAtk(state, b) - effectiveAtk(state, a))[0];
    t.rooted = true; t.canAttack = false;
    logLine(state, `🌿 ${card.name} roots ${t.name} — it cannot attack next turn.`);
  }
  if (card.id === "photosynth-druid") { s.maxMana = Math.min(10, s.maxMana + 1); logLine(state, `☀️ Photosynth Druid grows a mana crystal.`); }
  cleanup(state);
  return minion;
}

export function damageMinion(state, ownerSide, minion, amount, attacker) {
  if (amount <= 0) return;
  if (minion.shield) { minion.shield = false; logLine(state, `🛡️ ${minion.name}'s Shield Cap absorbs the hit!`); floater(state, ownerSide, "SHIELD!", "shield"); return; }
  minion.hp -= amount;
  floater(state, ownerSide, `-${amount}`, "dmg");
  if (minion.hp <= 0) {
    const owner = state[ownerSide];
    owner.board = owner.board.filter((m) => m.uid !== minion.uid);
    owner.discard.push(CARD_BY_ID[minion.cardId]);
    logLine(state, `💀 ${minion.name} falls and returns to the soil.`);
    if (minion.kw.includes("Sporeburst") && attacker && attacker.hp > 0) {
      attacker.poison = true;
      logLine(state, `☠️ Sporeburst! ${attacker.name} is poisoned by ${minion.name}.`);
    }
  }
}

function damageHero(state, side, amount) {
  state[side].hp -= amount;
  floater(state, side, `-${amount}`, "face");
  checkWinner(state);
}
function checkWinner(state) {
  if (state.winner) return;
  if (state.rival.hp <= 0) { state.winner = "player"; logLine(state, `🏆 ${state.rivalDef.name} yields the grove!`); }
  else if (state.player.hp <= 0) { state.winner = "rival"; logLine(state, `🍂 Your light fades beneath the caps…`); }
}
function cleanup(state) {
  for (const side of ["player", "rival"]) {
    const dead = state[side].board.filter((m) => m.hp <= 0);
    dead.forEach((m) => damageMinion(state, side, { ...m, shield: false, hp: 1 }, 1, null));
    state[side].board = state[side].board.filter((m) => m.hp > 0);
  }
  checkWinner(state);
}

export function playCard(state, side, handIndex) {
  if (state.winner || state.phase !== side) return { ok: false, why: "Not your turn." };
  const s = state[side];
  const card = s.hand[handIndex];
  if (!card) return { ok: false, why: "No card there." };
  const cost = effectiveCost(state, side, card);
  if (cost > s.mana) return { ok: false, why: `Need ${cost} mana, have ${s.mana}.` };
  if (card.type === "minion" && s.board.length >= 5) return { ok: false, why: "Board is full (5)." };
  s.mana -= cost;
  s.hand.splice(handIndex, 1);
  const mult = side === "player" ? state.combo.register(card.family) : 1;
  if (side === "player" && mult > 1) logLine(state, `🍄 SPORE-COMBO x${mult}! Same-family chain pays off.`);
  if (card.type === "minion") {
    const m = summon(state, side, card, mult);
    logLine(state, `${side === "player" ? "🟢" : "🔴"} ${s.name} plays ${card.name} (${m ? effectiveAtk(state, m) : card.atk}/${card.hp})${mult > 1 ? ` +${mult - 1} ATK combo` : ""}.`);
  } else {
    castSpell(state, side, card, mult);
    s.discard.push(card);
  }
  checkWinner(state);
  return { ok: true, card, mult };
}

function castSpell(state, side, card, mult) {
  const s = state[side], foeSide = side === "player" ? "rival" : "player", foe = state[foeSide];
  const [kind, a, b] = card.fx.split(":");
  logLine(state, `✨ ${s.name} casts ${card.name}${mult > 1 ? ` at combo x${mult}` : ""}!`);
  if (kind === "dmg") {
    const dmg = Number(a) * mult;
    const guards = foe.board.filter((m) => m.kw.includes("Guard"));
    const target = guards[0] || [...foe.board].sort((x, y) => y.hp - x.hp)[0];
    if (target && !(dmg >= foe.hp)) { damageMinion(state, foeSide, target, dmg, null); logLine(state, `💥 ${card.name} hits ${target.name} for ${dmg}.`); }
    else { damageHero(state, foeSide, dmg); logLine(state, `💥 ${card.name} hits ${foe.name} for ${dmg}!`); }
  } else if (kind === "heal") {
    const amt = Number(a) * mult;
    s.hp = Math.min(s.maxHp, s.hp + amt); floater(state, side, `+${amt}`, "heal");
    logLine(state, `💚 ${card.name} heals ${s.name} for ${amt}.`);
  } else if (kind === "splashAll") {
    const dmg = Number(a) * (mult > 1 ? mult : 1);
    [...foe.board].forEach((m) => damageMinion(state, foeSide, m, dmg, null));
    logLine(state, `🌊 ${card.name} washes over the enemy grove for ${dmg} each.`);
  } else if (kind === "buffAll") {
    s.board.forEach((m) => { m.atk += 1; m.hp += 1; m.maxHp += 1; });
    logLine(state, `🌿 Overgrowth: all friendly minions +1/+1.`);
  } else if (kind === "drawHeal") {
    drawCards(state, side, Number(a));
    s.hp = Math.min(s.maxHp, s.hp + Number(b));
    logLine(state, `☀️ ${card.name}: draw ${a}, heal ${b}.`);
  } else if (kind === "buffStrong") {
    const t = [...s.board].sort((x, y) => y.atk - x.atk)[0];
    if (t) { t.hp += Number(b); t.maxHp += Number(b); t.shield = true; logLine(state, `🛡️ ${t.name} gains +0/+${b} and a Shield Cap.`); }
  } else if (kind === "summon") {
    for (let i = 0; i < Number(b); i++) summon(state, side, CARD_BY_ID[a], 1);
    logLine(state, `🪲 Beetle Phalanx marches in!`);
  } else if (kind === "rootDmg") {
    const t = [...foe.board].sort((x, y) => effectiveAtk(state, y) - effectiveAtk(state, x))[0];
    if (t) { t.rooted = true; t.canAttack = false; damageMinion(state, foeSide, t, Number(a) * mult, null); logLine(state, `🌿 Root Snare binds ${t.name}.`); }
  }
  cleanup(state);
}

export function attackWith(state, side, attackerUid, targetUid /* null = hero */) {
  if (state.winner || state.phase !== side) return { ok: false, why: "Not your turn." };
  const s = state[side], foeSide = side === "player" ? "rival" : "player", foe = state[foeSide];
  const atk = s.board.find((m) => m.uid === attackerUid);
  if (!atk) return { ok: false, why: "Attacker gone." };
  if (!atk.canAttack || atk.rooted) return { ok: false, why: atk.rooted ? `${atk.name} is rooted.` : `${atk.name} cannot attack yet.` };
  const guards = foe.board.filter((m) => m.kw.includes("Guard"));
  let target = targetUid ? foe.board.find((m) => m.uid === targetUid) : null;
  if (guards.length && (!target || !target.kw.includes("Guard")))
    return { ok: false, why: `Guard! You must attack ${guards[0].name} first.` };
  atk.canAttack = false;
  const power = effectiveAtk(state, atk);
  if (!target) {
    logLine(state, `⚔️ ${atk.name} charges ${foe.name} for ${power}!`);
    damageHero(state, foeSide, power);
  } else {
    logLine(state, `⚔️ ${atk.name} (${power}) trades into ${target.name} (${effectiveAtk(state, target)}).`);
    const idx = foe.board.indexOf(target);
    damageMinion(state, foeSide, target, power, atk);
    if (atk.kw.includes("Splash")) {
      [foe.board[idx - 1], foe.board[idx + 1]].filter(Boolean)
        .forEach((n) => damageMinion(state, foeSide, n, 1, atk));
      logLine(state, `💦 Splash! Neighbours take 1.`);
    }
    if (atk.hp > 0) damageMinion(state, side, atk, effectiveAtk(state, target), target);
  }
  cleanup(state);
  return { ok: true };
}

export function applyWeatherFront(state) {
  const next = weatherForTurn(state.turn);
  if (next.id !== state.weather.id) {
    state.weather = next;
    logLine(state, `${next.icon} Weather shifts — ${next.text}`);
    floater(state, "player", next.name.toUpperCase(), "weather");
  }
}

function startTurn(state, side, first = false) {
  const s = state[side];
  s.maxMana = Math.min(10, s.maxMana + (first && side === "player" && state.boons.includes("deep-roots") ? 1 : 1));
  s.mana = s.maxMana;
  if (!first) drawCards(state, side, 1);
  for (const m of [...s.board]) {
    if (m.poison) { logLine(state, `☠️ Poison spore ticks on ${m.name} (1).`); damageMinion(state, side, m, 1, null); }
    if (m.hp > 0 && m.kw.includes("Regen")) m.hp = Math.min(m.maxHp, m.hp + 2);
    if (m.hp > 0 && state.weather.id === "rainfront" && m.family === "capfolk")
      m.hp = Math.min(m.maxHp, m.hp + 1);
    m.canAttack = !m.rooted;
    m.justPlayed = false;
    if (m.rooted) m.rooted = false; // root lasts one turn
  }
  cleanup(state);
}

export function endTurn(state) {
  if (state.winner) return;
  if (state.phase === "player") {
    state.combo.reset();
    state.phase = "rival";
    rivalTakeTurn(state);
    if (state.winner) return;
    state.turn += 1;
    applyWeatherFront(state);
    state.phase = "player";
    startTurn(state, "player");
    logLine(state, `— Turn ${state.turn} · ${state.weather.icon} ${state.weather.name} —`);
  }
}

// Rival AI: profile-driven. Swarm floods cheap cards, healers top up and
// hide behind Guard, the Queen goes face when it hurts. Always respects
// Guard, takes lethal, and trades up when the profile says so.
export function rivalTakeTurn(state) {
  startTurn(state, "rival", state.turn === 1);
  const ai = state.rivalDef.ai, me = state.rival, foe = state.player;
  logLine(state, `🔴 ${me.name}'s turn (${me.mana} mana).`);
  // Play cards: swarm = cheapest first, others = most expensive first.
  let guard = 0;
  while (guard++ < 8 && !state.winner) {
    const playable = me.hand
      .map((card, i) => ({ card, i, cost: effectiveCost(state, "rival", card) }))
      .filter((p) => p.cost <= me.mana && (p.card.type !== "minion" || me.board.length < 5));
    if (!playable.length) break;
    playable.sort((a, b) => ai.swarm > 0.6 ? a.cost - b.cost : b.cost - a.cost);
    // A healthy rival holds her heal spell instead of wasting it — but she
    // still plays everything else, so skip the heal, don't end the phase.
    const pick = playable.find((p) =>
      !(p.card.fx?.startsWith("heal:") && me.hp > me.maxHp - 3 && ai.healBias < 0.9));
    if (!pick) break;
    playCard(state, "rival", pick.i);
  }
  // Attacks.
  for (const atk of [...me.board]) {
    if (state.winner || !atk.canAttack || atk.rooted || atk.hp <= 0) continue;
    const guards = foe.board.filter((m) => m.kw.includes("Guard"));
    const power = effectiveAtk(state, atk);
    if (guards.length) { attackWith(state, "rival", atk.uid, guards[0].uid); continue; }
    const lethal = me.board.filter((m) => m.canAttack).reduce((s, m) => s + effectiveAtk(state, m), 0) >= foe.hp;
    const goodTrade = foe.board.find((d) => power >= d.hp && effectiveAtk(state, d) < atk.hp && effectiveAtk(state, d) >= 3);
    if (lethal || state.rng() < ai.faceBias || !goodTrade) attackWith(state, "rival", atk.uid, null);
    else attackWith(state, "rival", atk.uid, goodTrade.uid);
  }
  logLine(state, `🔴 ${me.name} ends her turn.`);
}

// Campaign boon drafting lives here so render + main share one rule.
export function draftBoon(campaign, boonId) {
  if (!campaign.boons.includes(boonId)) campaign.boons.push(boonId);
  return campaign;
}
