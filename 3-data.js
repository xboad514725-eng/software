/* The Armoury — fan-made Witcher merch store.
   All product names, descriptions and prices are original demo content.
   No CD PROJEKT RED logos, game artwork or ripped assets anywhere in this project. */

const CONFIG = {
  storeName: "Witcher",
  tagline: "Chains, apparel and collectibles",
  currency: "EGP",
  // Leave empty until the owner sets his business number. Nothing is published by default.
  whatsapp: "",
  cod: true,
  delivery: "Cash on delivery. Two to five days. 60 EGP inside Cairo and Giza, 90 EGP elsewhere. Paid at the door when it arrives.",
  photoDir: "photos/"
};

const SCHOOLS = [
  { id: "wolf", name: "Wolf" },
  { id: "cat", name: "Cat" },
  { id: "griffin", name: "Griffin" },
  { id: "bear", name: "Bear" },
  { id: "viper", name: "Viper" },
  { id: "none", name: "No school" }
];

const CAT_LINES = {
  apparel: "Cloth that survives a season on the road, not one wash.",
  jewellery: "Cast, filed and polished by hand. They hang heavy, as they should.",
  home: "For the room you come back to.",
  collect: "Things that sit on a shelf and still mean something.",
  gifts: "For someone who already owns a sword."
};

const CATEGORIES = [
  { id: "apparel", name: "Apparel" },
  { id: "jewellery", name: "Chains & rings" },
  { id: "home", name: "Home & paper" },
  { id: "collect", name: "Collectibles" },
  { id: "gifts", name: "Gifts" }
];

const CLOTHING_SIZES = ["S", "M", "L", "XL", "XXL"];

/* slot = the photo file the owner drops in, e.g. photos/wolf-medallion.jpg (square, 1200x1200) */
const PRODUCTS = [
  { id: "med-wolf", glyph: "medallion", slot: "medallion-wolf", name: "Wolf School Medallion", cat: "jewellery", school: "wolf", price: 450, best: 1,
    blurb: "Pewter wolf head on a 60cm chain, 45mm across, hand-finished with a dark wash.",
    spec: "Pewter · 45 mm · 60 cm chain" },
  { id: "med-cat", glyph: "medallion", slot: "medallion-cat", name: "Cat School Medallion", cat: "jewellery", school: "cat", price: 450, best: 4,
    blurb: "The cat's profile in the same pewter as the wolf, on a lighter chain for daily wear.",
    spec: "Pewter · 42 mm · 55 cm chain" },
  { id: "med-griffin", glyph: "medallion", slot: "medallion-griffin", name: "Griffin School Medallion", cat: "jewellery", school: "griffin", price: 470,
    blurb: "Griffin head with folded wings, the heaviest of the five at 62 grams.",
    spec: "Pewter · 48 mm · 60 cm chain" },
  { id: "med-bear", glyph: "medallion", slot: "medallion-bear", name: "Bear School Medallion", cat: "jewellery", school: "bear", price: 470,
    blurb: "Broad bear skull, cast thick, made to be worn over a jacket.",
    spec: "Pewter · 50 mm · 65 cm chain" },
  { id: "med-viper", glyph: "medallion", slot: "medallion-viper", name: "Viper School Medallion", cat: "jewellery", school: "viper", price: 470,
    blurb: "Coiled viper with the head raised, the only one of the five with a green stone eye.",
    spec: "Pewter · 44 mm · 55 cm chain" },
  { id: "yen-star", glyph: "necklace", slot: "yennefer-star", name: "Yennefer Obsidian Star Necklace", cat: "jewellery", school: "none", price: 380, best: 2,
    blurb: "A black faceted stone in a silver setting, on a short chain. The sorceress's signature, made plain.",
    spec: "Brass with silver plate · 30 mm · 45 cm" },
  { id: "swallow", glyph: "necklace", slot: "ciri-swallow", name: "Ciri Swallow Pendant", cat: "jewellery", school: "none", price: 390, best: 5,
    blurb: "A swallow in flight, cut flat so it catches light. Small enough to wear under a shirt.",
    spec: "Silver plate · 28 mm · 50 cm chain" },
  { id: "signet", glyph: "ring", slot: "school-signet", name: "Wolf School Signet Ring", cat: "jewellery", school: "wolf", price: 520,
    blurb: "Wolf sign on a flat oval face. Adjustable band, sizes 54 to 62.",
    spec: "Stainless steel · adjustable" },
  { id: "earrings", glyph: "earrings", slot: "wolf-earrings", name: "Wolf School Earrings", cat: "jewellery", school: "wolf", price: 320,
    blurb: "A pair of small wolf heads, 14mm, on surgical steel hooks.",
    spec: "Surgical steel · 14 mm · pair" },
  { id: "tee-wolf", glyph: "tee", slot: "tee-wolf", name: "Wolf School T-Shirt", cat: "apparel", school: "wolf", price: 550, best: 3,
    sizes: CLOTHING_SIZES, blurb: "Heavy 220gsm cotton, school mark printed small on the chest, nothing on the back.",
    spec: "100% cotton · 220 gsm · unisex" },
  { id: "hoodie-cat", glyph: "hoodie", slot: "hoodie-cat", name: "Cat School Hoodie", cat: "apparel", school: "cat", price: 850, best: 6,
    sizes: CLOTHING_SIZES, blurb: "Brushed fleece inside, school mark embroidered at the heart, kangaroo pocket.",
    spec: "Cotton blend · 380 gsm · unisex" },
  { id: "tee-keep", glyph: "tee", slot: "tee-keep", name: "Kaer Morhen T-Shirt", cat: "apparel", school: "wolf", price: 600,
    sizes: CLOTHING_SIZES, blurb: "The keep drawn in one line across the chest, in bone white on black.",
    spec: "100% cotton · 220 gsm · unisex" },
  { id: "tote", glyph: "tote", slot: "tote", name: "Witcher Tote Bag", cat: "apparel", school: "none", price: 320,
    blurb: "Heavy canvas, the Continent printed small in the corner, long handles.",
    spec: "12oz canvas · 38 x 42 cm" },
  { id: "poster", glyph: "poster", slot: "poster-map", name: "Continent Map Poster", cat: "home", school: "none", price: 350, best: 7,
    blurb: "The full map on A2 matte paper, regions and coast only, no game art. Ships rolled in a tube.",
    spec: "A2 · 420 x 594 mm · matte 200 gsm" },
  { id: "mug", glyph: "mug", slot: "tankard-mug", name: "Kaer Morhen Tankard Mug", cat: "home", school: "wolf", price: 420,
    blurb: "A plain steel tankard with the wolf mark stamped on the side. 500ml, holds a cold drink badly.",
    spec: "Stainless steel · 500 ml" },
  { id: "mousepad", glyph: "mousepad", slot: "mousepad", name: "Wolf School Mousepad", cat: "home", school: "none", price: 280,
    blurb: "The map in low contrast under a stitched edge, so the mouse still reads.",
    spec: "80 x 30 cm · stitched edge" },
  { id: "notebook", glyph: "notebook", slot: "notebook", name: "Wolf School Notebook", cat: "home", school: "wolf", price: 260,
    blurb: "A5, 160 pages, the wolf mark embossed on the cover and a ribbon to keep your place.",
    spec: "A5 · 160 pages · 100 gsm" },
  { id: "case", glyph: "case", slot: "phone-case", name: "Wolf School Phone Case", cat: "home", school: "wolf", price: 300,
    blurb: "Hard shell with the school mark in the middle. Tell us the model at checkout.",
    spec: "iPhone and Samsung · hard shell" },
  { id: "gwent", glyph: "deck", slot: "gwent-deck", name: "Gwent Card Deck", cat: "collect", school: "none", price: 700, best: 8,
    blurb: "A full playable deck, 150 cards across five factions, printed on 300gsm card with a linen finish.",
    spec: "150 cards · 63 x 88 mm · box" },
  { id: "fig-geralt", glyph: "figure", slot: "figure-geralt", name: "Geralt Figure", cat: "collect", school: "wolf", price: 950,
    blurb: "Resin cast and hand-painted, sword drawn, on a stone base.",
    spec: "Resin · 120 mm · painted" },
  { id: "fig-ciri", glyph: "figure", slot: "figure-ciri", name: "Ciri Figure", cat: "collect", school: "none", price: 950,
    blurb: "The same scale as the witcher, mid-step with the sword low.",
    spec: "Resin · 120 mm · painted" },
  { id: "pins", glyph: "pins", slot: "pins", name: "Witcher School Pin Set", cat: "collect", school: "none", price: 250,
    blurb: "Five enamel pins, one for each school sign, on a card backing.",
    spec: "Enamel · 20 mm · set of 5" }
];

/* Gift bundles are built from the products above: no photo of their own. */
const GIFT_SETS = [
  { id: "set-starter", name: "Starter Set", items: ["med-wolf", "notebook", "pins"],
    blurb: "The wolf medallion, the notebook and the pin set in one box. The safe first gift." },
  { id: "set-desk", name: "Desk Set", items: ["mousepad", "mug", "case"],
    blurb: "Mousepad, tankard and phone case. One school, everything on the desk." },
  { id: "set-under", name: "Gift Under 700", items: ["swallow", "pins"],
    blurb: "The swallow pendant with the pin set, wrapped. The cheapest way to get it right." }
];

