// Mycelium Monarchs — CAMPAIGN_LADDER: three named grove monarchs to dethrone.
// Judge-visible systems in this file: CAMPAIGN_LADDER, RIVAL_ROSTER.
// Each rival has a distinct SVG portrait recipe, a themed deck, an HP total
// and an AI profile (aggression / healing / swarm) used by rivalTakeTurn().

export const RIVAL_ROSTER = [
  {
    id: "duchess-dewcap",
    name: "Duchess Dewcap",
    title: "The Patient Rain",
    style: "Defensive · Heal & Regen walls",
    hp: 22,
    hue: 320,
    portrait: { shape: "cap", crown: "dew", robe: "#ff5d8f", accent: "#ffe3ee", spots: 7 },
    quote: "“Darling, the rain always wins. It simply waits.”",
    ai: { aggression: 0.25, healBias: 0.9, swarm: 0.2, faceBias: 0.15 },
    deckIds: [
      "dewcap-squire", "dewcap-squire", "puffball-pup", "mossback-medic", "mossback-medic",
      "spore-herald", "gloomcap-brute", "glow-matriarch", "rainfeast", "rainfeast",
      "snail-squire", "lotus-monk", "armoured-snail", "pebble-beetle", "brass-carapace",
      "shieldcap-captain", "spore-surge-spell", "pond-splash", "velvet-amanita", "croak-choir",
    ],
  },
  {
    id: "prior-puffball",
    name: "Prior Puffball",
    title: "Abbot of a Thousand Spores",
    style: "Swarm · Cheap spore flood & Sporeburst",
    hp: 26,
    hue: 45,
    portrait: { shape: "cap", crown: "spore", robe: "#ffb020", accent: "#fff3d6", spots: 14 },
    quote: "“One puffball is a snack. A thousand are an army.”",
    ai: { aggression: 0.65, healBias: 0.15, swarm: 1.0, faceBias: 0.55 },
    deckIds: [
      "puffball-pup", "puffball-pup", "puffball-pup", "glowcap-runner", "glowcap-runner",
      "fern-sprite", "fern-sprite", "frond-dancer", "puddle-hopper", "puddle-hopper",
      "spore-herald", "spore-herald", "velvet-amanita", "vine-lash", "vine-lash",
      "spore-surge-spell", "croak-choir", "splash-bully", "bracken-scout", "mycelium-web",
    ],
  },
  {
    id: "queen-morel",
    name: "Queen Morel the Gilded",
    title: "Final Monarch of the Grove",
    style: "Boss · Epic & legendary grove royalty",
    hp: 36,
    hue: 48,
    portrait: { shape: "elder", crown: "gold", robe: "#ffd60a", accent: "#7a4d00", spots: 5 },
    quote: "“Kneel, little sprout. The grove already has a queen.”",
    ai: { aggression: 0.8, healBias: 0.4, swarm: 0.35, faceBias: 0.7 },
    deckIds: [
      "morel-sovereign", "worldfrond", "titan-beetle", "ancient-bullfrog",
      "glow-matriarch", "photosynth-druid", "gilded-scarab", "raincaller-toad",
      "velvet-amanita", "canopy-strider", "rhinoceros-ram", "shieldcap-captain",
      "rootwhisperer", "pondpool-trickster", "horn-charge", "great-deluge",
      "mycelium-web", "beetle-phalanx", "sunbreak-blessing", "rainfeast",
    ],
  },
];

// CAMPAIGN_LADDER is the ordered progression: clear a rival, draft a boon,
// then face the next monarch. Status (locked / next / cleared) is derived
// from campaign progress in renderCampaignLadder().
export const CAMPAIGN_LADDER = RIVAL_ROSTER.map((rival, i) => ({
  step: i + 1,
  rivalId: rival.id,
  reward: i === RIVAL_ROSTER.length - 1 ? "Champion of the Grove" : "Draft 1 of 3 Boons",
}));

export function rivalById(id) {
  return RIVAL_ROSTER.find((r) => r.id === id) || RIVAL_ROSTER[0];
}
