export type ChapterId = 'top' | 'about' | 'product' | 'spice' | 'shop';

export interface ChapterItem {
  id: ChapterId;
  label: string;
  scrollProgress: number;
  rangeStart: number;
  rangeEnd: number;
}

export const CHAPTERS: readonly ChapterItem[] = [
  { id: 'top', label: 'PAGE TOP', scrollProgress: 0.0, rangeStart: 0.0, rangeEnd: 0.14 },
  { id: 'about', label: 'ABOUT', scrollProgress: 0.24, rangeStart: 0.14, rangeEnd: 0.48 },
  { id: 'product', label: 'PRODUCT', scrollProgress: 0.58, rangeStart: 0.48, rangeEnd: 0.72 },
  { id: 'spice', label: 'SPICE', scrollProgress: 0.81, rangeStart: 0.72, rangeEnd: 0.91 },
  { id: 'shop', label: 'SHOP', scrollProgress: 1.0, rangeStart: 0.91, rangeEnd: 1.01 },
];

export type ProductLine = 'straight' | 'airy';

export interface ProductItem {
  id: string;
  line: ProductLine;
  lineLabel: string;
  category: 'SHAMPOO' | 'TREATMENT' | 'SERUM OIL';
  nameJa: string;
  nameEn: string;
  volume: string;
  priceYen: number;
  scentJa: string;
  scentEn: string;
  finishNote: string;
  description: string;
  keySpices: string[];
  liquidHex: string;
  labelTone: string;
}

export const PRODUCTS: readonly ProductItem[] = [
  {
    id: 'straight-shampoo',
    line: 'straight',
    lineLabel: 'STRAIGHT',
    category: 'SHAMPOO',
    nameJa: 'Botanical Scalp Serum Shampoo — Straight',
    nameEn: 'Botanical Scalp Serum Shampoo — Straight',
    volume: '490mL',
    priceYen: 1760,
    scentJa: 'Mandarin & Clove',
    scentEn: 'Mandarin & Clove',
    finishNote: 'Calms frizz for sleek, luminous hair',
    description:
      'Fine amino-acid spice lather gently lifts scalp impurities while our Moisture Spice Serum hydrates deeply to tame waves, dryness, and mature frizz.',
    keySpices: ['Clove Extract', 'Turmeric Root', 'Ginger Root'],
    liquidHex: '#e2cb91',
    labelTone: '#f3ead6',
  },
  {
    id: 'straight-treatment',
    line: 'straight',
    lineLabel: 'STRAIGHT',
    category: 'TREATMENT',
    nameJa: 'Botanical Scalp Serum Treatment — Straight',
    nameEn: 'Botanical Scalp Serum Treatment — Straight',
    volume: '490g',
    priceYen: 1760,
    scentJa: 'Jasmine & Clove',
    scentEn: 'Jasmine & Clove',
    finishNote: 'Silky manageability with rich moisture',
    description:
      'A gentle botanical formula safe for scalp massage. Smooths uneven cuticles and delivers balanced hydration for an effortlessly straight, weightless finish.',
    keySpices: ['Clove Extract', 'Star Anise Fruit', 'Rice Bran Oil'],
    liquidHex: '#eadec2',
    labelTone: '#f5efe2',
  },
  {
    id: 'airy-shampoo',
    line: 'airy',
    lineLabel: 'AIRY',
    category: 'SHAMPOO',
    nameJa: 'Botanical Scalp Serum Shampoo — Airy',
    nameEn: 'Botanical Scalp Serum Shampoo — Airy',
    volume: '490mL',
    priceYen: 1760,
    scentJa: 'Mandarin & Cardamom',
    scentEn: 'Mandarin & Cardamom',
    finishNote: 'Root lift with soft, weightless shine',
    description:
      'Restores natural bounce and body to fine, flat-prone hair. Crisp green cardamom and bright citrus notes transform your daily wash into a calming ritual.',
    keySpices: ['Cardamom Seed', 'Star Anise Fruit', 'Ginger Root'],
    liquidHex: '#d5d292',
    labelTone: '#f1f0dc',
  },
  {
    id: 'airy-treatment',
    line: 'airy',
    lineLabel: 'AIRY',
    category: 'TREATMENT',
    nameJa: 'Botanical Scalp Serum Treatment — Airy',
    nameEn: 'Botanical Scalp Serum Treatment — Airy',
    volume: '490g',
    priceYen: 1760,
    scentJa: 'Jasmine & Cardamom',
    scentEn: 'Jasmine & Cardamom',
    finishNote: 'Soft, airy volume from root to tip',
    description:
      'Balances scalp moisture and sebum while replenishing strands with plant-derived proteins for a naturally lifted, touchably soft silhouette after drying.',
    keySpices: ['Cardamom Seed', 'Turmeric Root', 'Mandarin Peel'],
    liquidHex: '#e5e3bd',
    labelTone: '#f4f3e4',
  },
  {
    id: 'multi-oil',
    line: 'straight',
    lineLabel: 'ALL TYPES',
    category: 'SERUM OIL',
    nameJa: 'Botanical Multi Spice Oil',
    nameEn: 'Botanical Multi Spice Oil',
    volume: '60mL',
    priceYen: 1980,
    scentJa: 'Mandarin & Star Anise',
    scentEn: 'Mandarin & Star Anise',
    finishNote: 'Dewy radiance for hair, scalp, and body',
    description:
      'A golden blend of aromatic spice oils. Use before blow-drying for heat protection and repair, or work through dry ends for glossy morning definition.',
    keySpices: ['Star Anise Oil', 'Clove Leaf Oil', 'Jojoba Seed Oil'],
    liquidHex: '#d9ba74',
    labelTone: '#f2e8d2',
  },
];

export type SpiceKind = 'anise' | 'cardamom' | 'clove' | 'turmeric' | 'pepper';

export interface SpiceInfo {
  id: string;
  kind: SpiceKind;
  nameJa: string;
  nameEn: string;
  scientificName: string;
  origin: string;
  partUsed: string;
  aromaNote: string;
  benefitTitle: string;
  description: string;
  accentHex: string;
  intensity: {
    warmth: number;
    freshness: number;
    moisture: number;
  };
}

export const SPICES: readonly SpiceInfo[] = [
  {
    id: 'star-anise',
    kind: 'anise',
    nameJa: 'Star Anise',
    nameEn: 'STAR ANISE',
    scientificName: 'Illicium verum',
    origin: 'Southern China & Vietnam Highlands',
    partUsed: 'Eight-pointed dried fruit',
    aromaNote: 'Sweet, deep herbal & balsamic',
    benefitTitle: 'Replenishes scalp hydration for lasting shine',
    description:
      'Treasured for centuries for its restorative botanical compounds, this sculptural eight-point fruit gently envelops dry mature scalps to support resilience and natural luster.',
    accentHex: '#633720',
    intensity: { warmth: 88, freshness: 52, moisture: 92 },
  },
  {
    id: 'cardamom',
    kind: 'cardamom',
    nameJa: 'Green Cardamom',
    nameEn: 'GREEN CARDAMOM',
    scientificName: 'Elettaria cardamomum',
    origin: 'Western Ghats, Southern India',
    partUsed: 'Early-harvest green pods & seeds',
    aromaNote: 'Crisp citrus & green aromatic spice',
    benefitTitle: 'Clarifying freshness from the Queen of Spices',
    description:
      'Harvested while vibrant sage-green, cardamom pods hold refined aromatic oils that refresh congested scalps and encourage light, airy bounce from the root.',
    accentHex: '#7d8a4b',
    intensity: { warmth: 45, freshness: 94, moisture: 76 },
  },
  {
    id: 'clove',
    kind: 'clove',
    nameJa: 'Clove',
    nameEn: 'CLOVE',
    scientificName: 'Syzygium aromaticum',
    origin: 'Maluku Islands, Indonesia',
    partUsed: 'Sun-dried unopened flower buds',
    aromaNote: 'Warm, grounded woody spice',
    benefitTitle: 'Rich botanical polyphenols for aging-care support',
    description:
      'Hand-picked just before bloom and slowly cured under tropical sun. Dense with protective polyphenols, clove extract comforts sensitive scalps and locks in deep moisture.',
    accentHex: '#4f2a1d',
    intensity: { warmth: 96, freshness: 38, moisture: 88 },
  },
  {
    id: 'turmeric',
    kind: 'turmeric',
    nameJa: 'Turmeric',
    nameEn: 'TURMERIC',
    scientificName: 'Curcuma longa',
    origin: 'Okinawa & Southeast Asia',
    partUsed: 'Golden rhizome root',
    aromaNote: 'Earthy, radiant & comforting',
    benefitTitle: 'Sun-ripened golden root that strengthens from within',
    description:
      'Infused with vibrant turmeric rhizome extract to shield the scalp from dryness and daily environmental stress, nurturing supple, sleek hair strand by strand.',
    accentHex: '#b98532',
    intensity: { warmth: 84, freshness: 42, moisture: 90 },
  },
  {
    id: 'pepper',
    kind: 'pepper',
    nameJa: 'Pink Pepper & Ginger',
    nameEn: 'PEPPER & GINGER',
    scientificName: 'Schinus molle / Zingiber',
    origin: 'Madagascar & Kochi, Japan',
    partUsed: 'Ripe berries & ginger rhizome',
    aromaNote: 'Sparkling, softly fruity spice accent',
    benefitTitle: 'Gentle warming ritual for a supple scalp',
    description:
      'Pairs delicately sweet pink pepper with aromatic ginger root. Ideal alongside a daily scalp massage to maintain a balanced, hydrated foundation for healthy growth.',
    accentHex: '#9d5342',
    intensity: { warmth: 78, freshness: 72, moisture: 82 },
  },
];
