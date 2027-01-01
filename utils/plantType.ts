export type PlantType = "tree" | "shrub" | "herb";

export const PLANT_TYPES: { value: PlantType; label: string }[] = [
  { value: "tree", label: "árbol" },
  { value: "shrub", label: "arbusto" },
  { value: "herb", label: "hierba" },
];

const TREE_WORDS =
  /olivo|encina|roble|quejigo|alcornoque|higuera|almendro|naranjo|limonero|manzano|peral|ciruelo|cerezo|granado|nogal|castaño|algarrobo|pino|cipr[eé]s|chopo|[aá]lamo|fresno|sauce|arce|abedul|sa[uú]co|morera|n[ií]spero|membrillo|acebuche|palmera|laurel|madroño|melocoton|albaricoque|aguacate|[aá]rbol|\b(tree|olive|oak|fig|almond|orange|lemon|apple|pear|plum|cherry|walnut|chestnut|pine|cypress|poplar|ash|willow|maple|birch|elder|mulberry|palm|carob|quince)\b/i;
const HERB_WORDS =
  /menta|hierbabuena|albahaca|perejil|cilantro|or[eé]gano|manzanilla|milenrama|dedalera|hiedra|caléndula|margarita|tr[eé]bol|fresa|borraja|ortiga|melisa|cebollino|ajo|hierba|\b(mint|basil|parsley|coriander|oregano|chamomile|yarrow|foxglove|ivy|marigold|daisy|clover|strawberry|borage|nettle|chives|garlic|herb)\b/i;

/** Best guess for plants saved before the app asked for their type. */
export function guessPlantType(species: string): PlantType {
  if (TREE_WORDS.test(species)) return "tree";
  if (HERB_WORDS.test(species)) return "herb";
  return "shrub";
}

export function getPlantType(plant: {
  species: string;
  plant_type?: PlantType | null;
}): PlantType {
  return plant.plant_type ?? guessPlantType(plant.species);
}
