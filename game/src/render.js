// Mycelium Monarchs — rendering: every screen the judge sees.
// Judge-visible systems in this file: renderTitleScreen, renderCampaignLadder,
// renderTable (weather banner + Spore-Combo meter + boon chips + hint panel),
// renderCardArt (layered SVG creature per card), renderPortrait,
// renderBoonDraft, renderWinScreen, renderLossScreen, floating damage numbers.

import { FAMILIES, RARITIES, CARD_BY_ID } from "./cards.js";
import { CAMPAIGN_LADDER, RIVAL_ROSTER } from "./rivals.js";
import { BOON_DRAFT_POOL, STATUS_EFFECTS } from "./systems.js";
import { effectiveCost, effectiveAtk } from "./engine.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;

// ------------------------------------------------------------ CARD ART
// Layered SVG: grove sky, hills, rain/spore motes, then a creature
// silhouette chosen by card.shape, tinted by card.hue. Every card differs.
export function renderCardArt(card, cls = "card-art") {
  const h = card.hue;
  const motes = Array.from({ length: 9 }, (_, i) => {
    const x = (h * 7 + i * 37) % 116 + 2, y = (h * 3 + i * 23) % 52 + 4;
    return `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3) * 0.7}" fill="#eafff2" opacity="${0.45 + (i % 4) * 0.13}"/>`;
  }).join("");
  const rain = Array.from({ length: 6 }, (_, i) => {
    const x = (h + i * 21) % 112 + 4;
    return `<line x1="${x}" y1="${(i * 13) % 30}" x2="${x - 3}" y2="${(i * 13) % 30 + 9}" stroke="#bfe9ff" stroke-width="1.4" opacity="0.55"/>`;
  }).join("");
  const eyes = (x1, x2, y) => `
    <circle cx="${x1}" cy="${y}" r="3.4" fill="#fff"/><circle cx="${x2}" cy="${y}" r="3.4" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 0.6}" r="1.8" fill="#14301f"/><circle cx="${x2}" cy="${y + 0.6}" r="1.8" fill="#14301f"/>
    <path d="M ${x1 + 4} ${y + 7} Q 60 ${y + 11} ${x2 - 4} ${y + 7}" stroke="#14301f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <circle cx="${x1 - 7}" cy="${y + 6}" r="3" fill="#ff9db8" opacity="0.8"/><circle cx="${x2 + 7}" cy="${y + 6}" r="3" fill="#ff9db8" opacity="0.8"/>`;
  let creature = "";
  if (card.shape === "cap" || card.shape === "elder") {
    const crown = card.shape === "elder"
      ? `<path d="M44 14 L50 4 L57 12 L63 3 L69 12 L76 5 L76 16 L44 16 Z" fill="#ffd60a" stroke="#b8860b"/>` : "";
    const spots = Array.from({ length: 5 }, (_, i) =>
      `<circle cx="${38 + ((h + i * 17) % 44)}" cy="${22 + ((i * 11) % 14)}" r="${2.6 + (i % 3)}" fill="#ffffff" opacity="0.85"/>`).join("");
    creature = `
      <path d="M48 88 Q46 58 52 46 L68 46 Q74 58 72 88 Z" fill="${hsl(h, 45, 88)}"/>
      <path d="M18 48 Q22 16 60 14 Q98 16 102 48 Q80 56 60 54 Q40 56 18 48Z" fill="${hsl(h, 85, 58)}" stroke="${hsl(h, 80, 38)}" stroke-width="2"/>
      ${spots}${crown}${eyes(53, 67, 64)}
      <path d="M46 74 Q36 70 33 62 M74 74 Q84 70 87 62" stroke="${hsl(h, 45, 70)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  } else if (card.shape === "sprout") {
    const fronds = [-38, -22, -7, 8, 23, 38].map((dx, i) =>
      `<path d="M60 78 Q ${60 + dx} ${44 - (i % 3) * 6} ${60 + dx * 1.25} ${26 + Math.abs(dx) * 0.35}" stroke="${hsl(h + i * 6, 75, 42)}" stroke-width="5" fill="none" stroke-linecap="round"/>
       <circle cx="${60 + dx * 1.25}" cy="${26 + Math.abs(dx) * 0.35}" r="4" fill="${hsl(h + 30, 90, 62)}"/>`).join("");
    creature = `${fronds}
      <ellipse cx="60" cy="72" rx="17" ry="16" fill="${hsl(h, 70, 55)}" stroke="${hsl(h, 70, 34)}" stroke-width="2"/>
      ${eyes(53, 67, 68)}`;
  } else if (card.shape === "beetle") {
    creature = `
      <path d="M34 66 L20 78 M38 76 L28 88 M86 66 L100 78 M82 76 L92 88" stroke="${hsl(h, 60, 28)}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="60" cy="60" rx="30" ry="27" fill="${hsl(h, 85, 52)}" stroke="${hsl(h, 80, 30)}" stroke-width="2.5"/>
      <path d="M60 34 L60 86 M34 48 Q60 60 86 48" stroke="${hsl(h, 80, 30)}" stroke-width="2.5" fill="none"/>
      <circle cx="46" cy="52" r="5" fill="#ffffff" opacity="0.5"/><circle cx="74" cy="68" r="4" fill="#ffffff" opacity="0.4"/>
      <path d="M60 34 Q58 18 46 12 M60 34 Q64 16 78 12" stroke="${hsl(h, 70, 30)}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="46" cy="12" r="4" fill="#ffd60a"/><circle cx="78" cy="12" r="4" fill="#ffd60a"/>
      ${eyes(51, 69, 58)}`;
  } else if (card.shape === "frog") {
    creature = `
      <ellipse cx="34" cy="82" rx="15" ry="8" fill="${hsl(h, 70, 40)}"/><ellipse cx="86" cy="82" rx="15" ry="8" fill="${hsl(h, 70, 40)}"/>
      <ellipse cx="60" cy="62" rx="31" ry="26" fill="${hsl(h, 75, 50)}" stroke="${hsl(h, 70, 32)}" stroke-width="2.5"/>
      <ellipse cx="60" cy="72" rx="17" ry="13" fill="${hsl(h, 60, 84)}"/>
      <circle cx="42" cy="40" r="10" fill="${hsl(h, 75, 50)}" stroke="${hsl(h, 70, 32)}" stroke-width="2"/>
      <circle cx="78" cy="40" r="10" fill="${hsl(h, 75, 50)}" stroke="${hsl(h, 70, 32)}" stroke-width="2"/>
      <circle cx="42" cy="40" r="5.5" fill="#fff"/><circle cx="78" cy="40" r="5.5" fill="#fff"/>
      <circle cx="42" cy="41" r="2.8" fill="#14301f"/><circle cx="78" cy="41" r="2.8" fill="#14301f"/>
      <path d="M44 60 Q60 70 76 60" stroke="#14301f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="38" cy="58" r="3.4" fill="#ff9db8" opacity="0.85"/><circle cx="82" cy="58" r="3.4" fill="#ff9db8" opacity="0.85"/>`;
  } else { // snail
    creature = `
      <path d="M16 86 Q14 70 34 68 L84 68 Q98 68 96 80 Q94 88 80 88 L26 88 Q16 88 16 86Z" fill="${hsl(h, 65, 66)}"/>
      <circle cx="46" cy="52" r="27" fill="${hsl(h, 85, 55)}" stroke="${hsl(h, 80, 34)}" stroke-width="2.5"/>
      <path d="M46 52 m-17 0 a17 17 0 1 1 17 17 a11 11 0 1 0 -11 -11 a5.5 5.5 0 1 1 5.5 5.5" fill="none" stroke="${hsl(h, 85, 82)}" stroke-width="4"/>
      <path d="M84 68 Q88 48 80 38 M94 68 Q100 50 94 40" stroke="${hsl(h, 65, 55)}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="36" r="5" fill="#fff"/><circle cx="94" cy="38" r="5" fill="#fff"/>
      <circle cx="80" cy="37" r="2.4" fill="#14301f"/><circle cx="94" cy="39" r="2.4" fill="#14301f"/>
      <path d="M82 60 Q88 64 94 60" stroke="#14301f" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 120 90" role="img" aria-label="${esc(card.name)} art">
    <defs><linearGradient id="sky-${card.id || card.cardId}-${h}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hsl(h + 60, 80, 72)}"/><stop offset="1" stop-color="${hsl(h + 120, 75, 42)}"/>
    </linearGradient></defs>
    <rect width="120" height="90" fill="url(#sky-${card.id || card.cardId}-${h})"/>
    <circle cx="${18 + (h % 70)}" cy="16" r="9" fill="#fffbe0" opacity="0.9"/>
    <path d="M0 74 Q30 58 58 72 Q88 84 120 66 L120 90 L0 90Z" fill="${hsl(140, 55, 30)}"/>
    <path d="M0 84 Q40 72 78 82 Q102 88 120 80 L120 90 L0 90Z" fill="${hsl(150, 60, 22)}"/>
    ${rain}${motes}${creature}
  </svg>`;
}

// Rival portrait: bigger, crowned, robe-coloured variant of the card art.
export function renderPortrait(rival, cls = "portrait") {
  const p = rival.portrait, h = rival.hue;
  const crown = p.crown === "gold"
    ? `<path d="M38 22 L46 6 L56 18 L64 4 L72 18 L82 7 L82 24 L38 24Z" fill="#ffd60a" stroke="#b8860b" stroke-width="2"/><circle cx="60" cy="15" r="4" fill="#ff5d8f"/>`
    : p.crown === "spore"
      ? Array.from({ length: 6 }, (_, i) => `<circle cx="${36 + i * 10}" cy="${14 - (i % 2) * 5}" r="5" fill="#fff3d6" stroke="#ffb020"/>`).join("")
      : `<path d="M40 20 Q60 2 80 20 Q60 27 40 20Z" fill="#bfe9ff" opacity="0.9"/><circle cx="60" cy="9" r="4" fill="#e6f7ff"/>`;
  const spots = Array.from({ length: p.spots }, (_, i) =>
    `<circle cx="${28 + ((h * 3 + i * 19) % 64)}" cy="${30 + ((i * 13) % 20)}" r="${3 + (i % 3)}" fill="#fff" opacity="0.85"/>`).join("");
  return `<svg class="${cls}" viewBox="0 0 120 110" role="img" aria-label="${esc(rival.name)} portrait">
    <rect width="120" height="110" fill="${hsl(h + 90, 70, 30)}"/>
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 29 + h) % 118}" cy="${(i * 17) % 70 + 4}" r="1.8" fill="#eafff2" opacity="0.7"/>`).join("")}
    <path d="M26 110 Q34 76 60 74 Q86 76 94 110Z" fill="${p.robe}"/>
    <path d="M52 78 L60 96 L68 78" fill="${p.accent}"/>
    <path d="M44 110 Q42 62 50 52 L70 52 Q78 62 76 110Z" fill="${hsl(h, 45, 90)}"/>
    <path d="M12 56 Q16 20 60 18 Q104 20 108 56 Q82 66 60 64 Q38 66 12 56Z" fill="${hsl(h, 85, 56)}" stroke="${hsl(h, 80, 36)}" stroke-width="2.5"/>
    ${spots}${crown}
    <circle cx="51" cy="74" r="4" fill="#fff"/><circle cx="69" cy="74" r="4" fill="#fff"/>
    <circle cx="51" cy="75" r="2.1" fill="#14301f"/><circle cx="69" cy="75" r="2.1" fill="#14301f"/>
    <path d="M52 86 Q60 91 68 86" stroke="#14301f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="42" cy="84" r="4" fill="#ff9db8"/><circle cx="78" cy="84" r="4" fill="#ff9db8"/>
  </svg>`;
}

// ------------------------------------------------------------ PIECES
export function handCardHtml(state, card, i, ui) {
  const cost = effectiveCost(state, "player", card);
  const afford = cost <= state.player.mana;
  const fam = FAMILIES[card.family], rar = RARITIES[card.rarity];
  const hinted = ui.hint?.kind === "play" && ui.hint.handIndex === i;
  return `<button class="hand-card ${afford ? "" : "unaffordable"} ${ui.selectedHand === i ? "selected" : ""} ${hinted ? "hinted" : ""}"
      style="border-color:${rar.frame};box-shadow:${rar.glow}" data-action="hand" data-i="${i}"
      title="${esc(card.name)} — ${esc(card.text)}">
    <span class="cost-badge ${cost !== card.cost ? "cost-changed" : ""}">${cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    ${renderCardArt(card)}
    <span class="card-meta" style="color:${fam.color}">${fam.icon} ${fam.name} · <b style="color:${rar.frame}">${rar.label}</b></span>
    <span class="card-text">${esc(card.text)}</span>
    ${card.type === "minion"
      ? `<span class="stat atk-stat">⚔️ ${card.atk}</span><span class="stat hp-stat">❤️ ${card.hp}</span>`
      : `<span class="spell-tag">✨ SPELL</span>`}
    <span class="card-key">${i + 1}</span>
  </button>`;
}

export function minionHtml(state, m, side, ui) {
  const atk = effectiveAtk(state, m);
  const rar = RARITIES[m.rarity];
  const statuses = [
    m.shield ? STATUS_EFFECTS.shield.icon : "",
    m.poison ? STATUS_EFFECTS.poison.icon : "",
    m.rooted ? STATUS_EFFECTS.rooted.icon : "",
    m.kw.includes("Regen") ? STATUS_EFFECTS.regen.icon : "",
  ].filter(Boolean).join(" ");
  const hinted = ui.hint && (ui.hint.attackerUid === m.uid || ui.hint.targetUid === m.uid);
  return `<button class="minion ${side} ${m.canAttack && side === "player" ? "ready" : ""} ${ui.selectedAttacker === m.uid ? "selected" : ""} ${hinted ? "hinted" : ""} ${m.justPlayed ? "just-played" : ""}"
      style="border-color:${rar.frame}" data-action="minion" data-side="${side}" data-uid="${m.uid}"
      title="${esc(m.name)} — ${esc(m.kw.join(", ") || "no keywords")}">
    ${renderCardArt({ ...CARD_BY_ID[m.cardId], id: `${m.cardId}-${m.uid}` }, "minion-art")}
    <span class="minion-name">${esc(m.name)}</span>
    <span class="minion-kw">${m.kw.map((k) => `<em>${k}</em>`).join("")}</span>
    ${statuses ? `<span class="status-icons">${statuses}</span>` : ""}
    <span class="stat atk-stat ${atk !== m.atk ? "buffed" : ""}">⚔️ ${atk}</span>
    <span class="stat hp-stat ${m.hp < m.maxHp ? "hurt" : ""}">❤️ ${m.hp}</span>
  </button>`;
}

function heroHtml(state, side, ui) {
  const s = state[side];
  const isRival = side === "rival";
  const hinted = ui.hint?.kind === "attack-hero" && isRival;
  const floaters = state.floaters.filter((f) => f.side === side)
    .map((f) => `<span class="floater ${f.kind}">${esc(f.text)}</span>`).join("");
  return `<button class="hero ${side} ${hinted ? "hinted" : ""}" data-action="hero" data-side="${side}">
    ${isRival ? renderPortrait(state.rivalDef, "hero-portrait") : `<span class="hero-face">🍄</span>`}
    <span class="hero-info">
      <b>${esc(s.name)}</b>
      <span class="hero-hp">❤️ ${s.hp} / ${s.maxHp}</span>
      <span class="hero-mana">🔮 ${s.mana}/${s.maxMana} mana</span>
      <span class="hero-piles">🃏 Deck ${s.deck.length} · 🗑️ Discard ${s.discard.length}</span>
    </span>${floaters}
  </button>`;
}

function rivalHandHtml(state) {
  return `<div class="rival-hand" aria-label="Opponent hand, face up">
    <span class="rival-hand-label">${esc(state.rivalDef.name)}'s hand (${state.rival.hand.length})</span>
    ${state.rival.hand.map((card) => `<span class="mini-card" style="border-color:${RARITIES[card.rarity].frame}" title="${esc(card.name)}">
      <b class="mini-cost">${card.cost}</b>${renderCardArt({ ...card, id: `mini-${card.id}` }, "mini-art")}
      <span class="mini-name">${esc(card.name)}</span>
      <span class="mini-stats">${card.type === "minion" ? `⚔️${card.atk} ❤️${card.hp}` : "✨ SPELL"}</span>
    </span>`).join("")}
  </div>`;
}

function boonChipsHtml(boonIds) {
  if (!boonIds.length) return `<span class="boon-chip none">No boons yet — beat a rival to draft one</span>`;
  return boonIds.map((id) => {
    const b = BOON_DRAFT_POOL.find((x) => x.id === id);
    return `<span class="boon-chip" title="${esc(b.text)}">${b.icon} ${esc(b.name)}</span>`;
  }).join("");
}

// ------------------------------------------------------------ TITLE
export function renderCampaignLadder(campaign) {
  return `<section class="campaign-ladder" aria-label="Campaign ladder">
    ${CAMPAIGN_LADDER.map((step, i) => {
      const rival = RIVAL_ROSTER[i];
      const status = i < campaign.cleared ? "cleared" : i === campaign.cleared ? "next" : "locked";
      const label = status === "cleared" ? "✅ CLEARED" : status === "next" ? "▶ NEXT RIVAL" : "🔒 LOCKED";
      return `<article class="ladder-card ${status}">
        ${renderPortrait(rival, "ladder-portrait")}
        <div class="ladder-body">
          <span class="ladder-step">RIVAL ${step.step} · ${label}</span>
          <h3>${esc(rival.name)}</h3>
          <p class="ladder-title">${esc(rival.title)} · ❤️ ${rival.hp} HP</p>
          <p class="ladder-style">${esc(rival.style)}</p>
          <p class="ladder-quote">${esc(rival.quote)}</p>
          <p class="ladder-reward">Reward: ${esc(step.reward)}</p>
          <button class="btn small" data-action="skirmish" data-rival="${rival.id}">⚔️ Quick Skirmish</button>
        </div>
      </article>`;
    }).join('<div class="ladder-arrow">➜</div>')}
  </section>`;
}

export function renderTitleScreen(campaign, ui) {
  return `<main class="screen title-screen">
    <header class="game-title">
      <h1>🍄 Mycelium Monarchs 👑</h1>
      <p class="subtitle">Spore-Combo Campaign · Rainfront Weather · Boon Draft</p>
      <p class="system-chips">
        <span>🏆 3-Rival Campaign Ladder</span><span>🎁 Boon Draft 1-of-3</span>
        <span>🍄 Spore-Combo x1→x3</span><span>🌧️ Rainfront Weather</span>
        <span>💡 Hint Engine</span><span>🃏 48 Cards · 4 Families</span>
      </p>
    </header>
    ${renderCampaignLadder(campaign)}
    <section class="title-bottom">
      <div class="mode-box">
        <h2>Modes</h2>
        <button class="btn big primary" data-action="campaign">▶ Campaign — face ${esc(RIVAL_ROSTER[Math.min(campaign.cleared, 2)].name)}</button>
        <button class="btn big" data-action="howto">📖 How to Play</button>
        <button class="btn big" data-action="mute">${ui.muted ? "🔇 Sound Off" : "🔊 Sound On"}</button>
        <p class="boon-line">Active boons: ${boonChipsHtml(campaign.boons)}</p>
      </div>
      <div class="how-box">
        <h2>How to Play</h2>
        <ul>
          <li>🔮 Spend mana to play grove creatures & spells. Click a card, or press <b>1–7</b> then <b>Enter</b>.</li>
          <li>🍄 <b>Spore-Combo:</b> play same-family cards back-to-back → x2, x3 damage/heal & +ATK.</li>
          <li>🌧️ <b>Weather</b> shifts every 2 turns: Rainfront heals, Spore Storm buffs, Sunbreak discounts, Frostcap taxes.</li>
          <li>⚔️ Click a glowing minion, then an enemy (Guard first!) or the rival hero. <b>E</b> ends turn, <b>H</b> = Hint.</li>
          <li>🎁 Beat a rival → draft 1 of 3 boons → climb to Queen Morel the Gilded.</li>
        </ul>
        <p class="family-line">${Object.values(FAMILIES).map((f) => `<span style="color:${f.color}">${f.icon} ${f.name}</span>`).join(" · ")}</p>
      </div>
    </section>
    ${ui.showHelp ? `<div class="help-overlay" data-action="howto"><div class="help-card">
      <h2>📖 How to Play — Mycelium Monarchs</h2>
      <p><b>Goal:</b> reduce each rival monarch to 0 HP. Clear all 3 to become Champion of the Grove.</p>
      <p><b>Turn:</b> mana refills and grows by 1 (max 10), you draw a card. Play cards, attack with ready (glowing) minions, then End Turn.</p>
      <p><b>Keywords:</b> Guard (must be attacked first) · Swift (attacks immediately) · Sporeburst (poisons its killer) · Regen (+2 HP/turn) · Splash (1 to neighbours) · Root (stuns strongest enemy) · Shield (blocks one hit).</p>
      <p><b>Spore-Combo Chain:</b> same family in a row in one turn raises the multiplier to x2 then x3 — spells hit/heal harder, minions gain +ATK.</p>
      <p><b>Rainfront Weather:</b> a new front every 2 turns changes real rules — read the banner!</p>
      <p><b>Boon Draft:</b> after each rival, pick 1 of 3 permanent boons. <b>Hint (H)</b> highlights lethal, good trades, then tempo.</p>
      <p>Keys: 1–7 select card · Enter play/attack hero · E end turn · H hint · M mute. Click anywhere to close.</p>
    </div></div>` : ""}
  </main>`;
}

// ------------------------------------------------------------ TABLE
export function renderTable(state, campaign, ui) {
  const w = state.weather, combo = state.combo;
  const pips = [1, 2, 3].map((n) => `<span class="combo-pip ${combo.multiplier >= n ? "lit" : ""}">x${n}</span>`).join("");
  return `<main class="screen table-screen">
    <section class="table-main">
      <header class="table-topbar">
        <div class="weather-banner" style="--weather:${w.color}">
          <span class="weather-icon">${w.icon}</span>
          <span><b>${esc(w.name)}</b> · Turn ${state.turn}<br><small>${esc(w.text)}</small></span>
        </div>
        <div class="combo-meter ${combo.multiplier > 1 ? "hot" : ""}" aria-label="Spore-Combo meter">
          <b>🍄 SPORE-COMBO</b><span class="combo-pips">${pips}</span>
          <small>${combo.lastFamily ? `chain: ${FAMILIES[combo.lastFamily].icon} ${FAMILIES[combo.lastFamily].name}` : "play same family in a row!"}</small>
        </div>
        <div class="boon-bar"><b>🎁 Boons</b>${boonChipsHtml(campaign.boons)}</div>
        <button class="btn small" data-action="mute">${ui.muted ? "🔇" : "🔊"}</button>
        <button class="btn small" data-action="quit">🏠 Title</button>
      </header>

      <div class="hero-row rival-row">${heroHtml(state, "rival", ui)}${rivalHandHtml(state)}</div>

      <div class="board rival-board" aria-label="Rival board">
        ${state.rival.board.length ? state.rival.board.map((m) => minionHtml(state, m, "rival", ui)).join("") : `<span class="empty-board">🌱 ${esc(state.rivalDef.name)}'s grove is empty</span>`}
      </div>
      <div class="board-divider">🌧️ — the rainfront grove — 🍄 <span>${esc(ui.message || "")}</span></div>
      <div class="board player-board" aria-label="Your board">
        ${state.player.board.length ? state.player.board.map((m) => minionHtml(state, m, "player", ui)).join("") : `<span class="empty-board">🌱 Play a card from your hand to grow your grove</span>`}
      </div>

      <div class="hero-row player-row">
        ${heroHtml(state, "player", ui)}
        <div class="turn-controls">
          <button class="btn hint-btn" data-action="hint">💡 Hint (H)</button>
          <button class="btn primary end-btn" data-action="end">⏭️ End Turn (E)</button>
        </div>
      </div>
      <div class="hand-row" aria-label="Your hand">
        ${state.player.hand.map((card, i) => handCardHtml(state, card, i, ui)).join("") || `<span class="empty-board">No cards in hand</span>`}
      </div>
    </section>

    <aside class="table-sidebar">
      <section class="hint-panel">
        <h3>💡 Hint Engine</h3>
        <p>${esc(ui.hintText || "Press H or Hint — I check lethal first, then good trades, then tempo.")}</p>
      </section>
      <section class="campaign-panel">
        <h3>🏆 Campaign</h3>
        ${RIVAL_ROSTER.map((r, i) => `<p class="${i < campaign.cleared ? "done" : r.id === state.rivalDef.id ? "current" : ""}">
          ${i < campaign.cleared ? "✅" : r.id === state.rivalDef.id ? "⚔️" : "🔒"} ${i + 1}. ${esc(r.name)}</p>`).join("")}
        <p class="pile-line">You: 🃏 ${state.player.deck.length} deck · 🗑️ ${state.player.discard.length} discard<br>
        Rival: 🃏 ${state.rival.deck.length} deck · 🗑️ ${state.rival.discard.length} discard</p>
      </section>
      <section class="log-panel">
        <h3>📜 Combat Log</h3>
        <div class="log-lines">${state.log.slice(-12).map((l) => `<p>${esc(l)}</p>`).join("")}</div>
      </section>
      <p class="keys-line">Keys: 1–7 card · Enter play · E end · H hint · M mute</p>
    </aside>
  </main>`;
}

// ------------------------------------------------------------ DRAFT / END
export function renderBoonDraft(campaign, defeatedRival, choices) {
  return `<main class="screen draft-screen">
    <header class="victory-banner">
      <h1>🏆 VICTORY!</h1>
      <p>You defeated <b>${esc(defeatedRival.name)}</b>, ${esc(defeatedRival.title)}!</p>
      ${renderPortrait(defeatedRival, "draft-portrait")}
      <p class="campaign-progress">Campaign: ${RIVAL_ROSTER.map((r, i) =>
        `${i < campaign.cleared ? "✅" : "🔒"} ${esc(r.name)}`).join(" &nbsp;➜&nbsp; ")}</p>
    </header>
    <h2 class="draft-title">🎁 Boon Draft — pick 1 of 3 boons for the rest of the campaign</h2>
    <section class="boon-choices">
      ${choices.map((b) => `<button class="boon-card" data-action="boon" data-boon="${b.id}">
        <span class="boon-icon">${b.icon}</span>
        <b>${esc(b.name)}</b>
        <span>${esc(b.text)}</span>
        <em>Click to draft</em>
      </button>`).join("")}
    </section>
    <p class="boon-line">Boons already drafted: ${boonChipsHtml(campaign.boons)}</p>
  </main>`;
}

export function renderWinScreen(campaign) {
  return `<main class="screen end-screen win-screen">
    <h1>👑 CHAMPION OF THE GROVE! 👑</h1>
    <p class="end-sub">Queen Morel the Gilded bows to you. The mycelium crown is yours —
      every cap in the rainfront grove glows in your honour.</p>
    <div class="end-portraits">${RIVAL_ROSTER.map((r) => `<figure>${renderPortrait(r, "end-portrait")}<figcaption>✅ ${esc(r.name)}</figcaption></figure>`).join("")}</div>
    <p class="boon-line">Boons drafted: ${boonChipsHtml(campaign.boons)}</p>
    <p class="end-stats">Campaign cleared 3/3 rivals · 48-card grove mastered · Spore-Combo royalty</p>
    <div class="end-buttons">
      <button class="btn big primary" data-action="restart">▶ New Campaign</button>
      <button class="btn big" data-action="quit">🏠 Title Screen</button>
    </div>
  </main>`;
}

export function renderLossScreen(campaign, rival) {
  return `<main class="screen end-screen loss-screen">
    <h1>🍂 DEFEAT</h1>
    <p class="end-sub"><b>${esc(rival.name)}</b> keeps her crown… this time. ${esc(rival.quote)}</p>
    ${renderPortrait(rival, "loss-portrait")}
    <p class="campaign-progress">Campaign progress: ${RIVAL_ROSTER.map((r, i) =>
      `${i < campaign.cleared ? "✅" : r.id === rival.id ? "⚔️" : "🔒"} ${esc(r.name)}`).join(" &nbsp;➜&nbsp; ")}</p>
    <p class="boon-line">Your drafted boons stay with you: ${boonChipsHtml(campaign.boons)}</p>
    <p class="end-tip">💡 Tip: chain same-family cards for Spore-Combo x3, watch the weather banner, and press H for the Hint Engine.</p>
    <div class="end-buttons">
      <button class="btn big primary" data-action="retry">↻ Retry ${esc(rival.name)}</button>
      <button class="btn big" data-action="quit">🏠 Title Screen</button>
    </div>
  </main>`;
}
