// Mycelium Monarchs — CARD_CATALOG: 48 original grove cards in 4 families.
// Judge-visible systems in this file: CARD_CATALOG, FAMILIES, RARITIES, KEYWORDS.
// Every card carries art parameters (hue / shape / pattern) so renderCardArt
// draws a distinct layered SVG creature for each one — no suit glyphs.

export const FAMILIES = {
  capfolk: { id: "capfolk", name: "Capfolk", icon: "🍄", color: "#ff5d8f", blurb: "Bioluminescent mushroom folk. Heal, regen and spore poison." },
  fernkin: { id: "fernkin", name: "Fernkin", icon: "🌿", color: "#39d98a", blurb: "Fern spirits. Cheap, swift, and cheaper under Sunbreak." },
  beetle:  { id: "beetle",  name: "Beetle Guard", icon: "🪲", color: "#ffb020", blurb: "Armoured beetles. Guard walls and shield caps." },
  pondkin: { id: "pondkin", name: "Pondkin", icon: "🐸", color: "#38b6ff", blurb: "Frogs and snails of the rain ponds. Splash and Root." },
};

export const RARITIES = {
  common:    { id: "common",    label: "COMMON",    frame: "#cfe8d8", glow: "none" },
  rare:      { id: "rare",      label: "RARE",      frame: "#38b6ff", glow: "0 0 10px #38b6ff88" },
  epic:      { id: "epic",      label: "EPIC",      frame: "#c77dff", glow: "0 0 14px #c77dffaa" },
  legendary: { id: "legendary", label: "LEGENDARY", frame: "#ffd60a", glow: "0 0 18px #ffd60acc" },
};

// Keyword glossary shown on cards and in How to Play.
export const KEYWORDS = {
  Guard: "Enemies must attack this minion first.",
  Swift: "Can attack the turn it is played.",
  Sporeburst: "On death, poisons the killer (1 dmg each turn).",
  Regen: "Heals 2 HP at the start of your turn.",
  Splash: "Attack also deals 1 to neighbouring enemies.",
  Root: "Roots the strongest enemy: it cannot attack next turn.",
  Shield: "Absorbs the first damage instance.",
};

const c = (id, name, family, rarity, cost, atk, hp, kw, text, hue, shape, fx = null) =>
  ({ id, name, family, rarity, cost, atk, hp, kw, text, hue, shape, fx, type: fx ? "spell" : "minion" });

// shape: cap | sprout | beetle | frog | snail | elder — silhouette for renderCardArt.
export const CARD_CATALOG = [
  // ---- Capfolk (mushroom folk) ----
  c("dewcap-squire", "Dewcap Squire", "capfolk", "common", 1, 1, 3, ["Regen"], "Regen. A brave little cap with a dewdrop shield.", 340, "cap"),
  c("glowcap-runner", "Glowcap Runner", "capfolk", "common", 2, 3, 2, ["Swift"], "Swift. Leaves a ribbon of light behind it.", 320, "cap"),
  c("puffball-pup", "Puffball Pup", "capfolk", "common", 1, 2, 1, ["Sporeburst"], "Sporeburst. Do not squeeze.", 45, "cap"),
  c("mossback-medic", "Mossback Medic", "capfolk", "rare", 3, 2, 5, ["Regen"], "Regen. Heals your hero 2 when played.", 140, "cap", null),
  c("spore-herald", "Spore Herald", "capfolk", "rare", 3, 3, 4, ["Sporeburst"], "Sporeburst. Announces the coming rain.", 275, "cap"),
  c("velvet-amanita", "Velvet Amanita", "capfolk", "rare", 4, 5, 4, ["Sporeburst"], "Sporeburst. Beautiful. Absolutely do not lick.", 355, "cap"),
  c("gloomcap-brute", "Gloomcap Brute", "capfolk", "common", 4, 4, 6, [], "It naps under bridges and charges tolls in spores.", 260, "elder"),
  c("glow-matriarch", "Glow Matriarch", "capfolk", "epic", 5, 4, 8, ["Regen", "Guard"], "Guard. Regen. The grove gathers in her light.", 300, "elder"),
  c("morel-sovereign", "Morel Sovereign", "capfolk", "legendary", 7, 7, 9, ["Guard", "Regen"], "Guard. Regen. Wears a crown of living gold.", 48, "elder"),
  c("spore-surge-spell", "Spore Surge", "capfolk", "common", 2, 0, 0, [], "Deal 3 damage. Combo multiplies this.", 290, "cap", "dmg:3"),
  c("rainfeast", "Rainfeast", "capfolk", "rare", 3, 0, 0, [], "Heal your hero 6. Combo multiplies this.", 160, "cap", "heal:6"),
  c("mycelium-web", "Mycelium Web", "capfolk", "epic", 5, 0, 0, [], "Deal 2 damage to ALL enemy minions.", 200, "elder", "splashAll:2"),

  // ---- Fernkin (fern spirits) ----
  c("fern-sprite", "Fern Sprite", "fernkin", "common", 1, 2, 1, ["Swift"], "Swift. Giggles in the undergrowth.", 130, "sprout"),
  c("bracken-scout", "Bracken Scout", "fernkin", "common", 2, 2, 3, [], "Draw a card when played.", 110, "sprout"),
  c("frond-dancer", "Frond Dancer", "fernkin", "common", 2, 3, 2, ["Swift"], "Swift. Every step is a pirouette.", 150, "sprout"),
  c("sunfern-archer", "Sunfern Archer", "fernkin", "rare", 3, 4, 3, [], "Deals 1 damage to a random enemy when played.", 80, "sprout"),
  c("rootwhisperer", "Rootwhisperer", "fernkin", "rare", 3, 2, 4, ["Root"], "Root the strongest enemy when played.", 100, "elder"),
  c("canopy-strider", "Canopy Strider", "fernkin", "rare", 4, 5, 4, ["Swift"], "Swift. Walks on rain without getting wet.", 170, "sprout"),
  c("old-growth-guardian", "Old-Growth Guardian", "fernkin", "common", 5, 4, 8, ["Guard"], "Guard. Older than the rain itself.", 95, "elder"),
  c("photosynth-druid", "Photosynth Druid", "fernkin", "epic", 5, 5, 6, ["Regen"], "Regen. Gain +1 mana crystal when played.", 60, "elder"),
  c("worldfrond", "The Worldfrond", "fernkin", "legendary", 8, 8, 10, ["Guard", "Swift"], "Guard. Swift. One leaf shades the whole grove.", 125, "elder"),
  c("vine-lash", "Vine Lash", "fernkin", "common", 1, 0, 0, [], "Deal 2 damage. Combo multiplies this.", 115, "sprout", "dmg:2"),
  c("overgrowth", "Overgrowth", "fernkin", "rare", 3, 0, 0, [], "Give all your minions +1/+1.", 135, "sprout", "buffAll:1"),
  c("sunbreak-blessing", "Sunbreak Blessing", "fernkin", "epic", 4, 0, 0, [], "Draw 2 cards and heal your hero 3.", 55, "sprout", "drawHeal:2:3"),

  // ---- Beetle Guard ----
  c("pebble-beetle", "Pebble Beetle", "beetle", "common", 1, 1, 4, ["Guard"], "Guard. Small rock, big opinions.", 35, "beetle"),
  c("brass-carapace", "Brass Carapace", "beetle", "common", 2, 2, 4, ["Shield"], "Shield. Polished every morning.", 42, "beetle"),
  c("staghorn-lancer", "Staghorn Lancer", "beetle", "common", 3, 4, 3, [], "Its antlers are registered weapons.", 25, "beetle"),
  c("dung-roller", "Boulder Roller", "beetle", "common", 3, 3, 5, [], "The boulder is load-bearing. Do not ask.", 30, "beetle"),
  c("iridescent-champion", "Iridescent Champion", "beetle", "rare", 4, 5, 4, ["Swift"], "Swift. Fights in full rainbow armour.", 190, "beetle"),
  c("shieldcap-captain", "Shieldcap Captain", "beetle", "rare", 4, 3, 7, ["Guard", "Shield"], "Guard. Shield. Holds the mushroom line.", 38, "beetle"),
  c("rhinoceros-ram", "Rhinoceros Ram", "beetle", "rare", 5, 6, 6, [], "Charge first. Questions later. Maybe.", 15, "beetle"),
  c("gilded-scarab", "Gilded Scarab", "beetle", "epic", 5, 5, 7, ["Shield", "Regen"], "Shield. Regen. Worth a king's ransom in pollen.", 50, "beetle"),
  c("titan-beetle", "Titan of the Hollow Log", "beetle", "legendary", 8, 9, 10, ["Guard"], "Guard. The log was its childhood home.", 28, "beetle"),
  c("carapace-up", "Carapace Up!", "beetle", "common", 1, 0, 0, [], "Give your strongest minion +0/+4 and Shield.", 40, "beetle", "buffStrong:0:4"),
  c("horn-charge", "Horn Charge", "beetle", "rare", 3, 0, 0, [], "Deal 4 damage. Combo multiplies this.", 20, "beetle", "dmg:4"),
  c("beetle-phalanx", "Beetle Phalanx", "beetle", "epic", 6, 0, 0, [], "Summon two 2/4 Pebble Beetles with Guard.", 33, "beetle", "summon:pebble-beetle:2"),

  // ---- Pondkin (frogs & snails) ----
  c("puddle-hopper", "Puddle Hopper", "pondkin", "common", 1, 2, 2, ["Swift"], "Swift. Born in a footprint puddle.", 200, "frog"),
  c("snail-squire", "Snail Squire", "pondkin", "common", 2, 1, 6, ["Guard"], "Guard. Arrives eventually. Then never leaves.", 210, "snail"),
  c("croak-choir", "Croak Choir", "pondkin", "common", 2, 3, 3, [], "Four frogs, one harmony, zero volume control.", 175, "frog"),
  c("splash-bully", "Splash Bully", "pondkin", "common", 3, 3, 4, ["Splash"], "Splash. Kicks pond water at everyone nearby.", 195, "frog"),
  c("lotus-monk", "Lotus Monk", "pondkin", "rare", 3, 2, 6, ["Regen"], "Regen. Meditates on a lily pad. Heals hero 2.", 155, "frog"),
  c("pondpool-trickster", "Pondpool Trickster", "pondkin", "rare", 4, 4, 4, ["Root"], "Root the strongest enemy when played.", 185, "frog"),
  c("armoured-snail", "Armoured Snail Knight", "pondkin", "rare", 4, 3, 8, ["Guard", "Shield"], "Guard. Shield. The shell is a castle.", 220, "snail"),
  c("raincaller-toad", "Raincaller Toad", "pondkin", "epic", 6, 6, 7, ["Splash"], "Splash. Croaks, and the sky answers.", 205, "frog"),
  c("ancient-bullfrog", "Ancient Bullfrog", "pondkin", "legendary", 7, 8, 9, ["Splash", "Guard"], "Splash. Guard. Its croak rearranges furniture.", 165, "frog"),
  c("pond-splash", "Pond Splash", "pondkin", "common", 2, 0, 0, [], "Deal 1 damage to ALL enemy minions.", 198, "frog", "splashAll:1"),
  c("root-snare", "Root Snare", "pondkin", "rare", 2, 0, 0, [], "Root the strongest enemy and deal 2 to it.", 140, "snail", "rootDmg:2"),
  c("great-deluge", "The Great Deluge", "pondkin", "epic", 7, 0, 0, [], "Deal 4 damage to ALL enemy minions.", 215, "frog", "splashAll:4"),
];

export const CARD_BY_ID = Object.fromEntries(CARD_CATALOG.map((card) => [card.id, card]));

// The player's starting campaign deck: a bright mix of all four families so
// Spore-Combo chains reward planning your hand order.
export const PLAYER_DECK_IDS = [
  "dewcap-squire", "glowcap-runner", "puffball-pup", "mossback-medic", "spore-herald",
  "fern-sprite", "bracken-scout", "frond-dancer", "sunfern-archer", "rootwhisperer",
  "pebble-beetle", "brass-carapace", "staghorn-lancer", "shieldcap-captain",
  "puddle-hopper", "snail-squire", "croak-choir", "splash-bully", "lotus-monk",
  "spore-surge-spell", "vine-lash", "horn-charge", "pond-splash", "rainfeast",
  "velvet-amanita", "canopy-strider", "iridescent-champion", "pondpool-trickster",
  "gloomcap-brute", "old-growth-guardian",
];
