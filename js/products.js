/* ============================================================
   FORM3D PRODUCTS. Each { ... } block is one product.
   To add one: copy a block, paste it below, change the text, and give it a new id.
   To delete one: remove its whole block. To hide one: add  hidden: true,

   id            short name for the link, no spaces
   type          one of the types in CATEGORIES below; it decides where the product appears in the shop
   price         in US dollars, for the first size in the list
   added         the day it was added, year-month-day (used by "Newest arrivals")
   availability  'Made to order' or 'In stock'
   background    the color behind the product
   photos        files inside the images folder; the first one is the main photo
   sizes         [ 'text', extra price ]
   colors        [ 'name', 'color code' ]
   engrave       set to a price to offer a name on the piece, or null
   search        extra words customers may type to find it
   home          true shows it in the big slideshow at the top of the home page
   featured      true shows it in "Featured pieces" on the home page (the first four are used)
   ============================================================ */

/* The shop's categories. To add one, copy a line. A category or type with no products stays hidden. */
const CATEGORIES = [
  { name: 'Religious Art', text: 'Figurines and reliefs for the home, the prayer corner or a meaningful gift.',
    types: ['Religious Figurines', 'Wall Art & Reliefs'] },
  { name: 'Christmas Collection', text: 'Cheerful characters and decorations for the season.',
    types: ['Christmas Characters', 'Christmas Decorations'] },
];

const PRODUCTS = [
  {
    id: 'gingerbread-friend', name: 'Gingerbread Man', type: 'Christmas Characters', price: 9,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffc93c', photos: ['ginger.webp', 'christmas-set.webp'],
    description: 'A smiling gingerbread man with a red Santa hat, a bow tie and white icing details. Finished in full color with a glossy look, he pairs well with the other pieces in the Christmas Collection.',
    search: 'gingerbread friend cookie xmas noel decoration',
    sizes: [['5 × 6 × 1 cm', 0], ['8 × 10 × 1.5 cm', 5]],
    colors: [['As in the photo', '#b8692c']], materials: ['PLA'], engrave: 3, home: true,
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
    id: 'snowman-red-scarf', name: 'Snowman with Red Scarf', type: 'Christmas Characters', price: 9,
    added: '2026-12-22', availability: 'Made to order',
    background: '#b9a5f5', photos: ['snowred.webp', 'christmas-set.webp'],
    description: 'A round snowman in a red hat with a white pompom and a textured red scarf. Finished in full color with a glossy look.',
    search: 'xmas noel winter decoration',
    sizes: [['4 × 6 × 1 cm', 0], ['7 × 10 × 1.5 cm', 5]],
    colors: [['As in the photo', '#d3202a']], materials: ['PLA'], engrave: 3, home: true,
  },
  {
    id: 'christmas-tree', name: 'Christmas Tree', type: 'Christmas Decorations', price: 8,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ff9582', photos: ['tree.webp', 'christmas-set.webp'],
    description: 'A layered green tree with colored baubles and a gold star on top. Finished in full color with a glossy look.',
    search: 'xmas noel ornament charm decoration',
    sizes: [['5 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#2f7d32']], materials: ['PLA'], engrave: 3, home: true, featured: true,
  },
  {
    id: 'heart-of-mary', name: 'Heart of Mary Figurine', type: 'Religious Figurines', price: 32,
    added: '2026-12-22', availability: 'Made to order',
    background: '#bfe3ff', photos: ['mary.webp'],
    description: 'Mary with a radiant halo and her hand beside her heart, in a softly draped cloak. A gift for a baptism, a first communion or a prayer corner at home.',
    search: 'virgin mary our lady statue catholic christian',
    sizes: [['8 × 12 × 4 cm', 0], ['12 × 18 × 6 cm', 16]],
    colors: [['Terracotta', '#d9735f'], ['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Sage', '#b9cc86']], materials: ['PLA', 'Resin'], engrave: 4, home: true, featured: true,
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
    id: 'last-supper', name: 'Last Supper Wall Panel', type: 'Wall Art & Reliefs', price: 45,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffb3a5', photos: ['supper.webp'],
    description: 'The Last Supper in deep relief, with the full table and the room behind it, set inside a slim frame. Made for a dining room or living room wall.',
    search: 'jesus apostles plaque wall decor catholic christian',
    sizes: [['30 × 15 × 2 cm', 0], ['40 × 20 × 2.5 cm', 20]],
    colors: [['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad']], materials: ['PLA'], engrave: null, featured: true,
  },
  {
    id: 'gingerbread-house', name: 'Gingerbread House', type: 'Christmas Decorations', price: 11,
    added: '2026-12-22', availability: 'Made to order',
    background: '#6fe7db', photos: ['house.webp', 'christmas-set.webp'],
    description: 'A cream gingerbread house with a pink icing roof, a chimney and a small pink door. Finished in full color with a glossy look.',
    search: 'cookie xmas noel ornament decoration',
    sizes: [['6 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#f4d3bd']], materials: ['PLA'], engrave: 3,
  },
  {
    id: 'little-train', name: 'Christmas Train', type: 'Christmas Decorations', price: 12,
    added: '2026-12-22', availability: 'Made to order',
    background: '#cfc3fa', photos: ['train.webp', 'christmas-set.webp'],
    description: 'A red and green toy train with gold wheels and a gold star. Finished in full color with a glossy look.',
    search: 'little train engine xmas noel ornament decoration',
    sizes: [['7 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#c92a2a']], materials: ['PLA'], engrave: 3,
  },
  {
    id: 'snowman-earmuffs', name: 'Snowman with Earmuffs', type: 'Christmas Characters', price: 8,
    added: '2026-12-22', availability: 'Made to order',
    background: '#ffd866', photos: ['snowgreen.webp', 'christmas-set.webp'],
    description: 'A cheerful snowman tilting his head, with red earmuffs, red mittens and a long green scarf. Finished in full color with a glossy look.',
    search: 'xmas noel winter decoration charm',
    sizes: [['4 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#2f8f4e']], materials: ['PLA'], engrave: 3,
  },
].filter(p => !p.hidden);

/* filled in from the lists above */
PRODUCTS.forEach(p => { p.category = (CATEGORIES.find(c => c.types.includes(p.type)) || CATEGORIES[0]).name; });
