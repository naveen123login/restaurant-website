/* ============================================================
   BRAND SETTINGS. This is the only file you need to edit to put
   a client's name on the whole site.
   Tip: open the site, click "Make it yours", change things live,
   then press "Copy settings" and paste the result here.
   ============================================================ */
window.BRAND = {
  id: 'restaurant',
  name: 'Kanal',
  kind: 'Live-fire restaurant',
  tagline: 'Dinner, cooked by firelight.',
  intro: 'Wood, smoke and a very long grill. Open for lunch and dinner in Mylapore, Chennai.',

  palette: 'oxblood',         // oxblood, curry, aubergine, indigo or smoke
  logo: '',                   // path to a logo file, for example 'media/logo.svg'. Leave empty to use the name.
  heroPhoto: '',              // path to a photo to use in place of the kitchen film

  place: { label: 'Mylapore, Chennai', lat: 13.0339, lng: 80.2707, timeZone: 'Asia/Kolkata' },

  contact: {
    phone: '+91 55501 23457',
    whatsapp: '+91 55501 23457',
    email: 'table@kanal.example',
    address: '27 Kiln Street, Mylapore, Chennai 600004'
  },

  /* opening hours, Sunday first. Leave a day empty when you are closed. The "open now" line and the booking times come from here. */
  hours: [
    [['12:30', '15:30'], ['19:00', '23:00']],
    [],
    [['19:00', '23:30']],
    [['12:30', '15:30'], ['19:00', '23:30']],
    [['12:30', '15:30'], ['19:00', '23:30']],
    [['12:30', '15:30'], ['19:00', '00:30']],
    [['12:30', '15:30'], ['19:00', '00:30']]
  ],
  social: { Instagram: 'https://www.instagram.com/', YouTube: 'https://www.youtube.com/' },

  currency: { code: 'INR', locale: 'en-IN', rate: 1 },   // rate multiplies every price, handy when switching currency
  menuNote: 'Prices are in rupees. Taxes are extra. Please tell us about allergies before you order.',

  booking: {
    /* Leave endpoint empty and guests send the finished request on WhatsApp or email.
       Put a web address here (your own API, Formspree, a Google Apps Script) and the site posts the booking to it as JSON. */
    endpoint: '',
    daysAhead: 60,            // how far ahead people can book
    every: 30,                // minutes between booking times
    lastTable: 75,            // minutes before closing that you seat the last table
    maxParty: 14,             // larger groups are sent to the private dining page
    holdMinutes: 15           // how long a table is held
  },

  demoPanel: true,            // the "Make it yours" button. Set to false before a client site goes live.
  sampleNote: true            // small notes that mark sample prices and tables. Set to false once the content is real.
};
