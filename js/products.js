/* ============================================================
   FORM3D PRODUCTS. Each { ... } block is one product.
   To add one: copy a block, paste it below, change the text, and give it a new id.
   To delete one: remove its whole block. To hide one: add  hidden: true,

   id            short name for the link, no spaces
   type          one of the types in CATEGORIES below; it decides where the product appears in the shop
   price         in US dollars, for the first size in the list. Write  null  if it is not decided:
                 the site then shows "Ask for price" with a WhatsApp button
   added         the day it was added, year-month-day (used by "Newest arrivals")
   availability  'Made to order' or 'In stock'
   background    the color behind the product
   photos        files inside the images folder; the first one is the main photo
   sizes         [ 'text', extra price ]. Leave out sizes, colors, materials or engrave if not known
   colors        [ 'name', 'color code' ]
   engrave       set to a price to offer a name on the piece, or null
   search        extra words customers may type to find it
   home          true shows it in the big slideshow at the top of the home page
   featured      true shows it in "Featured pieces" on the home page (the first four are used)
   ============================================================ */

/* The shop's categories. To add one, copy a line. A category or type with no products stays hidden,
   unless it has  soon: true : then it shows "Coming soon" until its first product is added. */
const CATEGORIES = [
  { name: 'Religious Art', text: 'Figurines and reliefs for the home, the prayer corner or a meaningful gift.',
    types: ['Religious Figurines', 'Wall Art & Reliefs'] },
  { name: 'Home Decor', text: 'Expressive pieces and figurines that give a shelf, a desk or a room its own character.',
    types: ['Home Accents', 'Character Figurines'] },
  { name: 'Ramadan Collection', text: 'Decorations and gifts for the holy month.',
    types: ['Ramadan Decorations'], soon: true },
  { name: 'Christmas Collection', text: 'Cheerful characters and decorations for the season.',
    types: ['Christmas Characters', 'Christmas Decorations'] },
];

/* the home page tile of each type: [ short text, background ] */
const TYPE_TILES = {
  'Religious Figurines': ['Saints and devotional pieces', '#ffd866'],
  'Wall Art & Reliefs': ['Detailed scenes for the home', '#40e0d0'],
  'Home Accents': ['Statement pieces', '#cfc3fa'],
  'Character Figurines': ['For desks and shelves', '#ffb3a5'],
};

const PRODUCTS = [
  {
    id: 'pouring-coffee-cup', name: 'Pouring Coffee Cup', type: 'Home Accents', price: null,
    added: '2027-01-01', availability: 'Made to order',
    background: '#ffc93c', photos: ['coffee.webp'],
    description: 'A cup that seems to float in the air while the coffee pours out and splashes onto its saucer. A playful piece for a coffee corner, a kitchen shelf or a desk.',
    search: 'floating mug sculpture art splash kitchen decor gift',
    home: true, featured: true,
  },
  {
    id: 'holy-family', name: 'Holy Family Relief', type: 'Wall Art & Reliefs', price: 38,
    added: '2026-12-22', availability: 'Made to order',
    background: '#40e0d0', photos: ['family.webp'],
    description: 'Mary, Joseph and the child Jesus, shown close together in soft, detailed relief. A calm piece for the home, and a thoughtful gift for a wedding or a new house.',
    search: 'jesus joseph mary nativity christian catholic wall decor',
    sizes: [['12 × 14 × 2 cm', 0], ['18 × 21 × 3 cm', 14]],
    colors: [['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Terracotta', '#d9735f'], ['Sage', '#b9cc86']], materials: ['PLA', 'Resin'], engrave: 4, home: true, featured: true,
  },
  {
    id: 'astronaut-figurine', name: 'Astronaut Figurine', type: 'Character Figurines', price: null,
    added: '2027-01-01', availability: 'Made to order',
    background: '#b9a5f5', photos: ['astronaut.webp'],
    description: 'A little astronaut with a big round helmet, a chest panel and sturdy boots. For a desk, a shelf or a child’s room.',
    search: 'space spaceman nasa toy kids statue',
    home: true, featured: true,
  },
  {
    id: 'gorilla-drink-holder', name: 'Gorilla Drink Holder', type: 'Home Accents', price: null,
    added: '2027-01-01', availability: 'Made to order',
    background: '#ffd866', photos: ['gorilla.webp'],
    description: 'A wide-eyed gorilla that holds your can between its hands. A fun piece for a gaming desk, a bar or a gift.',
    search: 'monster energy can stand monkey gaming',
    featured: true,
  },
  {
    id: 'lion-figurine', name: 'Lion Figurine', type: 'Character Figurines', price: null,
    added: '2027-01-01', availability: 'Made to order',
    background: '#ff9582', photos: ['lion.webp'],
    description: 'A friendly sitting lion with a full, petal-shaped mane and soft round paws. For a shelf, a desk or a child’s room.',
    search: 'animal toy kids safari statue',
    home: true,
  },
  {
    id: 'heart-of-mary', name: 'Heart of Mary Figurine', type: 'Religious Figurines', price: 32,
    added: '2026-12-22', availability: 'Made to order',
    background: '#bfe3ff', photos: ['mary.webp'],
    description: 'Mary with a radiant halo and her hand beside her heart, in a softly draped cloak. A gift for a baptism, a first communion or a prayer corner at home.',
    search: 'virgin mary our lady statue catholic christian',
    sizes: [['8 × 12 × 4 cm', 0], ['12 × 18 × 6 cm', 16]],
    colors: [['Terracotta', '#d9735f'], ['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Sage', '#b9cc86']], materials: ['PLA', 'Resin'], engrave: 4, home: true,
  },
  {
    id: 'saint-therese', name: 'Saint Thérèse Figurine', type: 'Religious Figurines', price: 32,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffd866', photos: ['therese.webp'],
    description: 'Saint Thérèse holding a crucifix and roses, in front of a cross covered in flowers. The figurine stands on its own base.',
    search: 'saint therese lisieux statue roses cross catholic christian',
    sizes: [['9 × 15 × 6 cm', 0], ['12 × 20 × 8 cm', 14]],
    colors: [['Sage', '#b9cc86'], ['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Terracotta', '#d9735f']], materials: ['PLA', 'Resin'], engrave: 4,
  },
  {
    id: 'smiling-candelabra', name: 'Smiling Candelabra', type: 'Home Accents', price: null,
    added: '2027-01-01', availability: 'Made to order',
    background: '#cfc3fa', photos: ['candle.webp'],
    description: 'A three-armed candelabra with a cheerful face, finished in gold and white with orange printed flames. A decorative piece full of character.',
    search: 'candle holder candlestick character gold decor',
  },
  {
    id: 'last-supper', name: 'Last Supper Wall Panel', type: 'Wall Art & Reliefs', price: 45,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffb3a5', photos: ['supper.webp'],
    description: 'The Last Supper in deep relief, with the full table and the room behind it, set inside a slim frame. Made for a dining room or living room wall.',
    search: 'jesus apostles plaque wall decor catholic christian',
    sizes: [['30 × 15 × 2 cm', 0], ['40 × 20 × 2.5 cm', 20]],
    colors: [['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad']], materials: ['PLA'], engrave: null,
  },

  /* Christmas: hidden until next season. Remove  hidden: true  to bring a piece back. */
  {
    hidden: true, id: 'gingerbread-friend', name: 'Gingerbread Man', type: 'Christmas Characters', price: 9,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffc93c', photos: ['ginger.webp', 'christmas-set.webp'],
    description: 'A smiling gingerbread man with a red Santa hat, a bow tie and white icing details. Finished in full color with a glossy look, he pairs well with the other pieces in the Christmas Collection.',
    search: 'gingerbread friend cookie xmas noel decoration',
    sizes: [['5 × 6 × 1 cm', 0], ['8 × 10 × 1.5 cm', 5]],
    colors: [['As in the photo', '#b8692c']], materials: ['PLA'], engrave: 3,
  },
  {
    hidden: true, id: 'snowman-red-scarf', name: 'Snowman with Red Scarf', type: 'Christmas Characters', price: 9,
    added: '2026-12-22', availability: 'Made to order',
    background: '#b9a5f5', photos: ['snowred.webp', 'christmas-set.webp'],
    description: 'A round snowman in a red hat with a white pompom and a textured red scarf. Finished in full color with a glossy look.',
    search: 'xmas noel winter decoration',
    sizes: [['4 × 6 × 1 cm', 0], ['7 × 10 × 1.5 cm', 5]],
    colors: [['As in the photo', '#d3202a']], materials: ['PLA'], engrave: 3,
  },
  {
    hidden: true, id: 'christmas-tree', name: 'Christmas Tree', type: 'Christmas Decorations', price: 8,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ff9582', photos: ['tree.webp', 'christmas-set.webp'],
    description: 'A layered green tree with colored baubles and a gold star on top. Finished in full color with a glossy look.',
    search: 'xmas noel ornament charm decoration',
    sizes: [['5 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#2f7d32']], materials: ['PLA'], engrave: 3,
  },
  {
    hidden: true, id: 'gingerbread-house', name: 'Gingerbread House', type: 'Christmas Decorations', price: 11,
    added: '2026-12-22', availability: 'Made to order',
    background: '#6fe7db', photos: ['house.webp', 'christmas-set.webp'],
    description: 'A cream gingerbread house with a pink icing roof, a chimney and a small pink door. Finished in full color with a glossy look.',
    search: 'cookie xmas noel ornament decoration',
    sizes: [['6 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#f4d3bd']], materials: ['PLA'], engrave: 3,
  },
  {
    hidden: true, id: 'little-train', name: 'Christmas Train', type: 'Christmas Decorations', price: 12,
    added: '2026-12-22', availability: 'Made to order',
    background: '#cfc3fa', photos: ['train.webp', 'christmas-set.webp'],
    description: 'A red and green toy train with gold wheels and a gold star. Finished in full color with a glossy look.',
    search: 'little train engine xmas noel ornament decoration',
    sizes: [['7 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#c92a2a']], materials: ['PLA'], engrave: 3,
  },
  {
    hidden: true, id: 'snowman-earmuffs', name: 'Snowman with Earmuffs', type: 'Christmas Characters', price: 8,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffd866', photos: ['snowgreen.webp', 'christmas-set.webp'],
    description: 'A cheerful snowman tilting his head, with red earmuffs, red mittens and a long green scarf. Finished in full color with a glossy look.',
    search: 'xmas noel winter decoration charm',
    sizes: [['4 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#2f8f4e']], materials: ['PLA'], engrave: 3,
  },
].filter(p => !p.hidden);

/* filled in from the lists above */
function completeProducts() {
  PRODUCTS.forEach(p => {
    p.sizes ||= []; p.colors ||= []; p.materials ||= [];
    p.category = (CATEGORIES.find(c => c.types.includes(p.type)) || CATEGORIES[0]).name;
  });
}
completeProducts();
