# Restaurant website (sample brand: Kanal)

A complete website for one restaurant: 9 pages, an opening scene, moving page changes and a table booking with a floor plan.
No build step and no database. Upload the folder to any web host and it works.

## Show it to a client in one minute

1. Open the site and press **Make it yours** on the left edge (on a phone it is inside the menu).
2. Type the client's name and pick colours. The burning name in the opening, the home page and the footer all change. Long names break over two or three lines by themselves.
3. On your own web host you can also send a ready-made link:
   `https://your-site.com/index.html?name=Old%20Harbour%20Smokehouse&place=Kochi&palette=curry`
   Palettes: oxblood, curry, aubergine, indigo, smoke.

## Turn it into the client's real site

| Step | Where |
|---|---|
| Name, phone, WhatsApp, email, address, opening hours, currency, booking rules | `brand.js` |
| Menu, prices, tasting menu, drinks, rooms, tables, questions, gallery | `content.js` |
| Longer texts on a page | the `.html` file of that page |
| Photos | `media/img`: a big file `name.webp` (2000 px wide) and a small one `name-s.webp` (960 px) |
| Round plates | `media/img/plate-*.webp`: a plate seen from above on a clear background |
| Films | `media/video`: the kitchen film is `film.mp4`, and `film-m.mp4` for phones |

Quick way for step one: press **Make it yours**, set everything, press **Copy settings**, paste it into `brand.js`.

## How booking works

A guest chooses how many people, the day and the time, then taps the exact table on the floor plan, then adds their details.
The site prepares a ticket and the guest sends it on WhatsApp or email to the numbers in `brand.js`.

- **Times come from the opening hours** in `brand.js`. The "Open until" line and the days you are closed come from there too.
- **The floor plan** is the list `tables` in `content.js`: position, shape and how many people fit.
- **To receive bookings on a server instead**, put an address in `booking.endpoint` in `brand.js` (your own API, Formspree, a Google Apps Script). The site posts the booking there as JSON.
- **Which tables are taken is sample data.** It comes from the small function `taken()` at the top of `js/reserve.js`. Connect it to the client's booking system before launch.
- The site never takes money and never says a table is confirmed. It says the request was sent.

## Before it goes live

- In `brand.js` set `demoPanel: false` and `sampleNote: false`.
- Replace every sample: dishes, prices, allergens, temperatures, drinks, hours, phone, email, address, the street map on the Visit page and the stories on The fire page.
- **Allergens matter.** The filters on the menu use the `has` list of each dish. Ask the kitchen to check every line.
- Use the client's own photos, above all where people can be recognised.
- Add the client's privacy policy if the site collects personal details on a server.

## Good to know

- Upload the folder as it is, for example to Netlify, Vercel, Hostinger or cPanel. Every page also works on its own address.
- Double-clicking `index.html` on your computer works too, with simpler effects, because browsers limit files opened from disk.
- Visitors who ask their device for less motion get a calm version. Phones get lighter films. Slow devices get lower-resolution effects.
- Photo and film sources are in `CREDITS.md`.

## The motion layer

`js/motion.js` holds the big moving parts and `js/scenes.js` holds what is special to this site.

- **Page changes:** each page arrives in its own way (smoke, a cut, a pour, thrown spice, the burn) carrying a photo. Choose the photo for each page in `PIC` and the style in `KIND`, both in `js/scenes.js`.
- **Spice:** the drawings end on the client's name, taken from `brand.js`. The words are in `index.html`.
- **The cut:** swipes slice `media/img/grill-steak.webp` and uncover `plate-rib.webp`. Swap both to feature another dish.
- **Tickets:** built from the dishes in `content.js`.
- **Phones:** the thumb bar, carousels and rows that open as they pass are automatic below 820 px wide.
- **Less motion:** visitors who ask their device for reduced motion get a still version of every scene.
