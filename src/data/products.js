
// ===========================================================
// VRAJ CREATION - PRODUCTS DATA
// ============================================================

const elephantPhoneStandImg = "/catalogue/elephant-phone-stand.jpeg";
const elephantStoolImg = "/catalogue/elephant-stool.jpeg";
const greenJharokhaImg = "/catalogue/green-jharokha.jpg";
const ironCyclePenStandImg = "/catalogue/iron-cycle-pen-stand.jpg";
const ironCycleWatchStandImg = "/catalogue/ironCycleWatchStandImg.jpg";

const HandcraftedWoodenJharokhaDecor = "/catalogue/Handcrafted-Wooden-Jharokha-Decor-_-Indian-Palace-Window-Wall-Hanging.jpg";

const HandmadeGaneshaWall = "/catalogue/Handmade-Ganesha-Wall-Decor-_-Metal-Ganpati.jpg";

const DecorativeBikeTableClock = "/catalogue/Handpainted-Decorative-Bike-Table-Clock-Showpiece-_-Vintage-Motorcycle-Design-_-Home-Office-Decor.jpg";

const HangingRadhaKrishnaJhoola = "/catalogue/Hanging-Radha-Krishna-Jhoola.jpg";

const KrishnaFluteWallDecor = "/catalogue/Krishna-Flute-Wall-Decor_-Wrought-Iron-Spiritual-Art-Etsy.jpg";

const LordGaneshaTealightCandleHolder = "/catalogue/Lord-Ganesha-Tealight-Candle-Holder-U2013-Handpainted-Ethnic-Home-Decor.jpg";

const MetalWallSculptureCouple = "/catalogue/Metal-wall-sculpture%2C-traditional-Indian-couple-art.jpg";

const MoonshineBoatTableDecor = "/catalogue/moonshine-boat-for-table-decor.jpg";

const RajasthaniMusicianShowpiece = "/catalogue/Rajasthani-Musician-Showpiece.jpg";

const RedBlueGuitarMusiciansWallHanging = "/catalogue/Red-Blue-Guitar-Musicians-Wall-Hanging-U2013-Artistic-Music-Wall-Decor-for-Living-Room.jpg";

const RedLacquerMetalElephantPair = "/catalogue/Red-Lacquer-Metal-Elephant-Pair.jpg";

const StunningMetalKrishnaTreeOfLife = "/catalogue/Stunning-Metal-Krishna-Tree-of-Life-Wall-Art-_-Traditional-Home-Decor-affiliate-marketing-ad.jpg";

const TrioRajasthaniMetalDancers = "/catalogue/Trio-Rajasthani-Metal-Dancers.jpg";

const WoodenElephantHeadHandPainted = "/catalogue/Wooden-elephant-head-hand-painted.jpg";

// ============================================================
// PRODUCT LIST
// ============================================================

const products = [
  // ==========================================================
  // 1. ELEPHANT PHONE STAND
  // ==========================================================

  {
    sku: "VRJ121I",
    name: "Elephant Phone Stand",
    category: "Desk Collection",

    description:
      "A beautifully crafted elephant-inspired phone stand that adds traditional character and elegance to your desk.",

    image: elephantPhoneStandImg,

    featured: true,

    size: '6"L x 3"W x 4.5"H',

    price: 299,

    stock: 10,
  },

  // ==========================================================
  // 2. SMALL ELEPHANT STOOL
  // ==========================================================

  {
    sku: "VRJ117W",
    name: "Small Elephant Stool",
    category: "Home Décor",

    description:
      "A charming handcrafted elephant stool designed to bring creativity and traditional Indian craftsmanship into your space.",

    image: elephantStoolImg,

    featured: true,

    size: '4.5"L x 6"W x 4"H',

    price: 350,

    stock: 5,
  },

  // ==========================================================
  // 3. GREEN JHAROKHA
  // ==========================================================

  {
    sku: "VRJ122W",
    name: "Green Jharokha",
    category: "Wall Décor",

    description:
      "A traditional-inspired green jharokha that blends Indian craftsmanship with elegant wall décor styling.",

    image: greenJharokhaImg,

    featured: true,

    size: '6"L x 2"W x 11"H',

    price: 699,

    stock: 5,
  },

  // ==========================================================
  // 4. IRON CYCLE PEN STAND
  // ==========================================================

  {
    sku: "VRJ107I",
    name: "Iron Cycle Pen Stand",
    category: "Desk Accessories",

    description:
      "A creative cycle-shaped pen stand crafted to make your workspace more distinctive and artistic.",

    image: ironCyclePenStandImg,

    featured: true,

    size: '9"L x 3"W x 5"H',

    price: 400,

    stock: 10,
  },

  // ==========================================================
  // 5. IRON CYCLE WATCH STAND
  // ==========================================================

  {
    sku: "VRJ123I",
    name: "Iron Cycle Watch Stand",
    category: "Desk Accessories",

    description:
      "A unique handcrafted cycle design combining functionality with artistic detail for your desk or bedside table.",

    image: ironCycleWatchStandImg,

    featured: true,

    size: '9"L x 3"W x 5"H',

    price: 449,

    stock: 10,
  },

  // ==========================================================
  // 6. WOODEN JHAROKHA
  // ==========================================================

  {
    sku: "VRJ124W",
    name: "Handcrafted Wooden Jharokha Decor",
    category: "Jharokha & Khidki",

    description:
      "Indian palace window style handcrafted wooden wall hanging designed to bring traditional Rajasthan-inspired beauty to your home.",

    image: HandcraftedWoodenJharokhaDecor,

    featured: true,

    size: '10"L x 3"W x 14"H',

    price: 899,

    stock: 5,
  },

  // ==========================================================
  // 7. GANESHA WALL DECOR
  // ==========================================================

  {
    sku: "VRJ125I",
    name: "Handmade Ganesha Wall Decor",
    category: "Wall Décor",

    description:
      "Artistic handcrafted metal Ganpati wall sculpture perfect for traditional and contemporary interiors.",

    image: HandmadeGaneshaWall,

    featured: true,

    size: '12"L x 2"W x 12"H',

    price: 799,

    stock: 8,
  },

  // ==========================================================
  // 8. DECORATIVE BIKE TABLE CLOCK
  // ==========================================================

  {
    sku: "VRJ126I",
    name: "Decorative Bike Table Clock",
    category: "Desk Accessories",

    description:
      "Vintage motorcycle-inspired table clock showpiece designed for home, office and gifting.",

    image: DecorativeBikeTableClock,

    featured: true,

    size: '10"L x 4"W x 7"H',

    price: 899,

    stock: 6,
  },

  // ==========================================================
  // 9. RADHA KRISHNA JHOOLA
  // ==========================================================

  {
    sku: "VRJ127I",
    name: "Hanging Radha Krishna Jhoola",
    category: "Wall Décor",

    description:
      "Traditional wrought iron swing sculpture featuring Radha and Krishna, designed for spiritual and ethnic home décor.",

    image: HangingRadhaKrishnaJhoola,

    featured: true,

    size: '10"L x 4"W x 12"H',

    price: 999,

    stock: 5,
  },

  // ==========================================================
  // 10. KRISHNA FLUTE WALL DECOR
  // ==========================================================

  {
    sku: "VRJ128I",
    name: "Krishna Flute Wall Decor",
    category: "Wall Décor",

    description:
      "Spiritual wrought iron wall accent highlighting Lord Krishna's flute and traditional Indian artistic style.",

    image: KrishnaFluteWallDecor,

    featured: false,

    size: '18"L x 2"W x 8"H',

    price: 749,

    stock: 8,
  },

  // ==========================================================
  // 11. GANESHA TEALIGHT HOLDER
  // ==========================================================

  {
    sku: "VRJ116I",
    name: "Lord Ganesha Tealight Candle Holder",
    category: "T-Light & Candle Decor",

    description:
      "Handpainted ethnic tealight holder featuring a beautiful Ganesha silhouette for warm and traditional décor.",

    image: LordGaneshaTealightCandleHolder,

    featured: true,

    size: '6.5"L x 3"W x 12"H',

    price: 500,

    stock: 10,
  },

  // ==========================================================
  // 12. METAL COUPLE WALL SCULPTURE
  // ==========================================================

  {
    sku: "VRJ129I",
    name: "Metal Wall Sculpture Couple",
    category: "Wall Décor",

    description:
      "Artistic folk relief panel showcasing a traditional Indian couple with handcrafted metal detailing.",

    image: MetalWallSculptureCouple,

    featured: false,

    size: '18"L x 2"W x 12"H',

    price: 899,

    stock: 6,
  },

  // ==========================================================
  // 13. MOONSHINE BOAT
  // ==========================================================

  {
    sku: "VRJ105I",
    name: "Moonshine Boat Table Decor",
    category: "Iron Table Decor",

    description:
      "Handmade ornamental metal rowing boat designed as an elegant centerpiece for table décor.",

    image: MoonshineBoatTableDecor,

    featured: true,

    size: '8"L x 2.5"W x 13"H',

    price: 500,

    stock: 5,
  },

  // ==========================================================
  // 14. RAJASTHANI MUSICIAN
  // ==========================================================

  {
    sku: "VRJ106I",
    name: "Rajasthani Musician Showpiece",
    category: "Table Décor",

    description:
      "Hand-painted traditional Rajasthani folk artist showpiece inspired by India's vibrant cultural heritage.",

    image: RajasthaniMusicianShowpiece,

    featured: true,

    size: '18"L x 2.5"W x 15"H',

    price: 650,

    stock: 2,
  },

  // ==========================================================
  // 15. GUITAR MUSICIANS
  // ==========================================================

  {
    sku: "VRJ130I",
    name: "Red & Blue Guitar Musicians Wall Hanging",
    category: "Wall Décor",

    description:
      "Vibrant metallic musician figures designed to add artistic character to living room and creative spaces.",

    image: RedBlueGuitarMusiciansWallHanging,

    featured: false,

    size: '18"L x 3"W x 12"H',

    price: 999,

    stock: 5,
  },

  // ==========================================================
  // 16. RED LACQUER ELEPHANT PAIR
  // ==========================================================

  {
    sku: "VRJ131I",
    name: "Red Lacquer Metal Elephant Pair",
    category: "Home Décor",

    description:
      "A beautiful pair of decorative lacquered metal elephants with ethnic golden detailing.",

    image: RedLacquerMetalElephantPair,

    featured: true,

    size: '8"L x 3"W x 7"H',

    price: 899,

    stock: 5,
  },

  // ==========================================================
  // 17. KRISHNA TREE OF LIFE
  // ==========================================================

  {
    sku: "VRJ132I",
    name: "Stunning Metal Krishna Tree of Life",
    category: "Wall Décor",

    description:
      "Ornate metal wall mural featuring Lord Krishna under the sacred Tree of Life for a traditional statement wall.",

    image: StunningMetalKrishnaTreeOfLife,

    featured: true,

    size: '24"L x 2"W x 24"H',

    price: 1499,

    stock: 4,
  },

  // ==========================================================
  // 18. RAJASTHANI METAL DANCERS
  // ==========================================================

  {
    sku: "VRJ133I",
    name: "Trio Rajasthani Metal Dancers",
    category: "Table Décor",

    description:
      "Set of three slender folk dancer figurines wearing colorful traditional attire and handcrafted details.",

    image: TrioRajasthaniMetalDancers,

    featured: true,

    size: '6"L x 3"W x 12"H',

    price: 1199,

    stock: 5,
  },

  // ==========================================================
  // 19. WOODEN ELEPHANT HEAD
  // ==========================================================

  {
    sku: "VRJ134W",
    name: "Wooden Elephant Head Hand-Painted",
    category: "Wall Décor",

    description:
      "Hand-carved and brightly painted wooden royal elephant wall mount inspired by traditional Indian craftsmanship.",

    image: WoodenElephantHeadHandPainted,

    featured: false,

    size: '12"L x 5"W x 16"H',

    price: 1299,

    stock: 4,
  },
];

// ============================================================
// EXPORT
// ============================================================

export default products;

