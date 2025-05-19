// What each waste category is, and how to deal with it. The disposal advice is written
// for Kazakhstan, where separate collection exists in the bigger cities (Almaty, Astana)
// but is still limited and varies locally — so the guidance leans on "where to take it"
// rather than assuming a bin exists on every street.

export const CATEGORIES = [
  {
    id: "plastic", name: "Plastic", color: "#f5c518",
    examples: "bottles, containers, packaging, bags",
    recyclable: true,
    bin: "Yellow bin, where separate collection exists.",
    note: "Rinse PET bottles (code 1) and HDPE (code 2) — these are the ones most readily recycled in Kazakhstan. Squash bottles and leave caps on. Plastic bags and film usually aren't accepted in street bins; take them to a supermarket collection point.",
  },
  {
    id: "paper", name: "Paper & card", color: "#4a9ff5",
    examples: "newspaper, boxes, office paper, cartons",
    recyclable: true,
    bin: "Blue bin, where available.",
    note: "Keep it dry and flatten cardboard. Greasy or food-soiled paper (pizza boxes, used napkins) goes with general waste. Tetra Pak cartons need a special stream — most bins don't take them.",
  },
  {
    id: "glass", name: "Glass", color: "#3ec16a",
    examples: "jars, bottles",
    recyclable: true,
    bin: "Green bin or a glass bank.",
    note: "Rinse it. Window glass, mirrors, ceramics and light bulbs are NOT bottle glass — keep them out, they ruin the batch.",
  },
  {
    id: "metal", name: "Metal", color: "#9a9aa3",
    examples: "cans, foil, tins",
    recyclable: true,
    bin: "With plastic/metal collection, or a scrap point.",
    note: "Aluminium cans are valuable and widely accepted — rinse and crush them. Scrap metal can go to a пункт приёма металла for cash.",
  },
  {
    id: "organic", name: "Food & organic", color: "#b5742e",
    examples: "food scraps, peelings, garden waste",
    recyclable: false,
    bin: "General waste, or compost it.",
    note: "There's little municipal composting in Kazakhstan yet, so this usually goes to landfill. If you have a garden or dacha, composting peelings and garden waste keeps it out of the bin entirely.",
  },
  {
    id: "ewaste", name: "E-waste & batteries", color: "#f04d4d",
    examples: "batteries, chargers, phones, cables",
    recyclable: true,
    bin: "NEVER the normal bin — a collection point.",
    note: "Batteries and electronics leak heavy metals. Many electronics shops and malls in Almaty and Astana have battery collection boxes. Phones and laptops can go to e-waste recyclers.",
  },
  {
    id: "general", name: "General waste", color: "#6a6a72",
    examples: "mixed, dirty or non-recyclable items",
    recyclable: false,
    bin: "General (grey/black) bin.",
    note: "If it's dirty, mixed-material, or you're genuinely not sure and it isn't a battery or electronic — this is where it goes. When unsure between here and recycling, 'general' is the safe default: one wrong item can spoil a whole recycling batch.",
  },
];

const BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function lookup(id) {
  return BY_ID[id] || null;
}

export function categoryNames() {
  return CATEGORIES.map((c) => c.name);
}
