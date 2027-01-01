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
  { name: "RO Spare Parts", quoteOnly: false },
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
    category: "RO Spare Parts",
    description:
      "High-grade pressurized water storage tank compatible with domestic under-the-counter and commercial RO systems.",
    images: ["/products/ro-pressure-tank.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Hydro-pneumatic storage tank" }],
  },

  // --- Batch 2: Geysers, Industrial RO & RO Spare Parts (31 Dec 2026 – 1 Jan 2027) ---
  {
    slug: "instant-geyser-3l",
    name: "3L Instant Water Geyser (4500W)",
    category: "Geyser",
    description:
      "Compact 3 L vertical wall-mount instant electric water heater with 4500W heating element, rust-proof body, and 8 bar pressure rating.",
    images: [
      "/products/instant-geyser-3l.webp",
      "/products/instant-geyser-3l-dims.webp",
    ],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Capacity", value: "3", unit: "L" },
      { name: "Wattage", value: "4500", unit: "W" },
      { name: "Pressure", value: "8", unit: "bar" },
    ],
  },
  {
    slug: "ao-smith-instant-geyser",
    name: "AO Smith Instant Water Geyser",
    category: "Geyser",
    description:
      "Compact red-and-white instant electric water geyser ideal for kitchens and bathrooms. Contact us for capacity options and latest price.",
    images: ["/products/ao-smith-instant-geyser.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Instant water heater" }],
  },
  {
    slug: "ao-smith-elegance-prime-geyser",
    name: "AO Smith Elegance Prime Storage Geyser",
    category: "Geyser",
    description:
      "Wall-mount storage water heater with Blue Diamond glass-lined tank for durability and hard-water resistance.",
    images: ["/products/ao-smith-elegance-prime-geyser.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Type", value: "Storage water heater" },
      { name: "Tank", value: "Blue Diamond glass-lined" },
    ],
  },
  {
    slug: "haier-estile-geyser",
    name: "Haier Estile Storage Water Geyser",
    category: "Geyser",
    description:
      "Vertical electric storage water geyser designed for everyday home use. Contact us for litre capacities and price.",
    images: ["/products/haier-estile-geyser.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Storage water heater" }],
  },
  {
    slug: "bajaj-instant-geyser",
    name: "Bajaj Instant Water Geyser",
    category: "Geyser",
    description:
      "Sleek compact wall-mount instant electric water heater with LED power indicator. Contact us for price and availability.",
    images: ["/products/bajaj-instant-geyser.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Instant water heater" }],
  },
  {
    slug: "domestic-ro-external-prefilter",
    name: "RO Water Purifier with External Pre-Filter Set",
    category: "Domestic RO",
    description:
      "Domestic wall-mount RO water purifier paired with a multi-stage external pre-filter housing assembly for muddy or high-TDS water.",
    images: ["/products/domestic-ro-external-prefilter.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Includes", value: "External pre-filter set" }],
  },
  {
    slug: "industrial-ro-frp-outdoor",
    name: "Outdoor Commercial FRP RO Plant (Twin Vessel)",
    category: "Industrial RO",
    description:
      "Heavy-duty outdoor commercial/industrial RO plant featuring twin FRP pressure vessels, dosing tank, and stainless-steel skid plumbing.",
    images: ["/products/industrial-ro-frp-outdoor.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Twin FRP vessel plant" }],
  },
  {
    slug: "industrial-ro-membrane-4040",
    name: "Industrial RO Membrane Element (Thin Film Composite)",
    category: "RO Spare Parts",
    description:
      "Commercial-grade thin film composite reverse osmosis membrane element for industrial and high-capacity RO plants.",
    images: ["/products/industrial-ro-membrane-4040.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Industrial TFC membrane" }],
  },

  // --- RO Booster Pumps ---
  {
    slug: "booster-pump-100gpd-red",
    name: "100 GPD RO Booster Pump (Red)",
    category: "RO Spare Parts",
    description:
      "High-pressure 100 GPD diaphragm booster pump suitable for domestic and small commercial RO water purifiers.",
    images: [
      "/products/booster-pump-100gpd-red.webp",
      "/products/booster-pump-100gpd-red-upright.webp",
    ],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Capacity", value: "100 GPD" }],
  },
  {
    slug: "booster-pump-100gpd-gold",
    name: "100 GPD RO Booster Pump (Gold)",
    category: "RO Spare Parts",
    description:
      "Heavy-duty gold-body 100 GPD diaphragm booster pump for reliable water pressure in RO purification systems.",
    images: [
      "/products/booster-pump-100gpd-gold.webp",
      "/products/booster-pump-100gpd-gold-upright.webp",
    ],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Capacity", value: "100 GPD" }],
  },
  {
    slug: "booster-pump-pro-100gpd",
    name: "PRO-100 GPD Diaphragm Booster Pump",
    category: "RO Spare Parts",
    description:
      "24V DC PRO-100 GPD diaphragm booster pump built for quiet operation and steady RO membrane pressure.",
    images: [
      "/products/booster-pump-pro-100gpd.webp",
      "/products/booster-pump-pro-100gpd-upright.webp",
    ],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Capacity", value: "100 GPD" },
      { name: "Voltage", value: "24V DC" },
    ],
  },
  {
    slug: "booster-pump-novo-100gpd",
    name: "Novo Silver 100 GPD Booster Pump",
    category: "RO Spare Parts",
    description:
      "24V DC 100 GPD RO booster pump with up to 125 PSI max pressure for consistent domestic RO output.",
    images: ["/products/booster-pump-novo-100gpd.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Capacity", value: "100 GPD" },
      { name: "Max pressure", value: "125 PSI" },
    ],
  },
  {
    slug: "booster-pump-gold-100gpd",
    name: "Gold-100 GPD Booster Pump (Box Pack)",
    category: "RO Spare Parts",
    description:
      "100 GPD high-flow RO booster pump designed for long life and stable pressure in domestic water purifiers.",
    images: ["/products/booster-pump-gold-100gpd.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Capacity", value: "100 GPD" }],
  },
  {
    slug: "booster-pump-crystal-200gpd",
    name: "Crystal 200 GPD Booster Pump",
    category: "RO Spare Parts",
    description:
      "High-output 200 GPD diaphragm booster pump ideal for higher-flow domestic and small commercial RO setups.",
    images: ["/products/booster-pump-crystal-200gpd.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Capacity", value: "200 GPD" }],
  },
  {
    slug: "booster-pump-hydrox-series",
    name: "Commercial RO Booster Pumps (100 / 150 / 300 GPD)",
    category: "RO Spare Parts",
    description:
      "Heavy-duty diaphragm booster pump range available in 100 GPD, 150 GPD, and 300 GPD ratings for domestic and commercial RO plants.",
    images: ["/products/booster-pump-hydrox-series.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Options", value: "100 / 150 / 300 GPD" }],
  },

  // --- Valves, Switches, Electrical & Fittings ---
  {
    slug: "solenoid-valve-24v",
    name: "24V DC Solenoid Valve (SV)",
    category: "RO Spare Parts",
    description:
      "Automatic 24V DC solenoid shut-off valve (SV) to control water inlet flow in RO water purifiers.",
    images: [
      "/products/solenoid-valve-24v.webp",
      "/products/solenoid-valve-24v-front.webp",
    ],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Voltage", value: "24V DC" }],
  },
  {
    slug: "four-way-valve",
    name: "4-Way Auto Shut-Off Valve",
    category: "RO Spare Parts",
    description:
      "Mechanical 4-way auto shut-off valve that stops feed water flow when the RO storage tank is full.",
    images: ["/products/four-way-valve.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "4-way mechanical valve" }],
  },
  {
    slug: "ro-float-valve",
    name: "RO Float Valve with Micro Switch",
    category: "RO Spare Parts",
    description:
      "Tank-level float valve assembly with micro switch for automatic pump shut-off in RO water purifiers.",
    images: ["/products/ro-float-valve.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Tank float switch" }],
  },
  {
    slug: "ro-low-pressure-switch",
    name: "RO Low Pressure Switch (LPS)",
    category: "RO Spare Parts",
    description:
      "Safety low-pressure switch that cuts off the RO booster pump automatically when inlet water supply drops.",
    images: ["/products/ro-low-pressure-switch.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Low pressure sensor" }],
  },
  {
    slug: "ro-micro-switch-assy",
    name: "RO Switch Assembly with Wiring Harness",
    category: "RO Spare Parts",
    description:
      "Replacement pressure/solenoid switch assembly with pre-wired connector for domestic RO systems.",
    images: ["/products/ro-micro-switch-assy.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Wired switch assembly" }],
  },
  {
    slug: "ro-smps-adapter-24v",
    name: "RO SMPS Power Adapter (24V DC, 2.5A)",
    category: "RO Spare Parts",
    description:
      "Universal 24V DC 2.5A SMPS power supply adapter compatible with domestic RO pumps and solenoid valves.",
    images: ["/products/ro-smps-adapter-24v.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Output", value: "24V DC · 2.5A" }],
  },
  {
    slug: "ro-flow-restrictor-450",
    name: "RO Flow Restrictor (FR 450 ml)",
    category: "RO Spare Parts",
    description:
      "450 ml/min flow restrictor (FR) to maintain optimal membrane pressure and balanced reject water flow.",
    images: ["/products/ro-flow-restrictor-450.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Rating", value: "450 ml/min" }],
  },
  {
    slug: "ro-elbow-connectors",
    name: "RO Push-Fit Elbow Connectors Set",
    category: "RO Spare Parts",
    description:
      "Leak-proof food-grade push-fit elbow connectors for 1/4-inch RO tubing and filter housings.",
    images: ["/products/ro-elbow-connectors.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Push-fit elbow set" }],
  },
  {
    slug: "ro-faucet-tap-black",
    name: "Black RO Water Dispenser Tap",
    category: "RO Spare Parts",
    description:
      "Durable food-grade black RO storage tank faucet/tap with smooth lever action and leak-proof washer.",
    images: ["/products/ro-faucet-tap-black.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Color", value: "Black" }],
  },
  {
    slug: "ro-housing-spanner-wrench",
    name: "RO Housing Spanner Wrench Pair",
    category: "RO Spare Parts",
    description:
      "Heavy-duty opener wrench set for easy removal and tightening of pre-filter and membrane housings.",
    images: ["/products/ro-housing-spanner-wrench.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pack", value: "2 wrenches" }],
  },
  {
    slug: "ro-antiscalant-balls",
    name: "Antiscalant Descaler Balls",
    category: "RO Spare Parts",
    description:
      "Food-grade polyphosphate antiscalant balls to prevent scale buildup inside pre-filters and RO membranes.",
    images: ["/products/ro-antiscalant-balls.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Use", value: "Scale prevention" }],
  },

  // --- Housings ---
  {
    slug: "inline-filter-black-housing",
    name: "Black Concealed Filter Housing Set",
    category: "RO Spare Parts",
    description:
      "Heavy-duty black inline and membrane filter housing set for RO water purifier assemblies.",
    images: ["/products/inline-filter-black-housing.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Color", value: "Black" }],
  },
  {
    slug: "pre-filter-housing-set",
    name: "Pre-Filter Housing Set (Clear & Blue)",
    category: "RO Spare Parts",
    description:
      "10-inch external pre-filter housing bowls with top caps, available in transparent and blue finishes.",
    images: ["/products/pre-filter-housing-set.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Size", value: "10 inch" }],
  },
  {
    slug: "pre-filter-housing-bw",
    name: "Pre-Filter Housing (Black & White)",
    category: "RO Spare Parts",
    description:
      "Pressure-tested external pre-filter housing bowls available in matte black and white finishes.",
    images: ["/products/pre-filter-housing-bw.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Colors", value: "Black & White" }],
  },
  {
    slug: "ro-twin-pre-filter-housing",
    name: "Twin Pre-Filter Housing Assembly",
    category: "RO Spare Parts",
    description:
      "Dual-stage wall-mount pre-filter housing unit pre-plumbed with shut-off valves for heavy sediment filtration.",
    images: ["/products/ro-twin-pre-filter-housing.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Stages", value: "2-stage twin bowl" }],
  },
  {
    slug: "membrane-housing-standard",
    name: "Standard RO Membrane Housing",
    category: "RO Spare Parts",
    description:
      "100% food-grade standard RO membrane housing with silicone O-ring, pressure tested up to 15 kg.",
    images: ["/products/membrane-housing-standard.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pressure test", value: "15 kg" }],
  },
  {
    slug: "membrane-housing-heavy-250gm",
    name: "Heavy RO Membrane Housing (250 gm)",
    category: "RO Spare Parts",
    description:
      "Reinforced 250 gm heavy-duty RO membrane housing with silicone O-ring for leak-proof domestic RO installations.",
    images: ["/products/membrane-housing-heavy-250gm.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Weight", value: "250 gm" }],
  },

  // --- RO Membranes ---
  {
    slug: "ro-membrane-100gpd",
    name: "100 GPD Reverse Osmosis Membrane",
    category: "RO Spare Parts",
    description:
      "High-rejection 100 GPD RO membrane element suitable for domestic water purifiers with hard/high-TDS water.",
    images: ["/products/ro-membrane-100gpd.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Capacity", value: "100 GPD" }],
  },
  {
    slug: "ro-membrane-champion",
    name: "Champion High-Flow RO Membrane (Up to 1200 TDS)",
    category: "RO Spare Parts",
    description:
      "NSF-certified RO membrane with 97% salt rejection, available in 75 / 80 / 100 GPD (11 / 13 / 15 layers) for up to 1200 TDS.",
    images: ["/products/ro-membrane-champion.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Max TDS", value: "1200 ppm" },
      { name: "Options", value: "75 / 80 / 100 GPD" },
    ],
  },
  {
    slug: "ro-membrane-turbo",
    name: "Turbo High-TDS RO Membrane (Up to 4000 TDS)",
    category: "RO Spare Parts",
    description:
      "High-TDS RO membrane with 97% salt rejection, available in 75 / 80 / 100 GPD (11 / 13 / 15 layers) for borewell water up to 4000 TDS.",
    images: ["/products/ro-membrane-turbo.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Max TDS", value: "4000 ppm" },
      { name: "Options", value: "75 / 80 / 100 GPD" },
    ],
  },
  {
    slug: "ro-concealed-membrane-module",
    name: "Concealed RO Membrane Housing Module",
    category: "RO Spare Parts",
    description:
      "Sealed concealed-type RO membrane housing cartridge for quick, hygienic, tool-free replacement.",
    images: ["/products/ro-concealed-membrane-module.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Sealed concealed module" }],
  },

  // --- Inline, Carbon, Mineral & Spun Filter Cartridges ---
  {
    slug: "inline-filter-delux-kit",
    name: "Delux+ Inline Filter Kit",
    category: "RO Spare Parts",
    description:
      "Complete inline replacement kit including Pre-Carbon, Post-Carbon, Sediment filter cartridges, and push-fit fittings.",
    images: ["/products/inline-filter-delux-kit.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Inline service kit" }],
  },
  {
    slug: "inline-filter-diamond-plain",
    name: "Diamond Plain Inline Filter Set",
    category: "RO Spare Parts",
    description:
      "Sediment and carbon inline filter cartridge pair for routine RO purifier maintenance.",
    images: ["/products/inline-filter-diamond-plain.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Includes", value: "Sediment + Carbon" }],
  },
  {
    slug: "inline-filter-platinum-plain",
    name: "Platinum Plain Inline Filter Set",
    category: "RO Spare Parts",
    description:
      "Premium sediment and carbon inline filter cartridge pair designed for clean taste and odor removal.",
    images: ["/products/inline-filter-platinum-plain.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Includes", value: "Sediment + Carbon" }],
  },
  {
    slug: "inline-filter-sediment-carbon",
    name: "Inline Sediment & Carbon Filter Set",
    category: "RO Spare Parts",
    description:
      "Imported-carbon inline sediment and carbon cartridge set compatible with most domestic RO purifiers.",
    images: ["/products/inline-filter-sediment-carbon.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Includes", value: "Sediment + Carbon" }],
  },
  {
    slug: "inline-filter-ps02-kit",
    name: "PS-02 Inline Filter Cartridge Set (10\")",
    category: "RO Spare Parts",
    description:
      "10-inch push-type inline filter cartridge set for sediment, pre-carbon, and post-carbon replacement.",
    images: ["/products/inline-filter-ps02-kit.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Size", value: "10 inch" }],
  },
  {
    slug: "filtration-kit-3pcs",
    name: "3-Piece Push-Type Filtration Kit (8\")",
    category: "RO Spare Parts",
    description:
      "Complete 3-piece 8-inch push-type filter kit (UDF, PPF, GAC) for convenient yearly RO filter replacement.",
    images: ["/products/filtration-kit-3pcs.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pack", value: "3 cartridges (8 inch)" }],
  },
  {
    slug: "universal-filter-basket-kit",
    name: "Universal ZnCu Alkaline Filter Kit",
    category: "RO Spare Parts",
    description:
      "All-in-one replacement filter kit containing Spun, Sediment, Carbon, and Zinc-Copper Alkaline cartridges.",
    images: ["/products/universal-filter-basket-kit.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Includes", value: "Spun, Sediment, Carbon & ZnCu" }],
  },
  {
    slug: "inline-filter-replaceable-2pc",
    name: "2-Piece Replaceable Inline Filter Set",
    category: "RO Spare Parts",
    description:
      "Sediment and carbon inline filter cartridge combo with quick-connect push fittings.",
    images: ["/products/inline-filter-replaceable-2pc.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pack", value: "2 pieces" }],
  },
  {
    slug: "inline-filter-3pc-pack",
    name: "3-Piece Inline Filter Cartridge Pack",
    category: "RO Spare Parts",
    description:
      "Value pack of three domestic RO inline replacement cartridges for scheduled service visits.",
    images: ["/products/inline-filter-3pc-pack.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pack", value: "3 pieces" }],
  },
  {
    slug: "inline-filter-carbon-sediment-pair",
    name: "Carbon & Sediment Inline Filter Pair",
    category: "RO Spare Parts",
    description:
      "Matched pair of inline sediment and activated carbon cartridges for domestic RO purifiers.",
    images: ["/products/inline-filter-carbon-sediment-pair.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pack", value: "Carbon + Sediment" }],
  },
  {
    slug: "ro-filter-range-combo",
    name: "Multi-Stage RO Filter Cartridge Range",
    category: "RO Spare Parts",
    description:
      "Full range of inline sediment, carbon, and post-filter cartridges suitable for domestic RO systems.",
    images: ["/products/ro-filter-range-combo.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Multi-stage filter set" }],
  },
  {
    slug: "gac-cto-carbon-cartridges",
    name: "GAC & CTO Activated Carbon Cartridges (10\" & 20\")",
    category: "RO Spare Parts",
    description:
      "Granular (GAC) and block (CTO) activated carbon filter cartridges available in 10-inch and 20-inch sizes.",
    images: ["/products/gac-cto-carbon-cartridges.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Sizes", value: "10\" & 20\"" }],
  },
  {
    slug: "cto-carbon-block-filter",
    name: "CTO Activated Carbon Block Cartridge",
    category: "RO Spare Parts",
    description:
      "High-density coconut-shell activated carbon block filter for chlorine, odor, and chemical reduction.",
    images: ["/products/cto-carbon-block-filter.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Media", value: "Coconut activated carbon" }],
  },
  {
    slug: "ro-mineral-cartridge",
    name: "RO Mineral Cartridge",
    category: "RO Spare Parts",
    description:
      "Multi-media mineral cartridge with coral sand, ceramic balls, and activated carbon to restore essential minerals and taste.",
    images: ["/products/ro-mineral-cartridge.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Media", value: "Coral sand, ceramic & carbon" }],
  },
  {
    slug: "ro-alkaline-b12-filter",
    name: "Alkaline + Vitamin B12 Filter Cartridge",
    category: "RO Spare Parts",
    description:
      "Antioxidant alkaline water cartridge designed to balance pH and add essential Vitamin B12 support.",
    images: ["/products/ro-alkaline-b12-filter.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Alkaline + Vitamin B12" }],
  },
  {
    slug: "alkaline-ionizer-filter",
    name: "High-Grade Alkaline Ionizer Water Filter",
    category: "RO Spare Parts",
    description:
      "Replacement high-grade ionizer water filter cartridge for alkaline and ionized water purifiers.",
    images: ["/products/alkaline-ionizer-filter.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Type", value: "Ionizer cartridge" }],
  },
  {
    slug: "spun-filter-5micron",
    name: "5 Micron PP Spun Filter Cartridge",
    category: "RO Spare Parts",
    description:
      "100% polypropylene 5-micron spun pre-filter cartridge for trapping sand, silt, rust, and dirt.",
    images: ["/products/spun-filter-5micron.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Micron rating", value: "5 micron" }],
  },
  {
    slug: "spun-filter-pack",
    name: "PP Spun Pre-Filter Cartridge Pack",
    category: "RO Spare Parts",
    description:
      "High-dirt-holding polypropylene spun pre-filter cartridges fitting standard 10-inch pre-filter housings.",
    images: ["/products/spun-filter-pack.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Size", value: "10 inch standard" }],
  },
  {
    slug: "spun-filter-gold-pack",
    name: "Virgin PP Spun Filter Cartridge (Sealed)",
    category: "RO Spare Parts",
    description:
      "100% pure virgin food-grade polypropylene spun sediment cartridge suitable for all domestic RO systems.",
    images: ["/products/spun-filter-gold-pack.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Material", value: "Virgin food-grade PP" }],
  },
  {
    slug: "pp-spun-filter-pair",
    name: "PP Spun Pre-Filter Cartridge Pair",
    category: "RO Spare Parts",
    description:
      "Wrapped pair of 10-inch polypropylene spun sediment filter cartridges for external RO housings.",
    images: ["/products/pp-spun-filter-pair.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Pack", value: "2 cartridges" }],
  },
  {
    slug: "spun-filter-5micron-pair",
    name: "5 Micron Spun Filter Cartridge (2-Pack)",
    category: "RO Spare Parts",
    description:
      "Pair of 5-micron wrapped spun pre-filter cartridges for high-sediment borewell or municipal water.",
    images: ["/products/spun-filter-5micron-pair.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [
      { name: "Micron rating", value: "5 micron" },
      { name: "Pack", value: "2 cartridges" },
    ],
  },
  {
    slug: "wound-filter-big-core",
    name: "Big Core PP Wound Filter Cartridge",
    category: "RO Spare Parts",
    description:
      "Multi-layer thread polypropylene depth wound cartridge (100 g) for extended life in heavy-sediment conditions.",
    images: ["/products/wound-filter-big-core.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Weight", value: "100 g" }],
  },
  {
    slug: "mlt-wound-candle",
    name: "MLT Wound Pre-Filter Candle (120g)",
    category: "RO Spare Parts",
    description:
      "Washable multi-layer yarn wound pre-filter candle (120 g yarn, 160 g gross weight) for external pre-filter housings.",
    images: ["/products/mlt-wound-candle.webp"],
    mode: Mode.CALL_FOR_QUOTE,
    price: null,
    specs: [{ name: "Yarn weight", value: "120 g" }],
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
