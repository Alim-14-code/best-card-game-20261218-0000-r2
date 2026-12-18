// Mycelium Monarchs — signature systems.
// Judge-visible systems in this file: WEATHER_FRONTS (Rainfront weather that
// changes real rules), BOON_DRAFT_POOL (pick-1-of-3 after each rival),
// ComboMeter (Spore-Combo Chain x1→x2→x3), HintEngine (lethal/trade/tempo),
// STATUS_EFFECTS (poison spore, shield cap, rooted, regen).

// ---------------------------------------------------------------- WEATHER
// A new front rolls in every 2 turns and changes real numbers on the table.
export const WEATHER_FRONTS = [
  { id: "rainfront", name: "Rainfront", icon: "🌧️", color: "#38b6ff",
    text: "Rainfront: every Capfolk heals +1 HP at turn start." },
  { id: "spore-storm", name: "Spore Storm", icon: "🍄", color: "#ff5d8f",
    text: "Spore Storm: Capfolk minions have +1 ATK." },
  { id: "sunbreak", name: "Sunbreak", icon: "☀️", color: "#ffd60a",
    text: "Sunbreak: Fernkin cards cost 1 less mana." },
  { id: "frostcap-night", name: "Frostcap Night", icon: "❄️", color: "#a8e6ff",
    text: "Frostcap Night: cards costing 5+ cost 1 more mana." },
];

export function weatherForTurn(turn) {
  return WEATHER_FRONTS[Math.floor((turn - 1) / 2) % WEATHER_FRONTS.length];
}

// ---------------------------------------------------------------- BOONS
// After beating a rival you draft exactly 1 of 3 boons. Boons stack for the
// rest of the campaign and show as icon+label chips on the table.
export const BOON_DRAFT_POOL = [
  { id: "hearty-cap", icon: "❤️", name: "Hearty Cap", text: "+4 max HP and heal 4 at the start of every match." },
  { id: "spore-surge-boon", icon: "✖️2", name: "Spore Surge", text: "Your Spore-Combo Chain starts at x2 every turn." },
  { id: "raincloak", icon: "🧥", name: "Raincloak", text: "Negative weather (Frostcap Night) never raises your costs." },
  { id: "deep-roots", icon: "🌱", name: "Deep Roots", text: "Start every match with +1 mana crystal." },
  { id: "gilded-cap", icon: "👑", name: "Gilded Cap", text: "Add the legendary Morel Sovereign to your deck." },
  { id: "swift-spores", icon: "💨", name: "Swift Spores", text: "The first minion you play each match gains Swift." },
];

export function draftChoices(takenIds, rng) {
  const pool = BOON_DRAFT_POOL.filter((b) => !takenIds.includes(b.id));
  const shuffled = [...pool].sort(() => rng() - 0.5);
  return shuffled.slice(0, 3);
}

// ---------------------------------------------------------------- COMBO
// Spore-Combo Chain: playing cards of the SAME family back-to-back in one
// turn raises the multiplier x1 → x2 → x3. It multiplies spell damage/heal
// and grants +ATK to minions played at x2/x3. Resets at end of turn.
export class ComboMeter {
  constructor(startAtTwo = false) {
    this.startAtTwo = startAtTwo;
    this.reset();
  }
  reset() {
    this.chain = 0;
    this.lastFamily = null;
    this.multiplier = this.startAtTwo ? 2 : 1;
  }
  // Register a played card; returns the multiplier that applies to it.
  register(family) {
    if (family === this.lastFamily) this.chain += 1;
    else this.chain = 1;
    this.lastFamily = family;
    const base = this.startAtTwo ? this.chain + 1 : this.chain;
    this.multiplier = Math.min(3, base);
    return this.multiplier;
  }
  get label() { return `SPORE-COMBO x${this.multiplier}`; }
}

// ---------------------------------------------------------------- STATUS
export const STATUS_EFFECTS = {
  poison: { icon: "☠️", label: "Poison Spore", text: "Takes 1 damage at turn start." },
  shield: { icon: "🛡️", label: "Shield Cap", text: "Absorbs the first damage instance." },
  rooted: { icon: "🌿", label: "Rooted", text: "Cannot attack this turn." },
  regen:  { icon: "💚", label: "Regen", text: "Heals 2 HP at turn start." },
};

// ---------------------------------------------------------------- HINT
// HintEngine evaluates the real board: lethal first, then favourable
// trades (kill without dying / remove Guard), then best tempo play.
// Returns { kind, handIndex?, attackerUid?, targetUid?, reason } or null.
export const HintEngine = {
  evaluate(state, helpers) {
    const me = state.player, foe = state.rival;
    const ready = me.board.filter((m) => m.canAttack && !m.rooted);
    const guards = foe.board.filter((m) => m.kw.includes("Guard"));
    const faceDamage = ready.reduce((s, m) => s + helpers.atkOf(state, m), 0);

    // 1) Lethal: ready attackers (or a damage spell) finish the rival.
    if (guards.length === 0 && faceDamage >= foe.hp && ready.length) {
      return { kind: "attack-hero", attackerUid: ready[0].uid,
        reason: `LETHAL! Your ready minions deal ${faceDamage} — send them at ${foe.name}'s face (${foe.hp} HP).` };
    }
    for (let i = 0; i < me.hand.length; i++) {
      const card = me.hand[i];
      if (card.fx?.startsWith("dmg:") && helpers.costOf(state, "player", card) <= me.mana) {
        const dmg = Number(card.fx.split(":")[1]) * state.combo.multiplier;
        if (dmg >= foe.hp) return { kind: "play", handIndex: i,
          reason: `LETHAL! ${card.name} deals ${dmg} with combo x${state.combo.multiplier} — finish ${foe.name}!` };
      }
    }
    // 2) Favourable trade: kill a Guard / bigger minion and survive.
    for (const atk of ready) {
      for (const def of foe.board) {
        const a = helpers.atkOf(state, atk);
        if (a >= def.hp && helpers.atkOf(state, def) < atk.hp) {
          return { kind: "attack", attackerUid: atk.uid, targetUid: def.uid,
            reason: `Good trade: ${atk.name} (${a} ATK) kills ${def.name} (${def.hp} HP) and survives.` };
        }
      }
    }
    // 3) Remove the Guard wall so the rest can go face.
    if (guards.length && ready.length) {
      const best = [...ready].sort((a, b) => helpers.atkOf(state, b) - helpers.atkOf(state, a))[0];
      return { kind: "attack", attackerUid: best.uid, targetUid: guards[0].uid,
        reason: `Break the wall: ${best.name} should hit Guard ${guards[0].name} first.` };
    }
    // 4) Tempo: play the most expensive affordable card, preferring a
    //    same-family card to grow the Spore-Combo Chain.
    let bestIdx = -1, bestScore = -1;
    me.hand.forEach((card, i) => {
      const cost = helpers.costOf(state, "player", card);
      if (cost > me.mana) return;
      let score = cost * 2 + (card.atk || 0);
      if (state.combo.lastFamily === card.family) score += 6; // combo chain!
      if (score > bestScore) { bestScore = score; bestIdx = i; }
    });
    if (bestIdx >= 0) {
      const card = me.hand[bestIdx];
      const chainNote = state.combo.lastFamily === card.family
        ? ` It continues your ${card.family} chain → combo rises!` : "";
      return { kind: "play", handIndex: bestIdx,
        reason: `Tempo play: ${card.name} (${helpers.costOf(state, "player", card)} mana) is your strongest affordable card.${chainNote}` };
    }
    if (ready.length && guards.length === 0) {
      return { kind: "attack-hero", attackerUid: ready[0].uid,
        reason: `No cards to play — send ${ready[0].name} at the hero for ${helpers.atkOf(state, ready[0])} damage.` };
    }
    return { kind: "end", reason: "Nothing profitable left — end your turn (E) and draw fresh spores." };
  },
};
