import type { PlantType } from "@/utils/plantType";
import type { ImageSourcePropType } from "react-native";

export interface PlantSpecies {
  /** What plants are saved as. Different for every species. */
  name: string;
  scientificName: string;
  type: PlantType;
  image: ImageSourcePropType;
  /** Scientific, Spanish and English names, without accents or capitals. */
  names: string[];
}

/** For plants without a marker of their own. */
const DEFAULT_MARKER: ImageSourcePropType = require("@/assets/images/3D-tree.png");

// The 50 most common plants recorded in Obejo, most common first, and then
// others that are grown there.
// The pictures are made by scripts/markers/make_markers.py.
const PLANT_SPECIES: PlantSpecies[] = [
  {
    name: "encina",
    scientificName: "Quercus rotundifolia",
    type: "tree",
    image: require("@/assets/images/markers/quercus-rotundifolia.png"),
    names: [
      "quercus rotundifolia",
      "quercus ilex",
      "quercus ballota",
      "encina",
      "carrasca",
      "chaparro",
      "holm oak",
      "holly oak",
    ],
  },
  {
    name: "jara pringosa",
    scientificName: "Cistus ladanifer",
    type: "shrub",
    image: require("@/assets/images/markers/cistus-ladanifer.png"),
    names: [
      "cistus ladanifer",
      "jara pringosa",
      "jara",
      "gum rockrose",
      "gum cistus",
    ],
  },
  {
    name: "lentisco",
    scientificName: "Pistacia lentiscus",
    type: "shrub",
    image: require("@/assets/images/markers/pistacia-lentiscus.png"),
    names: [
      "pistacia lentiscus",
      "lentisco",
      "mastic",
      "mastic tree",
      "lentisk",
    ],
  },
  {
    name: "jara blanca",
    scientificName: "Cistus albidus",
    type: "shrub",
    image: require("@/assets/images/markers/cistus-albidus.png"),
    names: [
      "cistus albidus",
      "jara blanca",
      "jara estepa",
      "grey leaved cistus",
      "white leaved rockrose",
    ],
  },
  {
    name: "romero",
    scientificName: "Salvia rosmarinus",
    type: "shrub",
    image: require("@/assets/images/markers/salvia-rosmarinus.png"),
    names: [
      "salvia rosmarinus",
      "rosmarinus officinalis",
      "romero",
      "rosemary",
    ],
  },
  {
    name: "madroño",
    scientificName: "Arbutus unedo",
    type: "tree",
    image: require("@/assets/images/markers/arbutus-unedo.png"),
    names: ["arbutus unedo", "madrono", "strawberry tree"],
  },
  {
    name: "coscoja",
    scientificName: "Quercus coccifera",
    type: "shrub",
    image: require("@/assets/images/markers/quercus-coccifera.png"),
    names: ["quercus coccifera", "coscoja", "kermes oak"],
  },
  {
    name: "pino piñonero",
    scientificName: "Pinus pinea",
    type: "tree",
    image: require("@/assets/images/markers/pinus-pinea.png"),
    names: ["pinus pinea", "pino pinonero", "stone pine", "umbrella pine"],
  },
  {
    name: "adelfa",
    scientificName: "Nerium oleander",
    type: "shrub",
    image: require("@/assets/images/markers/nerium-oleander.png"),
    names: ["nerium oleander", "adelfa", "oleander"],
  },
  {
    name: "cantueso largo",
    scientificName: "Lavandula pedunculata",
    type: "shrub",
    image: require("@/assets/images/markers/lavandula-pedunculata.png"),
    names: [
      "lavandula pedunculata",
      "lavandula stoechas subsp pedunculata",
      "cantueso largo",
      "cantueso de pedunculo largo",
      "tomillo borriquero",
    ],
  },
  {
    name: "aulaga",
    scientificName: "Genista hirsuta",
    type: "shrub",
    image: require("@/assets/images/markers/genista-hirsuta.png"),
    names: ["genista hirsuta", "aulaga", "aulaga merina"],
  },
  {
    name: "quejigo",
    scientificName: "Quercus faginea",
    type: "tree",
    image: require("@/assets/images/markers/quercus-faginea.png"),
    names: ["quercus faginea", "quejigo", "portuguese oak", "gall oak"],
  },
  {
    name: "jaguarzo morisco",
    scientificName: "Cistus salviifolius",
    type: "shrub",
    image: require("@/assets/images/markers/cistus-salviifolius.png"),
    names: [
      "cistus salviifolius",
      "jaguarzo morisco",
      "sage leaved rockrose",
    ],
  },
  {
    name: "mejorana silvestre",
    scientificName: "Thymus mastichina",
    type: "shrub",
    image: require("@/assets/images/markers/thymus-mastichina.png"),
    names: [
      "thymus mastichina",
      "mejorana silvestre",
      "tomillo blanco",
      "tomillo salsero",
      "almoraduj",
      "mastic thyme",
      "spanish marjoram",
    ],
  },
  {
    name: "matagallo",
    scientificName: "Phlomis purpurea",
    type: "shrub",
    image: require("@/assets/images/markers/phlomis-purpurea.png"),
    names: [
      "phlomis purpurea",
      "matagallo",
      "purple phlomis",
      "purple jerusalem sage",
    ],
  },
  {
    name: "jaguarzo negro",
    scientificName: "Cistus monspeliensis",
    type: "shrub",
    image: require("@/assets/images/markers/cistus-monspeliensis.png"),
    names: [
      "cistus monspeliensis",
      "jaguarzo negro",
      "montpellier cistus",
      "montpellier rockrose",
    ],
  },
  {
    name: "cantueso",
    scientificName: "Lavandula stoechas",
    type: "shrub",
    image: require("@/assets/images/markers/lavandula-stoechas.png"),
    names: [
      "lavandula stoechas",
      "cantueso",
      "lavanda",
      "lavender",
      "spanish lavender",
      "french lavender",
    ],
  },
  {
    name: "retama amarilla",
    scientificName: "Retama sphaerocarpa",
    type: "shrub",
    image: require("@/assets/images/markers/retama-sphaerocarpa.png"),
    names: [
      "retama sphaerocarpa",
      "retama",
      "retama amarilla",
      "retama comun",
      "yellow retama",
    ],
  },
  {
    name: "trébol campestre",
    scientificName: "Trifolium campestre",
    type: "herb",
    image: require("@/assets/images/markers/trifolium-campestre.png"),
    names: [
      "trifolium campestre",
      "trebol campestre",
      "trebol amarillo",
      "hop trefoil",
    ],
  },
  {
    name: "alcornoque",
    scientificName: "Quercus suber",
    type: "tree",
    image: require("@/assets/images/markers/quercus-suber.png"),
    names: ["quercus suber", "alcornoque", "cork oak"],
  },
  {
    name: "pino resinero",
    scientificName: "Pinus pinaster",
    type: "tree",
    image: require("@/assets/images/markers/pinus-pinaster.png"),
    names: [
      "pinus pinaster",
      "pino resinero",
      "pino negral",
      "pino rodeno",
      "pino maritimo",
      "maritime pine",
    ],
  },
  {
    name: "fresno",
    scientificName: "Fraxinus angustifolia",
    type: "tree",
    image: require("@/assets/images/markers/fraxinus-angustifolia.png"),
    names: [
      "fraxinus angustifolia",
      "fresno",
      "narrow leaved ash",
      "ash tree",
    ],
  },
  {
    name: "álamo negro",
    scientificName: "Populus nigra",
    type: "tree",
    image: require("@/assets/images/markers/populus-nigra.png"),
    names: [
      "populus nigra",
      "alamo negro",
      "chopo",
      "chopo negro",
      "black poplar",
      "lombardy poplar",
    ],
  },
  {
    name: "zumillo",
    scientificName: "Thapsia villosa",
    type: "herb",
    image: require("@/assets/images/markers/thapsia-villosa.png"),
    names: [
      "thapsia villosa",
      "zumillo",
      "canaheja",
      "villous deadly carrot",
    ],
  },
  {
    name: "hierba turmera",
    scientificName: "Tuberaria guttata",
    type: "herb",
    image: require("@/assets/images/markers/tuberaria-guttata.png"),
    names: [
      "tuberaria guttata",
      "hierba turmera",
      "spotted rockrose",
      "spotted rock rose",
    ],
  },
  {
    name: "llantén pie de liebre",
    scientificName: "Plantago lagopus",
    type: "herb",
    image: require("@/assets/images/markers/plantago-lagopus.png"),
    names: [
      "plantago lagopus",
      "llanten pie de liebre",
      "hares foot plantain",
    ],
  },
  {
    name: "viborera",
    scientificName: "Echium plantagineum",
    type: "herb",
    image: require("@/assets/images/markers/echium-plantagineum.png"),
    names: [
      "echium plantagineum",
      "viborera",
      "purple vipers bugloss",
      "vipers bugloss",
    ],
  },
  {
    name: "hierba de San Roberto",
    scientificName: "Geranium purpureum",
    type: "herb",
    image: require("@/assets/images/markers/geranium-purpureum.png"),
    names: ["geranium purpureum", "hierba de san roberto", "little robin"],
  },
  {
    name: "brezo blanco",
    scientificName: "Erica arborea",
    type: "shrub",
    image: require("@/assets/images/markers/erica-arborea.png"),
    names: [
      "erica arborea",
      "brezo blanco",
      "brezo",
      "tree heath",
      "tree heather",
    ],
  },
  {
    name: "cornicabra",
    scientificName: "Pistacia terebinthus",
    type: "shrub",
    image: require("@/assets/images/markers/pistacia-terebinthus.png"),
    names: [
      "pistacia terebinthus",
      "cornicabra",
      "terebinto",
      "terebinth",
      "turpentine tree",
    ],
  },
  {
    name: "mirto",
    scientificName: "Myrtus communis",
    type: "shrub",
    image: require("@/assets/images/markers/myrtus-communis.png"),
    names: [
      "myrtus communis",
      "mirto",
      "arrayan",
      "myrtle",
      "common myrtle",
    ],
  },
  {
    name: "torvisco",
    scientificName: "Daphne gnidium",
    type: "shrub",
    image: require("@/assets/images/markers/daphne-gnidium.png"),
    names: ["daphne gnidium", "torvisco", "flax leaved daphne"],
  },
  {
    name: "escoba rubia",
    scientificName: "Cytisus scoparius",
    type: "shrub",
    image: require("@/assets/images/markers/cytisus-scoparius.png"),
    names: [
      "cytisus scoparius",
      "escoba rubia",
      "escoba negra",
      "retama negra",
      "scotch broom",
      "common broom",
    ],
  },
  {
    name: "pie de liebre",
    scientificName: "Trifolium arvense",
    type: "herb",
    image: require("@/assets/images/markers/trifolium-arvense.png"),
    names: ["trifolium arvense", "pie de liebre", "hares foot clover"],
  },
  {
    name: "geranio de los caminos",
    scientificName: "Geranium molle",
    type: "herb",
    image: require("@/assets/images/markers/geranium-molle.png"),
    names: [
      "geranium molle",
      "geranio de los caminos",
      "doves foot cranesbill",
      "dovesfoot geranium",
    ],
  },
  {
    name: "eucalipto rojo",
    scientificName: "Eucalyptus camaldulensis",
    type: "tree",
    image: require("@/assets/images/markers/eucalyptus-camaldulensis.png"),
    names: [
      "eucalyptus camaldulensis",
      "eucalipto",
      "eucalipto rojo",
      "eucalyptus",
      "river red gum",
    ],
  },
  {
    name: "serradella",
    scientificName: "Ornithopus compressus",
    type: "herb",
    image: require("@/assets/images/markers/ornithopus-compressus.png"),
    names: [
      "ornithopus compressus",
      "serradella",
      "serradela amarilla",
      "yellow serradella",
    ],
  },
  {
    name: "trébol estrellado",
    scientificName: "Trifolium stellatum",
    type: "herb",
    image: require("@/assets/images/markers/trifolium-stellatum.png"),
    names: [
      "trifolium stellatum",
      "trebol estrellado",
      "star clover",
      "starry clover",
    ],
  },
  {
    name: "trébol aglomerado",
    scientificName: "Trifolium glomeratum",
    type: "herb",
    image: require("@/assets/images/markers/trifolium-glomeratum.png"),
    names: [
      "trifolium glomeratum",
      "trebol aglomerado",
      "clustered clover",
    ],
  },
  {
    name: "estrellamar",
    scientificName: "Plantago coronopus",
    type: "herb",
    image: require("@/assets/images/markers/plantago-coronopus.png"),
    names: [
      "plantago coronopus",
      "estrellamar",
      "estrella de mar",
      "bucks horn plantain",
    ],
  },
  {
    name: "olivo",
    scientificName: "Olea europaea",
    type: "tree",
    image: require("@/assets/images/markers/olea-europaea.png"),
    names: [
      "olea europaea",
      "olivo",
      "acebuche",
      "olive",
      "olive tree",
      "wild olive",
    ],
  },
  {
    name: "jara rizada",
    scientificName: "Cistus crispus",
    type: "shrub",
    image: require("@/assets/images/markers/cistus-crispus.png"),
    names: [
      "cistus crispus",
      "jara rizada",
      "jaguarzo prieto",
      "curled leaved rockrose",
    ],
  },
  {
    name: "jarón",
    scientificName: "Cistus populifolius",
    type: "shrub",
    image: require("@/assets/images/markers/cistus-populifolius.png"),
    names: [
      "cistus populifolius",
      "jaron",
      "jara cervuna",
      "poplar leaved rockrose",
    ],
  },
  {
    name: "aladierno",
    scientificName: "Rhamnus alaternus",
    type: "shrub",
    image: require("@/assets/images/markers/rhamnus-alaternus.png"),
    names: [
      "rhamnus alaternus",
      "aladierno",
      "mediterranean buckthorn",
      "italian buckthorn",
    ],
  },
  {
    name: "garbancillo",
    scientificName: "Erophaca baetica",
    type: "herb",
    image: require("@/assets/images/markers/erophaca-baetica.png"),
    names: [
      "erophaca baetica",
      "astragalus lusitanicus",
      "garbancillo",
      "iberian milk vetch",
    ],
  },
  {
    name: "pimpinela menor",
    scientificName: "Poterium sanguisorba",
    type: "herb",
    image: require("@/assets/images/markers/poterium-sanguisorba.png"),
    names: [
      "poterium sanguisorba",
      "sanguisorba minor",
      "pimpinela menor",
      "pimpinela",
      "salad burnet",
    ],
  },
  {
    name: "vinagrera",
    scientificName: "Rumex induratus",
    type: "herb",
    image: require("@/assets/images/markers/rumex-induratus.png"),
    names: ["rumex induratus", "vinagrera", "acedera redonda"],
  },
  {
    name: "geranio brillante",
    scientificName: "Geranium lucidum",
    type: "herb",
    image: require("@/assets/images/markers/geranium-lucidum.png"),
    names: ["geranium lucidum", "geranio brillante", "shining cranesbill"],
  },
  {
    name: "carretón",
    scientificName: "Medicago polymorpha",
    type: "herb",
    image: require("@/assets/images/markers/medicago-polymorpha.png"),
    names: [
      "medicago polymorpha",
      "carreton",
      "carretilla",
      "bur clover",
      "burr medic",
      "bur medick",
    ],
  },
  {
    name: "olivilla",
    scientificName: "Teucrium fruticans",
    type: "shrub",
    image: require("@/assets/images/markers/teucrium-fruticans.png"),
    names: [
      "teucrium fruticans",
      "olivilla",
      "tree germander",
      "shrubby germander",
    ],
  },
  // Others that are grown there.
  {
    name: "limonero",
    scientificName: "Citrus limon",
    type: "tree",
    image: require("@/assets/images/markers/citrus-limon.png"),
    names: ["citrus limon", "limonero", "limones", "lemon tree", "lemons"],
  },
  {
    name: "naranjo",
    scientificName: "Citrus sinensis",
    type: "tree",
    image: require("@/assets/images/markers/citrus-sinensis.png"),
    names: [
      "citrus sinensis",
      "naranjo",
      "naranja",
      "naranjas",
      "orange tree",
      "oranges",
    ],
  },
  {
    name: "palmera datilera",
    scientificName: "Phoenix dactylifera",
    type: "tree",
    image: require("@/assets/images/markers/phoenix-dactylifera.png"),
    names: [
      "phoenix dactylifera",
      "palmera",
      "palmera datilera",
      "datilera",
      "datiles",
      "date palm",
      "dates",
    ],
  },
  {
    name: "algarrobo",
    scientificName: "Ceratonia siliqua",
    type: "tree",
    image: require("@/assets/images/markers/ceratonia-siliqua.png"),
    names: [
      "ceratonia siliqua",
      "algarrobo",
      "algarroba",
      "carob",
      "carob tree",
    ],
  },
  {
    name: "vid",
    scientificName: "Vitis vinifera",
    type: "shrub",
    image: require("@/assets/images/markers/vitis-vinifera.png"),
    names: [
      "vitis vinifera",
      "vid",
      "parra",
      "uvas",
      "grapevine",
      "grape vine",
      "grapes",
    ],
  },
  {
    name: "chumbera",
    scientificName: "Opuntia ficus-indica",
    type: "shrub",
    image: require("@/assets/images/markers/opuntia-ficus-indica.png"),
    names: [
      "opuntia ficus indica",
      "chumbera",
      "higuera chumba",
      "higo chumbo",
      "nopal",
      "cactus",
      "prickly pear",
      "barbary fig",
    ],
  },
  {
    name: "girasol",
    scientificName: "Helianthus annuus",
    type: "herb",
    image: require("@/assets/images/markers/helianthus-annuus.png"),
    names: [
      "helianthus annuus",
      "girasol",
      "girasoles",
      "sunflower",
      "sunflowers",
    ],
  },
];

/** "Jara-pringosa (Cistus ladanifer)" becomes " jara pringosa cistus ladanifer ". */
function simplify(name: string) {
  const letters = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();
  return ` ${letters} `;
}

const ALPHABETICAL = [...PLANT_SPECIES].sort((a, b) =>
  a.name.localeCompare(b.name, "es"),
);

/**
 * The species with a word starting with the search in any of their names, or
 * all of them without a search. Those whose own name starts with it go first.
 */
export function searchPlantSpecies(search: string): PlantSpecies[] {
  const text = simplify(search).trimEnd();
  const startsWithText = ({ name }: PlantSpecies) =>
    simplify(name).startsWith(text);
  const matches = ALPHABETICAL.filter((species) =>
    [species.name, ...species.names].some((name) =>
      simplify(name).includes(text),
    ),
  );
  return [
    ...matches.filter(startsWithText),
    ...matches.filter((species) => !startsWithText(species)),
  ];
}

/** The species of a plant, found from whatever name it was saved with. */
export function findPlantSpecies(savedName: string): PlantSpecies | null {
  const name = simplify(savedName);
  let best: PlantSpecies | null = null;
  let bestLength = 0;
  for (const species of PLANT_SPECIES) {
    for (const known of species.names) {
      // The longest match wins, so "jara blanca" is not taken for "jara".
      if (known.length > bestLength && name.includes(` ${known} `)) {
        best = species;
        bestLength = known.length;
      }
    }
  }
  return best;
}

export const getPlantMarker = (savedName: string): ImageSourcePropType =>
  findPlantSpecies(savedName)?.image ?? DEFAULT_MARKER;

/**
 * The same for every name a species can be saved with, and fit for an address:
 * "Encina" and "holm oak" both give "quercus-rotundifolia".
 */
export const getSpeciesKey = (savedName: string): string =>
  simplify(findPlantSpecies(savedName)?.scientificName ?? savedName)
    .trim()
    .replace(/ /g, "-") || "sin-nombre";
