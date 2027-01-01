/* ============================================================
   FORM3D SETTINGS. Change these lines, save, and refresh the site.
   Keep the quotes ' ' around text and the comma at the end of each line.
   Leave a line as '' if you do not have the answer yet.
   ============================================================ */
/* The dashboard's database (Supabase). With both lines filled in, products, categories and the settings below come from
   the dashboard (admin.html); this file and products.js are then only a spare copy for when the database cannot be reached.
   The key is the public one: it only lets visitors read the shop and send an order. */
const DATABASE = { url: 'https://pbxydibqbgqqfcdnsvbp.supabase.co', key: 'sb_publishable_gGB7MivbNo9bsZ7-Fn9AGQ_KX06MVaU' };

const SETTINGS = {
  // Your WhatsApp number with country code, digits only. Example for Lebanon: '96170123456'
  whatsapp: '96171183679',

  // true shows a small bar saying prices are samples. Change to false when your prices are right.
  preview: true,

  // Shown on the contact page and in the footer
  email: '',
  instagram: 'form3d.lb',   // the page name, without @
  hours: '',                // example: 'Monday to Saturday, 9 to 6'

  // Shown on the product, cart and contact pages
  productionTime: '',       // example: '3 to 5 days'
  deliveryAreas: '',        // example: 'All of Lebanon'
  deliveryCost: '',         // example: '$4, free above $50'
  payment: '',              // example: 'Cash on delivery or Whish'
  returns: '',              // example: 'We replace any piece that arrives damaged'
};
