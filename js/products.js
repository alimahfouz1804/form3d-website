/* ============================================================
   FORM3D PRODUCTS. Each { ... } block is one product.
   To add one: copy a block, paste it below, change the text, and give it a new id.
   To delete one: remove its whole block. To hide one: add  hidden: true,

   id          short name for the link, no spaces
   price       in US dollars, for the first size in the list
   shade       White, Green, Coral, Red or Brown (used by "Shop by color")
   background  the color behind the product
   photos      files inside the images folder; the first one is the main photo
   sizes       [ 'text', extra price ]
   colors      [ 'name', 'color code' ]
   engrave     set to a price to offer a name on the piece, or null
   home        true shows it in the big slideshow at the top of the home page
   ============================================================ */
const CATEGORIES = [
  'Home Decor', 'Personalized Gifts', 'Desk Accessories', 'Phone Accessories',
  'Keychains', 'Custom 3D Prints', 'Toys and Miniatures', 'Functional and Practical Objects',
];

const PRODUCTS = [
  {
    id: 'gingerbread-friend', name: 'Gingerbread friend', category: 'Toys and Miniatures', price: 9,
    shade: 'Brown', background: '#ffc93c', photos: ['ginger.webp', 'christmas-set.webp'],
    description: 'A smiling gingerbread figure with a red hat and bow tie. Small enough for a tree branch, a gift box or a desk.',
    sizes: [['5 × 6 × 1 cm', 0], ['8 × 10 × 1.5 cm', 5]],
    colors: [['As in the photo', '#b8692c']], materials: ['PLA'], engrave: 3, home: true,
  },
  {
    id: 'holy-family', name: 'Holy Family relief', category: 'Home Decor', price: 38,
    shade: 'White', background: '#40e0d0', photos: ['family.webp'],
    description: 'Mary, Joseph and the child Jesus in soft relief, for a shelf or a wall. Add a family name to make it a gift.',
    sizes: [['12 × 14 × 2 cm', 0], ['18 × 21 × 3 cm', 14]],
    colors: [['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Terracotta', '#d9735f'], ['Sage', '#b9cc86']], materials: ['PLA', 'Resin'], engrave: 4, home: true,
  },
  {
    id: 'snowman-red-scarf', name: 'Snowman in a red scarf', category: 'Toys and Miniatures', price: 9,
    shade: 'Red', background: '#b9a5f5', photos: ['snowred.webp', 'christmas-set.webp'],
    description: 'A round little snowman wrapped up in a red hat and scarf, with a glossy finish.',
    sizes: [['4 × 6 × 1 cm', 0], ['7 × 10 × 1.5 cm', 5]],
    colors: [['As in the photo', '#d3202a']], materials: ['PLA'], engrave: 3, home: true,
  },
  {
    id: 'christmas-tree', name: 'Christmas tree charm', category: 'Keychains', price: 8,
    shade: 'Green', background: '#ff9582', photos: ['tree.webp', 'christmas-set.webp'],
    description: 'A decorated tree with a gold star. Order it as a charm for keys, bags or presents.',
    sizes: [['5 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#2f7d32']], materials: ['PLA'], engrave: 3, home: true,
  },
  {
    id: 'heart-of-mary', name: 'Heart of Mary figure', category: 'Personalized Gifts', price: 32,
    shade: 'Coral', background: '#bfe3ff', photos: ['mary.webp'],
    description: 'A detailed devotional figure with a flowing cloak. A gift for a baptism, a first communion or a home altar.',
    sizes: [['8 × 12 × 4 cm', 0], ['12 × 18 × 6 cm', 16]],
    colors: [['Terracotta', '#d9735f'], ['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Sage', '#b9cc86']], materials: ['PLA', 'Resin'], engrave: 4, home: true,
  },
  {
    id: 'saint-therese', name: 'Saint Thérèse with roses', category: 'Home Decor', price: 32,
    shade: 'Green', background: '#ffd866', photos: ['therese.webp'],
    description: 'Saint Thérèse holding her roses in front of a flowered cross, on its own base.',
    sizes: [['9 × 15 × 6 cm', 0], ['12 × 20 × 8 cm', 14]],
    colors: [['Sage', '#b9cc86'], ['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad'], ['Terracotta', '#d9735f']], materials: ['PLA', 'Resin'], engrave: 4,
  },
  {
    id: 'last-supper', name: 'Last Supper wall panel', category: 'Home Decor', price: 45,
    shade: 'White', background: '#ffb3a5', photos: ['supper.webp', 'supperback.webp'],
    description: 'The Last Supper in deep relief, inside a slim frame, ready for a dining room wall.',
    sizes: [['30 × 15 × 2 cm', 0], ['40 × 20 × 2.5 cm', 20]],
    colors: [['Matte white', '#f3f2ee'], ['Stone', '#b9b6ad']], materials: ['PLA'], engrave: null,
  },
  {
    id: 'gingerbread-house', name: 'Gingerbread house', category: 'Toys and Miniatures', price: 11,
    shade: 'White', background: '#6fe7db', photos: ['house.webp', 'christmas-set.webp'],
    description: 'A sweet little house with a pink icing roof and a red door.',
    sizes: [['6 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#f4d3bd']], materials: ['PLA'], engrave: 3,
  },
  {
    id: 'little-train', name: 'Little train', category: 'Toys and Miniatures', price: 12,
    shade: 'Red', background: '#cfc3fa', photos: ['train.webp', 'christmas-set.webp'],
    description: 'A bright red and green engine with gold wheels, made to sit beside the other Christmas pieces.',
    sizes: [['7 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#c92a2a']], materials: ['PLA'], engrave: 3,
  },
  {
    id: 'snowman-earmuffs', name: 'Snowman with earmuffs', category: 'Keychains', price: 8,
    shade: 'Green', background: '#ffd866', photos: ['snowgreen.webp', 'christmas-set.webp'],
    description: 'A cheerful snowman in red earmuffs and a green scarf, in charm size.',
    sizes: [['4 × 6 × 1 cm', 0]],
    colors: [['As in the photo', '#2f8f4e']], materials: ['PLA'], engrave: 3,
  },
].filter(p => !p.hidden);
