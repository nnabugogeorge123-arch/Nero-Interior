export const SERVICES = [
  {
    id: 'wardrobes',
    category: 'Residential Joinery',
    timeline: '2–4 Weeks',
    title: 'Custom Wardrobes & Walk-In Closets',
    description:
      'Floor-to-ceiling hinged, sliding, or open walk-in systems engineered with 18mm moisture-resistant boards, velvet-lined jewelry drawers, fluted glass fronts, and warm LED motion strips.',
    specHighlight: 'Blum / Hettich Soft-Close Hardware',
    image: '/images/service_wardrobes.jpg',
  },
  {
    id: 'kitchens',
    category: 'Architectural Kitchens',
    timeline: '3–5 Weeks',
    title: 'Modern Kitchen Cabinets & Islands',
    description:
      'Built on marine-grade waterproof carcasses with matte lacquer, timber veneer, or high-pressure laminate doors—integrated seamlessly with quartz, granite, and built-in appliances.',
    specHighlight: 'Marine Ply Carcass + Pull-Out Pantries',
    image: '/images/service_kitchens.jpg',
  },
  {
    id: 'consoles',
    category: 'Living & Lounge',
    timeline: '1–2 Weeks',
    title: 'TV Consoles & Feature Media Walls',
    description:
      'Architectural media walls combining vertical fluted oak slats, sintered stone backing, concealed ventilation, and floating credenzas with zero visible cabling.',
    specHighlight: 'Concealed Routing + Ambient Backlighting',
    image: '/images/service_media_wall.jpg',
  },
  {
    id: 'industrial',
    category: 'Commercial & Hospitality',
    timeline: 'Turnkey Scale',
    title: 'Large-Scale & Industrial Contracts',
    description:
      'Batch-engineered room packages for hotels, serviced apartments, executive offices, and real estate developments—complete with BOQ pricing and phased site delivery.',
    specHighlight: 'BOQ / CAD Specs + Multi-Unit Production',
    image: '/images/service_commercial.jpg',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Consultation & Site Survey',
    detail: 'Laser measurements, architectural drawing review, and functional space audit.',
    icon: 'ruler',
  },
  {
    step: '02',
    title: '3D CAD & BOQ Sign-Off',
    detail: 'Material sample boards, transparent Bill of Quantities, and production timeline.',
    icon: 'spreadsheet',
  },
  {
    step: '03',
    title: 'Precision Workshop Build',
    detail: 'CNC cutting, edge-banding, and dry-fit assembly under strict quality inspection.',
    icon: 'wrench',
  },
  {
    step: '04',
    title: 'White-Glove Site Installation',
    detail: 'Clean, punctual on-site fitting and final handover by our master craftsmen.',
    icon: 'truck',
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
    caption:
      'Batch-built room packages for hotels, offices and estates, priced by BOQ.',
  },
  {
    id: 'on-site',
    label: 'On-Site Work',
    image: '/images/hero_onsite_work.jpg',
    alt: 'A Nero Interior craftsman measuring and scribing a kitchen base unit on site, doors laid out on the dust sheet',
    caption:
      'Our own crew on site: every carcass scribed, levelled and aligned.',
  },
  {
    id: 'wardrobes',
    label: 'Wardrobes & Cabinets',
    image: '/images/hero_wardrobes.jpg',
    alt: 'Floor-to-ceiling custom wardrobe in forest green and fluted oak, one section open to lit shelving and soft-close drawers',
    caption:
      'Floor-to-ceiling joinery with soft-close hardware and warm motion-strip lighting.',
  },
  {
    id: 'living',
    label: 'Living & Consoles',
    image: '/images/hero_living_console.jpg',
    alt: 'Sunlit living room with an alabaster sofa, fluted oak media console on a gold frame and a terracotta accent chair',
    caption:
      'Ready-to-buy sofas, consoles and media walls to bespoke spec.',
  },
];
