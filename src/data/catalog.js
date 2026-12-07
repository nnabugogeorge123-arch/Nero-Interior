// Ids are stable and match the rows in supabase/seed_service_items.sql, so the
// admin console edits these same cards instead of creating duplicates.
export const SERVICES = [
  { id: 'kitchen-cabinets', title: 'Kitchen Cabinets' },
  { id: 'wardrobes', title: 'Wardrobes' },
  { id: 'tv-consoles', title: 'TV Consoles' },
  { id: 'workstations', title: 'Workstations / Office Tables' },
  { id: 'couches', title: 'Couches / Sofas' },
  { id: 'partitions', title: 'Office Partitions' },
  { id: 'shelves', title: 'Shelves & Storage Units' },
  { id: 'doors', title: 'Doors & Other Plywood Jobs' },
];

// Word-for-word studio process copy. The numerals belong to the titles, so the
// section renders no numbering of its own.
export const PROCESS_STEPS = [
  {
    title: '1. Job Inspection',
    detail: 'We will come and see the job space first to understand the work to be done.',
  },
  {
    title: '2. Discussion & Pricing',
    detail:
      'After inspection, we will discuss the price based on the design, size of work, and materials to be used.',
  },
  {
    title: '3. Materials',
    detail:
      'The client can provide the materials, or we can provide the materials. If we are to provide the materials, the client will pay for them.',
  },
  {
    title: '4. Agreement & Payment',
    detail: 'Once the price is agreed, payment terms will be discussed before work begins.',
  },
  {
    title: '5. Execution',
    detail: 'Work will commence as agreed and delivered to standard.',
  },
];

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'sofas', label: 'Sofas & Couches' },
  { id: 'consoles', label: 'TV Consoles' },
  { id: 'tables', label: 'Tables' },
];

export const PRODUCTS = [
  {
    id: 'kairo-sofa',
    name: 'Kairo 3-Seater Linen Sofa',
    category: 'sofas',
    dimensions: '220 × 95 × 82 cm',
    finish: 'Oatmeal Linen',
    price: 1450000,
    tag: 'In Stock',
    image: '/images/product_sofa_kairo.jpg',
  },
  {
    id: 'nero-console',
    name: 'Nero Fluted Walnut Console',
    category: 'consoles',
    dimensions: '200 × 45 × 55 cm',
    finish: 'Smoked Walnut',
    price: 580000,
    tag: 'In Stock',
    image: '/images/product_console_nero.jpg',
  },
  {
    id: 'oba-dining-table',
    name: 'Oba Solid Oak Dining Table',
    category: 'tables',
    dimensions: '240 × 105 × 76 cm',
    finish: '8-Seater Oak',
    price: 1180000,
    tag: 'In Stock',
    image: '/images/product_table_oba.jpg',
  },
  {
    id: 'verde-loveseat',
    name: 'Verde Curved Velvet Loveseat',
    category: 'sofas',
    dimensions: '175 × 88 × 76 cm',
    finish: 'Forest Velvet',
    price: 980000,
    tag: 'In Stock',
    image: '/images/product_sofa_verde.jpg',
  },
  {
    id: 'amina-console',
    name: 'Amina Oak & Travertine Console',
    category: 'consoles',
    dimensions: '190 × 42 × 48 cm',
    finish: 'White Oak',
    price: 740000,
    tag: 'In Stock',
    image: '/images/product_console_amina.jpg',
  },
  {
    id: 'zaria-coffee-table',
    name: 'Zaria Travertine Coffee Table',
    category: 'tables',
    dimensions: '110 × 110 × 38 cm',
    finish: 'Honed Stone',
    price: 520000,
    tag: 'In Stock',
    image: '/images/product_table_zaria.jpg',
  },
  {
    id: 'ikoyi-sectional',
    name: 'Ikoyi L-Shape Executive Sectional',
    category: 'sofas',
    dimensions: '310 × 185 × 84 cm',
    finish: 'Charcoal Bouclé',
    price: 2150000,
    tag: 'In Stock',
    image: '/images/product_sofa_ikoyi.jpg',
  },
];

export const QUOTE_SCOPES = [
  'Small-Scale Residential (1–2 Rooms / Custom Piece)',
  'Full Home / Duplex Joinery Fit-Out',
  'Large-Scale Commercial / Hotel / Estate Contract',
];

export const HERO_SLIDES = [
  {
    id: 'commercial',
    label: 'Commercial Contracts',
    image: '/images/hero_commercial_contracts.jpg',
    alt: 'Nero Interior installers levelling fluted timber and green panelled millwork with brushed gold trim across a large commercial fit-out',
  },
  {
    id: 'on-site',
    label: 'On-Site Work',
    image: '/images/hero_onsite_work.jpg',
    alt: 'A Nero Interior craftsman measuring and scribing a kitchen base unit on site, doors laid out on the dust sheet',
  },
  {
    id: 'wardrobes',
    label: 'Wardrobes & Cabinets',
    image: '/images/hero_wardrobes.jpg',
    alt: 'Floor-to-ceiling custom wardrobe in forest green and fluted oak, one section open to lit shelving and soft-close drawers',
  },
  {
    id: 'living',
    label: 'Living & Consoles',
    image: '/images/hero_living_console.jpg',
    alt: 'Sunlit living room with an alabaster sofa, fluted oak media console on a gold frame and a terracotta accent chair',
  },
];
