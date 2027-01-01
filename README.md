# Form3D website

Online shop for Form3D 3D printed products, with ordering through WhatsApp. Plain HTML, CSS and JavaScript, with nothing to install: open `index.html` in a browser.

**This is a preview.** Prices and product details are samples, and the WhatsApp number is not set yet.

## Before opening the shop to customers

1. `js/config.js`: write the WhatsApp number, delivery areas and payment.
2. `js/products.js`: check every price, size, color, material and description.
3. `js/config.js`: change `preview: true` to `preview: false`.

## Add a product

1. Put its photo in `images`. A cut-out photo with no background looks best.
2. In `js/products.js`, copy one product block, paste it below and change the text.

The categories are at the top of `js/products.js`. A new product appears in the shop, in the search and in the filters by itself.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `shop.html` | Shop, search and filters |
| `product.html` | One product (all products use this page) |
| `favorites.html` | Saved products |
| `cart.html` | Cart and WhatsApp order |
| `create.html` | Create Your Own, empty for now |
| `contact.html` | Delivery and contact |
| `404.html` | Shown when a link is wrong |

The cart and favorites are saved in each customer's own browser. The site does not store orders: they arrive in WhatsApp.

Fonts: Bricolage Grotesque and Montserrat, under the licenses in `fonts`.
