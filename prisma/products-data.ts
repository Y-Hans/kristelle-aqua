import { Field, Mode, type Spec } from "../lib/common";

export type CatalogItem = {
  slug: string;
  name: string;
  category: string;
  description: string;
  images: string[];
  mode: Mode;
  price: number | null;
  variants?: { label: string; price: number }[];
  specs?: { name: string; value: string; unit?: string }[];
};

const tech = { name: "Mineral tech", value: "Zinc, Copper & Alkaline" };

export const catalogCategories = [
  { name: "Domestic RO", quoteOnly: false },
  { name: "Industrial RO", quoteOnly: false },
  { name: "Water Cooler", quoteOnly: true },
  { name: "Geyser", quoteOnly: true },
  { name: "Other", quoteOnly: false },
];

export const catalogProducts: CatalogItem[] = [
  // --- Domestic RO (Priced from 24 Dec 2026 chat) ---
  {
    slug: "dolphin-gold",
    name: "Dolphin Gold+ Water Purifier",
    category: "Domestic RO",
    description:
      "Classic wall-mount water purifier with transparent blue storage tank and Zinc, Copper & Alkaline filtration. Available in Purifier and full RO configurations.",
    images: ["/products/dolphin-gold.webp"],
    mode: Mode.FIXED_PRICE,
    price: 4500,
    variants: [
      { label: "Purifier", price: 4500 },
      { label: "RO", price: 6500 },
    ],
    specs: [tech, { name: "Mount", value: "Wall mount" }],
  },
  {
    slug: "aqua-2090",
    name: "Aqua 2090 Water Purifier",
    category: "Domestic RO",
    description:
      "Sleek 10 L detachable-tank water purifier with RO + Copper + Alkaline technology. Available in Mirror Black, Deep Purple, Premium Grey, Blue, Aqua Green, and Black.",
    images: ["/products/aqua-2090.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6500,
    variants: [
      { label: "Purifier", price: 6500 },
      { label: "RO", price: 8500 },
    ],
    specs: [
      tech,
      { name: "Storage tank", value: "10", unit: "L" },
      { name: "Colors", value: "6 options" },
    ],
  },
  {
    slug: "aqua-v5",
    name: "Aqua V5 Water Purifier",
    category: "Domestic RO",
    description:
      "Space-saving luxury wall-mount water purifier (models V 101, V 111, V 112, V 113, V 114) built with Zinc, Copper & Alkaline purification.",
    images: ["/products/aqua-v5.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6200,
    variants: [
      { label: "Purifier", price: 6200 },
      { label: "RO", price: 8300 },
    ],
    specs: [tech, { name: "Series", value: "V 101 – V 114" }],
  },
  {
    slug: "aqua-era",
    name: "Aqua Era Water Purifier",
    category: "Domestic RO",
    description:
      "Multi-stage 9 L storage tank water purifier in six premium dual-tone finishes. Available in Purifier and full RO variants.",
    images: ["/products/aqua-era.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6800,
    variants: [
      { label: "Purifier", price: 6800 },
      { label: "RO", price: 8900 },
    ],
    specs: [
      tech,
      { name: "Storage tank", value: "9", unit: "L" },
      { name: "Colors", value: "6 options" },
    ],
  },
  {
    slug: "aqua-4070",
    name: "Aqua 4070 Water Purifier",
    category: "Domestic RO",
    description:
      "Modern matte-finish water purifier in six refined shades including White, Sky Blue, Grey, Charcoal, and Olive. Zinc, Copper & Alkaline multi-stage filtration.",
    images: ["/products/aqua-4070.webp"],
    mode: Mode.FIXED_PRICE,
    price: 7000,
    variants: [
      { label: "Purifier", price: 7000 },
      { label: "RO", price: 9300 },
    ],
    specs: [tech, { name: "Finish", value: "Matte (6 colors)" }],
  },
  {
    slug: "aqua-xilent",
    name: "Aqua X-ilent Water Purifier",
    category: "Domestic RO",
    description:
      "Retro-inspired transparent & matte cabinet purifier with RO, Copper, UV, UF, and TDS control in 100% food-grade ABS plastic.",
    images: ["/products/aqua-xilent.webp"],
    mode: Mode.FIXED_PRICE,
    price: 7300,
    variants: [
      { label: "Purifier", price: 7300 },
      { label: "RO", price: 9500 },
    ],
    specs: [
      { name: "Purification", value: "RO + Copper + UV + UF + TDS" },
      { name: "Body", value: "100% food-grade ABS" },
    ],
  },
  {
    slug: "classic-5-color",
    name: "Classic LED Water Purifier",
    category: "Domestic RO",
    description:
      "Leak-proof food-grade ABS water purifier with LED indicator and mineral filter. Available in STD Green, STD Blue, Metallic Black, Metallic Cherry, and Metallic Grey.",
    images: ["/products/classic-5-color.webp"],
    mode: Mode.FIXED_PRICE,
    price: 5000,
    variants: [
      { label: "Purifier", price: 5000 },
      { label: "RO", price: 6800 },
    ],
    specs: [tech, { name: "Indicator", value: "LED" }],
  },
  {
    slug: "aqua-zuric",
    name: "Aqua Zuric 12L Water Purifier",
    category: "Domestic RO",
    description:
      "12 L storage tank purifier with Smart LED display, 3-in-1 Zinc + Copper + Alkaline cartridge, and designer front panel in solid and transparent finishes.",
    images: ["/products/aqua-zuric.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6500,
    variants: [
      { label: "Purifier", price: 6500 },
      { label: "RO", price: 9000 },
    ],
    specs: [
      tech,
      { name: "Storage tank", value: "12", unit: "L" },
      { name: "Display", value: "Smart LED" },
    ],
  },
  {
    slug: "aqua-neeo",
    name: "Aqua Neeo Water Purifier",
    category: "Domestic RO",
    description:
      "Compact LED-display water purifier available in Copper, Silver, Rose Gold, White-Black (011), and White-Blue (010) with Zinc, Copper & Alkaline filtration.",
    images: ["/products/aqua-neeo.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6500,
    variants: [
      { label: "Purifier", price: 6500 },
      { label: "RO", price: 9000 },
    ],
    specs: [
      tech,
      { name: "Display", value: "LED" },
      { name: "Colors", value: "Copper, Silver, Rose Gold, White" },
    ],
  },
  {
    slug: "aqua-orca",
    name: "Aqua Orca Water Purifier",
    category: "Domestic RO",
    description:
      "Minimalist water purifier in Pastel Green, Silver Blue, Snow White, and Slate Grey. Food-grade ABS body with easy installation and replaceable cartridges.",
    images: ["/products/aqua-orca.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6700,
    variants: [
      { label: "Purifier", price: 6700 },
      { label: "RO", price: 8800 },
    ],
    specs: [
      tech,
      { name: "Colors", value: "Pastel Green, Silver Blue, Snow White, Slate Grey" },
    ],
  },
  {
    slug: "aqua-mars",
    name: "Aqua Mars 9L Water Purifier",
    category: "Domestic RO",
    description:
      "Wall-mount or counter-top purifier with 9 L detachable tank, LED indicator, and 12–15 L/hr purification capacity in five finishes.",
    images: ["/products/aqua-mars.webp"],
    mode: Mode.FIXED_PRICE,
    price: 5800,
    variants: [
      { label: "Purifier", price: 5800 },
      { label: "RO", price: 7900 },
    ],
    specs: [
      tech,
      { name: "Storage tank", value: "9", unit: "L" },
      { name: "Capacity", value: "12–15", unit: "L/hr" },
    ],
  },
  {
    slug: "aqua-2090-raga",
    name: "Aqua 2090 Raga Series",
    category: "Domestic RO",
    description:
      "Pastel-collection 10 L detachable-tank water purifier with RO + Copper + Alkaline technology in five calming matte colors.",
    images: ["/products/aqua-2090-raga.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6900,
    variants: [
      { label: "Purifier", price: 6900 },
      { label: "RO", price: 8900 },
    ],
    specs: [
      tech,
      { name: "Storage tank", value: "10", unit: "L" },
      { name: "Colors", value: "5 pastel shades" },
    ],
  },
  {
    slug: "titanium-series",
    name: "Titanium Series Water Purifier",
    category: "Domestic RO",
    description:
      "Premium metallic-finish cabinet water purifier available in three titanium tones with Zinc, Copper & Alkaline multi-stage filtration.",
    images: ["/products/titanium-series.webp"],
    mode: Mode.FIXED_PRICE,
    price: 7300,
    variants: [
      { label: "Purifier", price: 7300 },
      { label: "RO", price: 9500 },
    ],
    specs: [tech, { name: "Finish", value: "Metallic Titanium (3 colors)" }],
  },
  {
    slug: "aqua-innovica",
    name: "Aqua Innovica Water Purifier",
    category: "Domestic RO",
    description:
      "Flagship color-series domestic water purifier combining bold modern styling with Zinc, Copper & Alkaline purification.",
    images: ["/products/aqua-innovica.webp"],
    mode: Mode.FIXED_PRICE,
    price: 8600,
    variants: [
      { label: "Purifier", price: 8600 },
      { label: "RO", price: 10500 },
    ],
    specs: [tech, { name: "Colors", value: "5 options" }],
  },
  {
    slug: "utc-ro-system",
    name: "Compact Under-the-Counter (UTC) RO",
    category: "Domestic RO",
    description:
      "Sleek black under-the-counter RO purifier complete with pressurized storage tank and stainless steel faucet.",
    images: ["/products/utc-ro-system.webp"],
    mode: Mode.FIXED_PRICE,
    price: 11500,
    specs: [tech, { name: "Mount", value: "Under the counter" }],
  },
  {
    slug: "aqua-glory-13l",
    name: "Aqua Glory Water Purifier",
    category: "Domestic RO",
    description:
      "High-capacity domestic water purifier in Blue, Black, Aqua Green, Metallic Black, and Stone Badge. Available in 10 L and 13 L storage variants.",
    images: ["/products/aqua-glory-13l.webp"],
    mode: Mode.FIXED_PRICE,
    price: 5500,
    variants: [
      { label: "Purifier 10L", price: 5500 },
      { label: "Purifier 13L", price: 7500 },
      { label: "RO 10L", price: 7700 },
      { label: "RO 13L", price: 10500 },
    ],
    specs: [tech, { name: "Storage options", value: "10 L / 13 L" }],
  },
  {
    slug: "aqua-star-utc",
    name: "Aqua Star UTC & Dual-Tone Purifier",
    category: "Domestic RO",
    description:
      "Wall-mount and under-the-counter purifier options shown in Premium Grey and Black. Request a quote to confirm capacity and exact variant price.",
    images: ["/products/aqua-star-utc.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [tech, { name: "Colors", value: "Premium Grey, Black" }],
  },
  {
    slug: "aqua-9090",
    name: "Aqua 9090 13L Water Purifier",
    category: "Domestic RO",
    description:
      "Large 13 L storage tank purifier designed for easy service and installation. Available in Black, Premium Grey, and White-Aqua Green.",
    images: ["/products/aqua-9090.webp"],
    mode: Mode.FIXED_PRICE,
    price: 6700,
    variants: [
      { label: "Purifier", price: 6700 },
      { label: "RO", price: 8700 },
    ],
    specs: [tech, { name: "Storage tank", value: "13", unit: "L" }],
  },
  {
    slug: "aqua-touch",
    name: "Aqua Touch Water Purifier",
    category: "Domestic RO",
    description:
      "Durable food-grade ABS water purifier with LED indicator, ultra-purification, and mineral filter in five colors.",
    images: ["/products/aqua-touch.webp"],
    mode: Mode.FIXED_PRICE,
    price: 5600,
    variants: [
      { label: "Purifier", price: 5600 },
      { label: "RO", price: 7800 },
    ],
    specs: [tech, { name: "Indicator", value: "LED" }],
  },
  {
    slug: "glam-edition",
    name: "Glam Edition 10L RO",
    category: "Domestic RO",
    description:
      "Contemporary 10 L RO purifier available in Titan Black, Sky Blue, Metallic Grey, Charcoal Black Metallic, and Polar White.",
    images: ["/products/glam-edition.webp", "/products/glam-edition-2.webp"],
    mode: Mode.FIXED_PRICE,
    price: 9500,
    specs: [
      tech,
      { name: "Storage tank", value: "10", unit: "L" },
      { name: "Colors", value: "5 options" },
    ],
  },
  {
    slug: "fx-1-0",
    name: "FX 1.0 RO Water Purifier",
    category: "Domestic RO",
    description:
      "Matte black premium RO water purifier featuring RO + UV purification, Copper-Zinc technology, Alkaline water balancing, and TDS controller.",
    images: ["/products/fx-1-0.webp"],
    mode: Mode.FIXED_PRICE,
    price: 10500,
    specs: [
      { name: "Purification", value: "RO + UV + Copper + Zinc + Alkaline" },
      { name: "TDS controller", value: "Yes" },
    ],
  },
  {
    slug: "curvv-white",
    name: "Curvv White 15L RO",
    category: "Domestic RO",
    description:
      "Extra-large 15 L storage RO system designed to remove heavy metals while retaining essential minerals.",
    images: ["/products/curvv-white.webp"],
    mode: Mode.FIXED_PRICE,
    price: 9800,
    specs: [tech, { name: "Storage tank", value: "15", unit: "L" }],
  },
  {
    slug: "aqua-aaj-utc",
    name: "Aqua AAJ Under-the-Counter RO",
    category: "Domestic RO",
    description:
      "Compact under-the-counter RO purifier with external storage tank and gooseneck faucet. Available in White and Black editions.",
    images: ["/products/aqua-aaj-utc.webp", "/products/aqua-aaj-utc-black.webp"],
    mode: Mode.FIXED_PRICE,
    price: 12500,
    specs: [
      tech,
      { name: "Mount", value: "Under the counter" },
      { name: "Colors", value: "White, Black" },
    ],
  },
  {
    slug: "water-pia",
    name: "Water Pia 9L Water Purifier",
    category: "Domestic RO",
    description:
      "9 L food-grade ABS purifier with Smart LED indicator and Zinc + Copper + Alkaline multi-stage filtration in five color variants.",
    images: ["/products/water-pia.webp"],
    mode: Mode.FIXED_PRICE,
    price: 5800,
    variants: [
      { label: "Purifier", price: 5800 },
      { label: "RO", price: 8000 },
    ],
    specs: [tech, { name: "Storage tank", value: "9", unit: "L" }],
  },
  {
    slug: "ai-qua-black",
    name: "AI QUA Black 10L RO",
    category: "Domestic RO",
    description:
      "Sleek black-and-copper RO purifier with 10 L storage tank, Smart LED indicator, heavy-metal removal, and essential mineral retention.",
    images: ["/products/ai-qua-black.webp"],
    mode: Mode.FIXED_PRICE,
    price: 10400,
    specs: [tech, { name: "Storage tank", value: "10", unit: "L" }],
  },
  {
    slug: "aqua-moor",
    name: "Aqua Moor Water Purifier",
    category: "Domestic RO",
    description:
      "Wall-mount dust-and-insect-proof RO purifier with digital display and Zinc + Copper + Alkaline filtration in six designer finishes.",
    images: ["/products/aqua-moor.webp"],
    mode: Mode.FIXED_PRICE,
    price: 11500,
    specs: [
      tech,
      { name: "Display", value: "Digital" },
      { name: "Colors", value: "6 options" },
    ],
  },
  {
    slug: "metallic-series",
    name: "Metallic Series 9L RO",
    category: "Domestic RO",
    description:
      "Food-grade ABS 9 L RO purifier with easy-to-replace cartridges in Magenta, Satin Silver, and Midnight Blue.",
    images: ["/products/metallic-series.webp"],
    mode: Mode.FIXED_PRICE,
    price: 12500,
    specs: [
      tech,
      { name: "Storage tank", value: "9", unit: "L" },
      { name: "Colors", value: "Magenta, Satin Silver, Midnight Blue" },
    ],
  },
  {
    slug: "purosis-6-color",
    name: "Purosis RO Water Purifier",
    category: "Domestic RO",
    description:
      "Table-top and wall-mount RO purifier in six finishes: Ocean Blue, Matt Gray, Apple White, Copper Gold, Puro Pink, Matt Black, Premium Silver, and Spiritual Gold.",
    images: ["/products/purosis-6-color.webp"],
    mode: Mode.FIXED_PRICE,
    price: 9500,
    specs: [tech, { name: "Mount", value: "Table-top & wall mount" }],
  },
  {
    slug: "marble-series",
    name: "Marble Finish RO Purifier",
    category: "Domestic RO",
    description:
      "Designer marble-texture front panel RO purifier available in Golden Black and Silver Black finishes.",
    images: ["/products/marble-series.webp"],
    mode: Mode.FIXED_PRICE,
    price: 8700,
    specs: [tech, { name: "Colors", value: "Golden Black, Silver Black" }],
  },
  {
    slug: "xtreme-series",
    name: "Xtreme Series RO Purifier",
    category: "Domestic RO",
    description:
      "Advanced 5-stage RO purifier in Olive Green with digital panel and Zinc, Copper & Alkaline enrichment.",
    images: ["/products/xtreme-series.webp"],
    mode: Mode.FIXED_PRICE,
    price: 13500,
    specs: [tech, { name: "Color", value: "Olive Green" }],
  },
  {
    slug: "aqua-prime",
    name: "Aqua Prime RO Purifier",
    category: "Domestic RO",
    description:
      "Multi-color transparent-front domestic RO purifier displaying internal filtration stages in six body colors.",
    images: ["/products/aqua-prime.webp"],
    mode: Mode.FIXED_PRICE,
    price: 8900,
    specs: [tech, { name: "Colors", value: "6 options" }],
  },
  {
    slug: "aqua-orca-black",
    name: "Aqua Orca Black Edition RO",
    category: "Domestic RO",
    description:
      "9 L food-grade ABS luxury black RO edition with power, purification, and tank-full LED indicators.",
    images: ["/products/aqua-orca-black.webp"],
    mode: Mode.FIXED_PRICE,
    price: 9500,
    specs: [tech, { name: "Storage tank", value: "9", unit: "L" }],
  },
  {
    slug: "aqua-jade",
    name: "Aqua Jade RO (Comrade Blue)",
    category: "Domestic RO",
    description:
      "Compact Comrade Blue wall-mount RO purifier with smoked front panel and Zinc, Copper & Alkaline purification.",
    images: ["/products/aqua-jade.webp"],
    mode: Mode.FIXED_PRICE,
    price: 8400,
    specs: [tech, { name: "Color", value: "Comrade Blue" }],
  },
  {
    slug: "under-sink-ro-3stage",
    name: "Under-the-Sink 3-Stage RO System",
    category: "Domestic RO",
    description:
      "Heavy-duty under-sink RO assembly with triple pre-filter housings, alkaline inline filter, and pressurized storage tank.",
    images: ["/products/under-sink-ro-3stage.webp"],
    mode: Mode.FIXED_PRICE,
    price: 12500,
    specs: [tech, { name: "Mount", value: "Under the sink" }],
  },
  {
    slug: "aqua-c3-utc",
    name: "Aqua C3 Under-the-Counter RO",
    category: "Domestic RO",
    description:
      "Contemporary matte-black under-the-counter RO purifier with LED status display and sleek minimalist footprint.",
    images: ["/products/aqua-c3-utc.webp"],
    mode: Mode.FIXED_PRICE,
    price: 11500,
    specs: [tech, { name: "Mount", value: "Under the counter" }],
  },
  {
    slug: "ro-range-showcase",
    name: "Designer RO Purifier Collection",
    category: "Domestic RO",
    description:
      "Additional models available on order: Lavish, Splash, Brio, Niwa, Inox, Xtreme, and Dolphine. Contact us for current pricing and availability.",
    images: ["/products/ro-range-showcase.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [tech, { name: "Models", value: "Lavish, Splash, Brio, Niwa, Inox, Xtreme, Dolphine" }],
  },

  // --- Industrial / Commercial RO ---
  {
    slug: "commercial-ro-25lph",
    name: "25 LPH Commercial RO Plant",
    category: "Industrial RO",
    description:
      "25 litres/hour commercial RO purification system with CTO, GAC, and PP triple pre-filtration mounted on a sturdy frame. Ideal for offices, clinics, and shops.",
    images: ["/products/commercial-ro-25lph.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Flow rate", value: "25", unit: "LPH" }],
  },
  {
    slug: "commercial-ro-50lph",
    name: "50 LPH Commercial RO (3-Housing)",
    category: "Industrial RO",
    description:
      "50 litres/hour commercial RO plant with pressure gauges, CTO/UDF/PPF housings, and durable frame for high-usage spaces.",
    images: ["/products/commercial-ro-50lph.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Flow rate", value: "50", unit: "LPH" }],
  },
  {
    slug: "commercial-ro-50lph-skid",
    name: "50 LPH SS-Skid Commercial RO",
    category: "Industrial RO",
    description:
      "Stainless steel skid-mounted commercial RO system with three jumbo blue 20-inch pre-filter housings for schools, restaurants, and offices.",
    images: ["/products/commercial-ro-50lph-skid.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Frame", value: "Stainless steel skid" }],
  },
  {
    slug: "commercial-ro-compact-skid",
    name: "Compact Skid Commercial RO",
    category: "Industrial RO",
    description:
      "Compact stainless-steel frame commercial RO purifier with triple blue pre-filter housings and high-pressure booster pump.",
    images: ["/products/commercial-ro-compact-skid.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Frame", value: "Compact SS skid" }],
  },
  {
    slug: "ro-system-with-tank",
    name: "Under-Sink Commercial RO with Tank",
    category: "Industrial RO",
    description:
      "Complete reverse osmosis skid with pressurized storage tank, gooseneck faucet, booster pump, and triple pre-filter housings.",
    images: ["/products/ro-system-with-tank.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Includes", value: "Storage tank + faucet" }],
  },
  {
    slug: "industrial-ro-frp-plant",
    name: "Industrial RO Plant (Twin FRP Vessels)",
    category: "Industrial RO",
    description:
      "Heavy-duty industrial RO plant featuring twin blue FRP pre-treatment vessels, stainless steel control panel, multistage vertical pump, and cartridge filters.",
    images: ["/products/industrial-ro-frp-plant.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pre-treatment", value: "Twin FRP vessels" }],
  },

  // --- Water Coolers ---
  {
    slug: "water-cooler-80l",
    name: "Stainless Steel Water Cooler — 80 Ltr",
    category: "Water Cooler",
    description:
      "Heavy-duty dual-tap 80 litre stainless steel drinking water cooler for offices, schools, temples, and commercial spaces.",
    images: ["/products/water-cooler-80l.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Capacity", value: "80", unit: "L" },
      { name: "Taps", value: "2" },
    ],
  },
  {
    slug: "water-cooler-100l",
    name: "Commercial Water Cooler — 100 Ltr",
    category: "Water Cooler",
    description:
      "100 litre dual-tap commercial water cooler engineered for continuous cold water supply in high-footfall locations.",
    images: ["/products/water-cooler-100l.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Capacity", value: "100", unit: "L" },
      { name: "Taps", value: "2" },
    ],
  },
  {
    slug: "water-cooler-150l",
    name: "Stainless Steel Water Cooler — 150 Ltr",
    category: "Water Cooler",
    description:
      "High-capacity three-tap 150 litre stainless steel water cooler ideal for factories, hostels, and institutions.",
    images: ["/products/water-cooler-150l.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Capacity", value: "150", unit: "L" },
      { name: "Taps", value: "3" },
    ],
  },
  {
    slug: "water-cooler-ss",
    name: "SS Body Water Cooler (Dual Tap)",
    category: "Water Cooler",
    description:
      "Full stainless steel body commercial water cooler with dual taps and louvered compressor panel for rugged indoor or outdoor use.",
    images: ["/products/water-cooler-ss.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Body", value: "Full stainless steel" }],
  },
  {
    slug: "water-cooler-commercial",
    name: "Custom Commercial Water Coolers",
    category: "Water Cooler",
    description:
      "In-stock commercial RO water cooler towers in multiple capacities for factories, showrooms, and societies. Request a quote for exact sizing.",
    images: ["/products/water-cooler-commercial.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Availability", value: "Ready stock / custom sizes" }],
  },

  // --- Geyser & Accessories ---
  {
    slug: "instanio-geyser",
    name: "Instanio Instant Water Heater (Geyser)",
    category: "Geyser",
    description:
      "Compact instant electric water heater with LED temperature indicator ring for kitchens and bathrooms. Contact us for capacity options and price.",
    images: ["/products/instanio-geyser.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Instant water heater" }],
  },
  {
    slug: "ro-pressure-tank",
    name: "RO Pressure Storage Tank",
    category: "Other",
    description:
      "High-grade pressurized water storage tank compatible with domestic under-the-counter and commercial RO systems.",
    images: ["/products/ro-pressure-tank.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Hydro-pneumatic storage tank" }],
  },
];

export function buildFields(item: CatalogItem): Spec[] {
  const specs: Spec[] = (item.specs ?? []).map((s, i) => ({
    id: `${item.slug}-spec-${i}`,
    name: s.name,
    value: s.value,
    unit: s.unit ?? "",
    type: Field.TEXT,
    visible: true,
    options: "",
  }));
  const variants: Spec[] = (item.variants ?? []).map((v, i) => ({
    id: `${item.slug}-var-${i}`,
    name: v.label,
    value: String(v.price),
    unit: "INR",
    type: Field.NUMBER,
    visible: false,
    options: "variant",
  }));
  return [...specs, ...variants];
}
