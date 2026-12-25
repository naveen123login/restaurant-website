/* ============================================================
   CONTENT. Dishes, drinks, rooms, prices and questions.
   Everything here is sample content. Replace it with the client's own.
   Prices are in the currency set in brand.js.
   Photos live in media/img. Each has a large file (name.webp) and a small one (name-s.webp).
   Names that start with "plate-" are round plates on a clear background.
   ============================================================ */
window.CONTENT = {

  /* the turning table on the home page. ground is the colour behind the plate, ink is the colour of the words */
  wheel: [
    { word: 'Rib', name: 'Short rib', text: 'Nine hours beside the coals, never over them. Carrots and bone gravy.', price: 1650, img: 'plate-rib', ground: '#6B1421', ink: '#F8E3DA' },
    { word: 'Raw', name: 'Raw seer fish', text: 'Green mango and coriander water, with one very hot flower on top.', price: 980, img: 'plate-seer', ground: '#C9D3B0', ink: '#1E2A12' },
    { word: 'Ash', name: 'Aubergine in ash', text: 'Buried until it gives up. Burnt onion, garden leaves, good oil.', price: 720, img: 'plate-aubergine', ground: '#2A2523', ink: '#F3E7DC', veg: true },
    { word: 'Zest', name: 'Burnt orange', text: 'Jaggery, mint and a pinch of chilli salt. It tastes like a bonfire in January.', price: 480, img: 'plate-orange', ground: '#EE7C2B', ink: '#2A060C', veg: true },
    { word: 'Cold', name: 'Malai kulfi', text: 'The only cold thing in the building. Pistachio and sea salt.', price: 520, img: 'plate-kulfi', ground: '#D8BFC6', ink: '#2B0F1E', veg: true }
  ],

  /* the full menu. has: what a dish contains. heat: 0 to 3 */
  menu: [
    { id: 'smoke', name: 'From the smoke', note: 'Cold and slow, over coconut husk.', items: [
      { name: 'Smoked sardine', text: 'Radish, roast chilli crisps', price: 640, heat: 1, has: ['fish'], img: 'plate-sardine' },
      { name: 'Trout cured in jaggery', text: 'Curd, radish, a spiced twist', price: 890, has: ['fish', 'dairy', 'gluten'], img: 'plate-trout' },
      { name: 'Garden plate', text: 'Smoked fresh cheese, pickled radish, green pea, kumquat', price: 760, veg: true, has: ['dairy'], img: 'plate-garden' },
      { name: 'Beetroot smoked in its skin', text: 'Peanut, sour leaves', price: 520, veg: true, vegan: true, has: ['nuts'] }
    ] },
    { id: 'ash', name: 'From the ash', note: 'Buried, forgotten, then remembered.', items: [
      { name: 'Aubergine in ash', text: 'Burnt onion, garden leaves', price: 720, veg: true, vegan: true, has: [], img: 'plate-aubergine' },
      { name: 'Sweet potato', text: 'Tamarind, black sesame', price: 490, veg: true, vegan: true, has: [] },
      { name: 'Whole garlic', text: 'Pepper butter, toast to spread it on', price: 380, veg: true, heat: 1, has: ['dairy', 'gluten'] }
    ] },
    { id: 'coals', name: 'From the coals', note: 'The loud part of the kitchen.', items: [
      { name: 'Short rib', text: 'Nine hours, carrots, bone gravy', price: 1650, has: [], img: 'plate-rib' },
      { name: 'Kingfish', text: 'Mustard, curry leaf, a little smoke foam', price: 1280, heat: 1, has: ['fish', 'dairy'], img: 'plate-kingfish' },
      { name: 'Prawns in the shell', text: 'Gunpowder butter, lime', price: 1450, heat: 2, has: ['shellfish', 'dairy'] },
      { name: 'Lamb chops', text: 'Black pepper, stone flower', price: 1580, heat: 2, has: [] },
      { name: 'Whole cauliflower', text: 'Coconut, burnt chilli', price: 780, veg: true, vegan: true, heat: 2, has: [] },
      { name: 'Raw banana chops', text: 'Fennel, green chilli', price: 640, veg: true, vegan: true, heat: 1, has: [] }
    ] },
    { id: 'clay', name: 'From the clay oven', note: 'Ninety seconds or ninety minutes. Nothing in between.', items: [
      { name: 'Layered potato', text: 'Charred beans and carrot, parsley', price: 690, veg: true, has: ['dairy'], img: 'plate-potato' },
      { name: 'Quail', text: 'Kashmiri chilli, lime', price: 1180, heat: 2, has: [] },
      { name: 'Ghee roast mushrooms', text: 'Byadgi chilli, curry leaf', price: 760, veg: true, heat: 3, has: ['dairy'] }
    ] },
    { id: 'cool', name: 'Raw and cool', note: 'For the person sitting nearest the fire.', items: [
      { name: 'Raw seer fish', text: 'Green mango, coriander water', price: 980, heat: 2, has: ['fish'], img: 'plate-seer' },
      { name: 'Cucumber', text: 'Buttermilk, mint oil', price: 360, veg: true, has: ['dairy'] },
      { name: 'The chilli plate', text: 'Five kinds of chilli and a glass of milk', price: 290, veg: true, heat: 3, has: ['dairy'], img: 'plate-chilli' }
    ] },
    { id: 'rice', name: 'Rice and bread', note: 'To carry everything else.', items: [
      { name: 'Rice cooked in clay', text: 'Ghee, black cardamom', price: 280, veg: true, has: ['dairy'] },
      { name: 'Ember parotta', text: 'Flaked by hand, one each', price: 120, veg: true, has: ['gluten', 'dairy'] },
      { name: 'Griddled dosa', text: 'Podi, cold-pressed sesame oil', price: 180, veg: true, vegan: true, heat: 1, has: [] },
      { name: 'Smoked curd rice', text: 'Pomegranate, mustard seed', price: 260, veg: true, has: ['dairy'] }
    ] },
    { id: 'sweet', name: 'Sweet', note: 'The fire has gone low by now.', items: [
      { name: 'Burnt orange', text: 'Jaggery, mint, chilli salt', price: 480, veg: true, vegan: true, has: [], img: 'plate-orange' },
      { name: 'Malai kulfi', text: 'Pistachio, sea salt', price: 520, veg: true, has: ['dairy', 'nuts'], img: 'plate-kulfi' },
      { name: 'Buttermilk ice cream', text: 'Beetroot, blueberry, toasted seeds', price: 540, veg: true, has: ['dairy'], img: 'plate-beet' },
      { name: 'Filter coffee', text: 'Palm jaggery, poured from a height', price: 220, veg: true, has: ['dairy'] }
    ] }
  ],
  filters: [['all', 'Everything'], ['veg', 'Vegetarian'], ['vegan', 'Vegan'], ['dairy', 'No dairy'], ['nuts', 'No nuts'], ['gluten', 'No gluten'], ['mild', 'Not hot']],

  /* the tasting menu. t is the temperature in Celsius, ground is the colour of the room at that heat */
  tasting: {
    price: 4800, pairing: 2600, time: 'about three hours',
    courses: [
      { t: 28, how: 'Cold smoke', name: 'Smoked sardine', text: 'Four hours over coconut husk. Radish and roast chilli crisps, eaten with your fingers.', img: 'plate-sardine', ground: '#1D1013', ink: '#F3E7DC' },
      { t: 95, how: 'Ash', name: 'Aubergine', text: 'Buried at noon, dug up when you sit down. Burnt onion, garden leaves.', img: 'plate-aubergine', ground: '#4A0D18', ink: '#F8E3DA' },
      { t: 210, how: 'Clay', name: 'Layered potato', text: 'Pressed overnight, then finished against the oven wall until the edges sing.', img: 'plate-potato', ground: '#8E1D1B', ink: '#FBE6D6' },
      { t: 340, how: 'Coals', name: 'Kingfish', text: 'Forty seconds a side. Mustard, curry leaf and a little of the smoke it made.', img: 'plate-kingfish', ground: '#D24A17', ink: '#1F0507' },
      { t: 480, how: 'Open flame', name: 'Short rib', text: 'Nine hours of patience and one minute of fury.', img: 'plate-rib', ground: '#FFA63D', ink: '#2A060C' },
      { t: 160, how: 'Embers', name: 'Burnt orange', text: 'The fire is dying down. Jaggery, mint, chilli salt.', img: 'plate-orange', ground: '#7A2B3A', ink: '#FBE3DA' },
      { t: -12, how: 'Ice', name: 'Malai kulfi', text: 'And then, mercy. Pistachio and sea salt.', img: 'plate-kulfi', ground: '#C6CFE0', ink: '#1B1B33' }
    ]
  },

  /* the bar. x: bright 0 to smoky 1. y: short 0 to long 1. color is the colour of the drink */
  drinks: [
    { name: 'Husk Old Fashioned', text: 'Bourbon, jaggery, smoke from a coconut husk lit at the table', price: 890, x: .92, y: .14, color: '#B5601C', img: 'smoke-cloche' },
    { name: 'Rosemary, Burnt', text: 'Single malt, honey, a sprig that is still on fire', price: 940, x: .74, y: .32, color: '#CF8A24', img: 'rosemary' },
    { name: 'Coffee Negroni', text: 'Gin, red bitters, filter coffee', price: 860, x: .58, y: .10, color: '#7A2414' },
    { name: 'Pale Martini', text: 'Gin, coconut vinegar, one small onion', price: 850, x: .18, y: .12, color: '#EBD8CB', img: 'martini' },
    { name: 'Mango Leaf Sour', text: 'Gin, green mango, curry leaf', price: 790, x: .10, y: .42, color: '#E8BF26', img: 'coupe' },
    { name: 'Kanal Red', text: 'Mezcal, beetroot, lime, chilli salt', price: 880, x: .84, y: .58, color: '#B01E36', img: 'glass-line' },
    { name: 'Toddy Spritz', text: 'Coconut toddy, lemon, soda', price: 690, x: .30, y: .74, color: '#F0D596' },
    { name: 'Monsoon Highball', text: 'Whisky, vetiver soda, a lot of ice', price: 760, x: .62, y: .84, color: '#DDBE78' },
    { name: 'Kokum Fizz', text: 'Kokum, lime, soda. No alcohol', price: 420, x: .08, y: .86, color: '#A81F4C', zero: true },
    { name: 'Smoked Buttermilk', text: 'Cumin, curry leaf, cold smoke. No alcohol', price: 360, x: .46, y: .56, color: '#F2E7D0', zero: true }
  ],
  wines: [
    { name: 'Red, light and chilled', text: 'For fish that has met a fire', price: 950 },
    { name: 'Red, dark', text: 'For the short rib', price: 1150 },
    { name: 'White, salty', text: 'For everything raw', price: 900 },
    { name: 'Orange', text: 'For the smoke course, and the curious', price: 1100 }
  ],

  /* rooms. seats: the largest party. tables with the same area appear in it on the booking plan */
  rooms: [
    { id: 'counter', name: 'Fire counter', text: 'Ten stools, two metres from the grill. You will smell of smoke and you will not mind.', seats: 4, img: 'counter' },
    { id: 'lamps', name: 'Lamp room', text: 'Red walls, low lamps, tables for two and four. The quiet end of the house.', seats: 6, img: 'lamps' },
    { id: 'long', name: 'Long room', text: 'One bench, many conversations. Good for friends who talk with their hands.', seats: 8, img: 'long-room' },
    { id: 'cellar', name: 'Cellar', text: 'One round table for up to fourteen, between the bottles. The door closes.', seats: 14, img: 'cellar' }
  ],

  /* tables on the booking plan. x and y are the middle of the table on a 1000 by 640 plan. min and max are guests */
  tables: [
    { id: 'C1', area: 'counter', x: 118, y: 262, kind: 'stools', min: 1, max: 2 }, { id: 'C2', area: 'counter', x: 206, y: 262, kind: 'stools', min: 1, max: 2 },
    { id: 'C3', area: 'counter', x: 294, y: 262, kind: 'stools', min: 1, max: 2 }, { id: 'C4', area: 'counter', x: 400, y: 262, kind: 'stools4', min: 2, max: 4 },
    { id: 'L1', area: 'lamps', x: 104, y: 402, kind: 'round', r: 25, min: 1, max: 2 }, { id: 'L2', area: 'lamps', x: 212, y: 402, kind: 'round', r: 25, min: 1, max: 2 },
    { id: 'L3', area: 'lamps', x: 330, y: 408, kind: 'round', r: 34, min: 2, max: 4 }, { id: 'L4', area: 'lamps', x: 104, y: 530, kind: 'square', w: 54, h: 54, min: 2, max: 4 },
    { id: 'L5', area: 'lamps', x: 220, y: 530, kind: 'square', w: 54, h: 54, min: 2, max: 4 }, { id: 'L6', area: 'lamps', x: 356, y: 530, kind: 'square', w: 96, h: 54, min: 4, max: 6 },
    { id: 'T1', area: 'long', x: 566, y: 120, kind: 'square', w: 52, h: 60, min: 1, max: 2 }, { id: 'T2', area: 'long', x: 648, y: 120, kind: 'square', w: 52, h: 60, min: 1, max: 2 },
    { id: 'T3', area: 'long', x: 750, y: 120, kind: 'square', w: 84, h: 60, min: 2, max: 4 }, { id: 'T4', area: 'long', x: 868, y: 120, kind: 'square', w: 84, h: 60, min: 2, max: 4 },
    { id: 'T5', area: 'long', x: 632, y: 262, kind: 'square', w: 168, h: 58, min: 5, max: 8 }, { id: 'T6', area: 'long', x: 850, y: 262, kind: 'square', w: 126, h: 58, min: 4, max: 6 },
    { id: 'P1', area: 'cellar', x: 744, y: 490, kind: 'round', r: 74, min: 8, max: 14 }
  ],

  /* the hearth, from the top down */
  hearth: [
    { id: 'rack', name: 'Smoke rack', t: 60, text: 'Fish hangs here overnight. By the time the smoke climbs this high it has calmed down.' },
    { id: 'hooks', name: 'Hooks', t: 110, text: 'Whole birds turn slowly and drip onto the coals. The coals answer back.' },
    { id: 'oven', name: 'Clay oven', t: 380, text: 'Bread takes ninety seconds. Potatoes take ninety minutes. Both come out singing.' },
    { id: 'grill', name: 'Grill', t: 450, text: 'The loud part. Nothing stays longer than it has to.' },
    { id: 'ash', name: 'Ash', t: 95, text: 'Vegetables are buried here at noon, forgotten, and then remembered.' }
  ],
  woods: [
    { name: 'Tamarind', text: 'Burns the hottest and the longest. It does the heavy work.', img: 'embers' },
    { name: 'Coconut husk', text: 'All smoke, very little flame. Fish loves it.', img: 'grill-smoke' },
    { name: 'Mango', text: 'A sweet, slow smoke for fruit, cheese and butter.', img: 'oven' },
    { name: 'Casuarina', text: 'Steady and quiet. It keeps the fire alive while we sleep.', img: 'coals' }
  ],

  /* private dining */
  spaces: [
    { name: 'The cellar', seats: 'Up to 14', text: 'One round table between the bottles. Your own host, your own pace.', img: 'cellar' },
    { name: 'The long room', seats: 'Up to 40', text: 'One table, end to end. Best for people who like each other.', img: 'long-room' },
    { name: 'The whole house', seats: 'Up to 90', text: 'Every room and the fire. We lock the door and turn the music up.', img: 'windows' }
  ],

  faqs: [
    { q: 'Can we sit near the fire?', a: 'Yes. Choose the fire counter when you book. It is warm, so wear something light.' },
    { q: 'Do you cook for vegans and Jains?', a: 'Every section of the menu has vegan dishes. Tell us when you book and we will cook a Jain version of the tasting menu.' },
    { q: 'What about allergies?', a: 'Write them in the booking. We cook with nuts, dairy, fish and shellfish in one kitchen, so we cannot promise zero traces.' },
    { q: 'Are children welcome?', a: 'At lunch, always. At dinner, from ten years old, because of the open fire.' },
    { q: 'Is there parking?', a: 'There is a valet at the door from 18:30, and a car park two minutes away.' },
    { q: 'How long do you hold a table?', a: 'Fifteen minutes. If you are stuck in traffic, call us and we will wait.' }
  ],

  gallery: [
    ['counter', 'The fire counter', 'fire'], ['bites', 'Small plates', 'plate'], ['lamps', 'The lamp room', 'room'], ['sparks', 'Friday, 21:10', 'fire'], ['smoke-cloche', 'Husk Old Fashioned', 'bar'], ['hands', 'The pass', 'fire'],
    ['cellar', 'The cellar', 'room'], ['grill-steak', 'The grill', 'fire'], ['finish', 'Last touch', 'plate'], ['coupe', 'Mango Leaf Sour', 'bar'], ['oven', 'The clay oven', 'fire'], ['long-room', 'The long room', 'room'],
    ['pour', 'Bone gravy', 'plate'], ['rosemary', 'Rosemary, Burnt', 'bar'], ['three-spoons', 'Monday, grinding day', 'plate'], ['street', 'From the street', 'room'], ['baker', 'Bread, 18:00', 'fire'], ['long-table', 'A wedding dinner', 'room'],
    ['chef-flame', 'Saturday at the grill', 'fire'], ['marble', 'Table nine', 'room'], ['pass', 'Rice, 20:45', 'plate'], ['martini', 'Pale Martini', 'bar'], ['sparks-pit', 'First light', 'fire'], ['chef-wok', 'The wok corner', 'fire']
  ]
};
