export type MenuCategory =
  | 'All'
  | 'Espresso & Coffee'
  | 'Botanicals & Tea'
  | 'Bakery';

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Espresso & Coffee',
  'Botanicals & Tea',
  'Bakery',
];

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  meta: string;
  price: number;
  description: string;
  image: string;
  featured?: boolean;
}

export interface OpeningHourRow {
  dayIndex: number;
  dayName: string;
  shortDay: string;
  displayHours: string;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  roleAndOrg: string;
  favoriteItem: string;
  rating: number;
  quote: string;
}

export const CAFE_INFO = {
  name: 'Bean & Bloom',
  addressLine1: '742 SE Hawthorne Terrace',
  addressLine2: 'Portland, OR 97214',
  neighborhood: 'Buckman · Sunnyside Corner',
  phone: '(503) 555-0194',
  email: 'hello@beanandbloom.cafe',
  coordinates: { lat: 45.5122, lng: -122.6587 },
  interiorImage: '/assets/aistudio/cafe_interior_warm_1796673079134_4a2ebfe2.jpg',
};

export const PICKUP_SLOTS = [
  'In 15 minutes',
  'In 30 minutes',
  'In 45 minutes',
  'In 1 hour',
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'wildflower-honey-oat-latte',
    name: 'Wildflower Honey Oat Latte',
    category: 'Espresso & Coffee',
    meta: '12 oz · Hot or Iced · House Signature',
    price: 6.25,
    description:
      'Double ristretto of our seasonal Ethiopian blend steamed with velvety oat milk and raw Oregon wildflower honey.',
    image: '/assets/aistudio/drink_signature_latte_1796673079140_f2c9129e.jpg',
    featured: true,
  },
  {
    id: 'matcha-rose-bloom',
    name: 'Matcha Rose Bloom',
    category: 'Botanicals & Tea',
    meta: '12 oz · Iced · Ceremonial Grade',
    price: 6.75,
    description:
      'First-harvest Uji ceremonial matcha whisked to order over cold-pressed oat milk and organic Damascus rose cream.',
    image: '/assets/aistudio/drink_matcha_bloom_1796673079441_6efe8b33.jpg',
    featured: true,
  },
  {
    id: 'braided-cardamom-knot',
    name: 'Braided Cardamom Knot',
    category: 'Bakery',
    meta: 'Baked at 6:30 AM · Warm',
    price: 5.25,
    description:
      'Slow-fermented laminated brioche knotted with freshly mortar-ground green cardamom, brown butter, and pearl sugar.',
    image: '/assets/aistudio/pastry_cardamom_bun_1796673079224_78001111.jpg',
    featured: true,
  },
  {
    id: 'velvet-gibraltar-cortado',
    name: 'Velvet Gibraltar Cortado',
    category: 'Espresso & Coffee',
    meta: '4.5 oz · Dark Chocolate & Hazelnut',
    price: 4.75,
    description:
      'Equal parts syrupy double espresso and lightly textured whole or oat milk served warm in fluted glass.',
    image: '/assets/aistudio/drink_velvet_cortado_1796673918793_a92327d6.jpg',
  },
  {
    id: 'single-origin-pour-over',
    name: 'Single-Origin Pour Over',
    category: 'Espresso & Coffee',
    meta: '10 oz · Washed Colombia · Light Roast',
    price: 6.0,
    description:
      'Hand-poured washed Huila micro-lot blooming with white peach, bergamot blossom, and crisp cane sugar sweetness.',
    image: '/assets/aistudio/drink_pour_over_carafe_1796673918616_25c3c1d0.jpg',
  },
  {
    id: 'hibiscus-yuzu-espresso-tonic',
    name: 'Hibiscus Yuzu Espresso Tonic',
    category: 'Botanicals & Tea',
    meta: '12 oz · Sparkling · Citrus & Berry',
    price: 6.5,
    description:
      'Bright floral espresso floated over small-batch botanical tonic, steeped crimson hibiscus, and Japanese yuzu peel.',
    image: '/assets/aistudio/drink_hibiscus_tonic_1796673918296_d1cd2729.jpg',
  },
  {
    id: 'roasted-fig-spice-chai',
    name: 'Roasted Fig & Spice Chai',
    category: 'Botanicals & Tea',
    meta: '12 oz · Hot or Iced · Caffeine Medium',
    price: 5.5,
    description:
      'Loose-leaf Assam simmered with whole ginger root, toasted star anise, Tellicherry peppercorn, and mission fig reduction.',
    image: '/assets/aistudio/drink_fig_chai_1796673919358_25ec9d52.jpg',
  },
  {
    id: 'brown-butter-croissant',
    name: 'Brown Butter Croissant',
    category: 'Bakery',
    meta: 'Baked Fresh Daily · Flaky',
    price: 4.95,
    description:
      'Twenty-seven honeycomb layers made with cultured brown butter and stone-milled Pacific Northwest pastry flour.',
    image: '/assets/aistudio/pastry_brown_butter_croissant_1796673919167_9accfb6b.jpg',
  },
  {
    id: 'roasted-pistachio-bostock',
    name: 'Roasted Pistachio Bostock',
    category: 'Bakery',
    meta: 'Contains Tree Nuts · Morning Batch',
    price: 5.75,
    description:
      'Toasted brioche soaked in orange blossom syrup, baked under rich pistachio almond frangipane and crushed nuts.',
    image: '/assets/aistudio/pastry_pistachio_bostock_1796673918848_0757d60d.jpg',
  },
];

export const OPENING_HOURS: OpeningHourRow[] = [
  {
    dayIndex: 1,
    dayName: 'Monday',
    shortDay: 'Mon',
    displayHours: '7:00 AM – 6:00 PM',
    openHour: 7,
    openMinute: 0,
    closeHour: 18,
    closeMinute: 0,
  },
  {
    dayIndex: 2,
    dayName: 'Tuesday',
    shortDay: 'Tue',
    displayHours: '7:00 AM – 6:00 PM',
    openHour: 7,
    openMinute: 0,
    closeHour: 18,
    closeMinute: 0,
  },
  {
    dayIndex: 3,
    dayName: 'Wednesday',
    shortDay: 'Wed',
    displayHours: '7:00 AM – 6:00 PM',
    openHour: 7,
    openMinute: 0,
    closeHour: 18,
    closeMinute: 0,
  },
  {
    dayIndex: 4,
    dayName: 'Thursday',
    shortDay: 'Thu',
    displayHours: '7:00 AM – 6:00 PM',
    openHour: 7,
    openMinute: 0,
    closeHour: 18,
    closeMinute: 0,
  },
  {
    dayIndex: 5,
    dayName: 'Friday',
    shortDay: 'Fri',
    displayHours: '7:00 AM – 7:00 PM',
    openHour: 7,
    openMinute: 0,
    closeHour: 19,
    closeMinute: 0,
  },
  {
    dayIndex: 6,
    dayName: 'Saturday',
    shortDay: 'Sat',
    displayHours: '8:00 AM – 7:00 PM',
    openHour: 8,
    openMinute: 0,
    closeHour: 19,
    closeMinute: 0,
  },
  {
    dayIndex: 0,
    dayName: 'Sunday',
    shortDay: 'Sun',
    displayHours: '8:00 AM – 5:00 PM',
    openHour: 8,
    openMinute: 0,
    closeHour: 17,
    closeMinute: 0,
  },
];

export const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'review-claire',
    author: 'Claire Sato',
    roleAndOrg: 'Ceramicist · Hawthorne Clay Studio',
    favoriteItem: 'Wildflower Honey Oat Latte',
    rating: 5,
    quote:
      'My morning ritual before studio prep—their honey oat latte stays balanced, velvety, and nutty to the final sip.',
  },
  {
    id: 'review-marcus',
    author: 'Marcus Halvorsen',
    roleAndOrg: 'Architect · Willamette Design Co-op',
    favoriteItem: 'Braided Cardamom Knot',
    rating: 5,
    quote:
      'Freshly ground cardamom and flaky brown-butter brioche straight from the 6:30 AM deck oven every time.',
  },
  {
    id: 'review-nora',
    author: 'Nora Al-Mansoor',
    roleAndOrg: 'Botanical Illustrator · Sunnyside Press',
    favoriteItem: 'Matcha Rose Bloom',
    rating: 5,
    quote:
      'Smooth ceremonial Uji matcha with subtle Damascus rose cream and zero bitterness.',
  },
];
