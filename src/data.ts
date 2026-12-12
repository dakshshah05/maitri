export const business = {
  name: 'Maitri',
  tagline: 'Homemade with love',
  owner: 'Neetu Shah',
  phone: '+91 93524 24588',
  telephone: 'tel:+919352424588',
  whatsapp: 'https://wa.me/919352424588',
  instagram: 'https://www.instagram.com/tasteofmaitri/',
  instagramHandle: '@tasteofmaitri',
} as const

export const navigation = [
  { id: 'menu', label: 'Menu' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'guides', label: 'How to make' },
  { id: 'story', label: 'Our story' },
  { id: 'contact', label: 'Contact' },
] as const

export const messages = {
  general: 'Hi Neetu, I’d like to order from Maitri. Could you help me with availability?',
  item: (name: string) => `Hi Neetu, I’d like to order ${name}. Is it available?`,
}
export const whatsappUrl = (message: string = messages.general) => `${business.whatsapp}?text=${encodeURIComponent(message)}`

export const imageSet = (name: string) => ({
  src: `/images/${name}-800.webp`,
  srcSet: `/images/${name}-480.webp 480w, /images/${name}-800.webp 800w, /images/${name}-1280.webp 1280w`,
})

export interface GuideStep { title: string; text: string; time?: string }
export interface Guide {
  /** One line shown under the guide title. */
  summary: string
  /** Total hands-on time, shown as a badge. */
  time: string
  /** What the customer needs at home. */
  youNeed: string[]
  steps: GuideStep[]
  tips: string[]
  storage: string[]
}

export interface Product {
  slug: string
  name: string
  /** Neetu's handwritten note on the menu page. */
  note: string
  description: string
  priceLabel: string
  regularPrice?: string
  image: string
  alt: string
  kind: 'everyday' | 'weekend'
  /** Orderable options; ids match cart-model.ts. */
  cartIds: string[]
  guide: Guide
}

export const products: Product[] = [
  {
    slug: 'theple', name: 'Theple', note: 'our everyday favourite',
    description: 'Soft Gujarati flatbread with methi and gentle spices. Good for breakfast, tiffin and train journeys.',
    priceLabel: '₹10 a piece, ₹25 a vacuum pack', image: 'theple', alt: 'Golden Gujarati theple stacked on a plate', kind: 'everyday', cartIds: ['theple-piece', 'theple-pack'],
    guide: {
      summary: 'Theple are ready to eat. A minute on a hot tawa brings back that just-made softness.',
      time: '2 min', youNeed: ['A tawa or flat pan', 'A little ghee or oil (optional)'],
      steps: [
        { title: 'Open the pack', text: 'Cut along the top of the vacuum pack and take out as many theple as you need. Keep the rest sealed.' },
        { title: 'Heat the tawa', text: 'Warm a tawa or flat pan on a low to medium flame.', time: '30 sec' },
        { title: 'Warm each side', text: 'Place a thepla on the tawa for 20 to 30 seconds a side, until it softens and gets light golden spots. Brush with a few drops of ghee if you like.', time: '1 min' },
        { title: 'Serve', text: 'Enjoy with curd, chhundo, pickle or a cup of masala chai.' },
      ],
      tips: ['Eating them on the go? They taste good at room temperature too.', 'Wrap warm theple in a cloth so they stay soft until you sit down to eat.'],
      storage: ['Keep unopened packs in a cool, dry place, away from sunlight.', 'After opening, store the rest in an airtight box.', 'Use by the date written on your sticker.'],
    },
  },
  {
    slug: 'paratha', name: 'Plain Paratha', note: 'flaky, layered, ready for your tawa',
    description: 'Layered plain parathas that crisp up beautifully on the tawa. Pair them with any sabzi, curd or pickle.',
    priceLabel: '₹20 a piece', image: 'paratha', alt: 'Golden plain parathas with flaky layers', kind: 'everyday', cartIds: ['paratha'],
    guide: {
      summary: 'A hot tawa and a little ghee are all you need for golden, flaky parathas.',
      time: '3 min', youNeed: ['A tawa or flat pan', 'Ghee, butter or oil', 'A flat spatula'],
      steps: [
        { title: 'Heat the tawa', text: 'Put a tawa on a medium flame and let it get properly hot.', time: '1 min' },
        { title: 'Cook the first side', text: 'Place the paratha on the tawa. When small bubbles appear, flip it over.', time: '30–40 sec' },
        { title: 'Add ghee and press', text: 'Spread half a teaspoon of ghee or oil on top, flip again and press gently with the spatula so the layers puff and crisp.', time: '1 min' },
        { title: 'Finish and serve', text: 'Cook until both sides have golden-brown spots. Serve hot with sabzi, curd or pickle.' },
      ],
      tips: ['Crush the paratha gently between your palms straight off the tawa to open up the layers.', 'Keep the flame at medium. Too high and the outside browns before the inside is hot.'],
      storage: ['Refrigerate parathas you are not cooking the same day.', 'Bring them to room temperature for a few minutes before cooking.', 'Use by the date written on your sticker.'],
    },
  },
  {
    slug: 'sev-khamni', name: 'Sev Khamni', note: 'tangy, sweet, a little spicy',
    description: 'Crumbled steamed dhokla tempered with mustard seeds and green chilli, topped with fine sev.',
    priceLabel: '₹100 for a 250 g box', image: 'khamni', alt: 'Yellow sev khamni topped with fine sev', kind: 'everyday', cartIds: ['khamni'],
    guide: {
      summary: 'Sev khamni is ready to eat. Add the finishing touches just before serving so the sev stays crisp.',
      time: '2 min', youNeed: ['A serving bowl', 'Fresh coriander, lemon or pomegranate (optional)'],
      steps: [
        { title: 'Plate it', text: 'Tip the khamni into a bowl and loosen it gently with a spoon.' },
        { title: 'Top with sev', text: 'Sprinkle the sev on top right before serving so it stays crunchy.' },
        { title: 'Add a fresh finish', text: 'Squeeze a little lemon and scatter chopped coriander or pomegranate seeds, if you have them.' },
        { title: 'Serve', text: 'Enjoy as it is, or with green chutney and a cup of tea.' },
      ],
      tips: ['Prefer it warm? Microwave the khamni (without sev) for 20 to 30 seconds, then add the sev.'],
      storage: ['Best enjoyed the day you receive it.', 'Refrigerate leftovers in a closed box and keep the sev separate.', 'Use by the date written on your sticker.'],
    },
  },
  {
    slug: 'mathri', name: 'Mathri', note: 'for the snack jar',
    description: 'Crisp, flaky mathri with ajwain and black pepper. Made for chai time and long afternoons.',
    priceLabel: '₹450 a kg', image: 'mathri', alt: 'Golden crisp mathri in a ceramic bowl', kind: 'everyday', cartIds: ['mathri'],
    guide: {
      summary: 'Mathri are ready to eat. The only job is keeping them crisp.',
      time: '1 min', youNeed: ['An airtight jar'],
      steps: [
        { title: 'Move them to a jar', text: 'Once opened, move the mathri into a clean, dry, airtight jar.' },
        { title: 'Serve', text: 'Enjoy with masala chai, mango pickle or a little chhundo.' },
        { title: 'Re-crisp if needed', text: 'If they soften in humid weather, warm them in an oven or air fryer at about 160°C for 3 to 4 minutes, then let them cool.', time: '4 min' },
      ],
      tips: ['Always use a dry spoon or dry hands to take them out of the jar.'],
      storage: ['Keep the jar closed, in a cool, dry place.', 'Do not refrigerate. Moisture makes them soft.', 'Use by the date written on your sticker.'],
    },
  },
  {
    slug: 'cake', name: 'Cake', note: 'made to order, just ask',
    description: 'Soft homemade cakes for birthdays, celebrations or no reason at all. Tell Neetu the flavour and size you want.',
    priceLabel: 'From ₹300', image: 'cake', alt: 'Chocolate cake with a glossy chocolate finish', kind: 'everyday', cartIds: ['cake'],
    guide: {
      summary: 'A few small steps keep your cake looking and tasting the way it left Neetu’s kitchen.',
      time: '20 min', youNeed: ['A long sharp knife', 'A glass of hot water', 'A clean cloth'],
      steps: [
        { title: 'Refrigerate on arrival', text: 'Keep the cake in its box, on a flat shelf in the fridge, until about 20 minutes before serving.' },
        { title: 'Rest before serving', text: 'Take it out and let it sit so the sponge softens and the flavours open up.', time: '15–20 min' },
        { title: 'Cut clean slices', text: 'Dip the knife in hot water, wipe it dry and cut. Repeat for every slice.' },
        { title: 'Serve', text: 'Enjoy the cake on the day, with family and friends.' },
      ],
      tips: ['Carry the box flat from the base, never by the sides.', 'Keep it away from direct sunlight and warm car dashboards.'],
      storage: ['Cover leftover cake and keep it in the fridge.', 'Use by the date written on your sticker.'],
    },
  },
  {
    slug: 'brownie-tub', name: 'Brownie Tub', note: 'this weekend only',
    description: 'A tub of fudgy chocolate brownie pieces. A little chocolate, a lot to look forward to.',
    priceLabel: '₹550 a tub this weekend', regularPrice: '₹600', image: 'brownie', alt: 'A tub of chocolate brownie pieces', kind: 'weekend', cartIds: ['brownie-single', 'brownie-double'],
    guide: {
      summary: 'Brownies are ready to eat. A few seconds of warmth makes them gooey again.',
      time: '1 min', youNeed: ['A microwave (optional)', 'Ice cream (strongly recommended)'],
      steps: [
        { title: 'Scoop', text: 'Spoon a few pieces into a microwave-safe bowl.' },
        { title: 'Warm', text: 'Microwave for 10 to 15 seconds until just warm and fudgy.', time: '15 sec' },
        { title: 'Top it', text: 'Add a scoop of vanilla ice cream or a drizzle of chocolate sauce.' },
        { title: 'Enjoy', text: 'Eat straight away while it is warm.' },
      ],
      tips: ['No microwave? Brownies are just as good at room temperature with cold milk.'],
      storage: ['Keep the tub closed in a cool place. Refrigerate in hot weather.', 'Use by the date written on your sticker.'],
    },
  },
  {
    slug: 'aloo-pyaaz-sabzi', name: 'Aloo Pyaaz Sabzi', note: 'comfort in a bowl',
    description: 'Potatoes and onions cooked in a comforting, homestyle gravy. Ask Neetu for portion size and price.',
    priceLabel: 'Price on WhatsApp', image: 'sabzi', alt: 'Potato chunks and onion in a rich gravy', kind: 'weekend', cartIds: ['sabzi'],
    guide: {
      summary: 'The sabzi is fully cooked. Heat it through and it’s ready for the table.',
      time: '5 min', youNeed: ['A kadai or pan, or a microwave-safe bowl', 'A splash of water'],
      steps: [
        { title: 'Empty into a pan', text: 'Tip the sabzi into a kadai or pan. Add 2 to 3 tablespoons of water if the gravy has thickened.' },
        { title: 'Heat gently', text: 'Warm on a low to medium flame, stirring now and then, until it is hot all the way through.', time: '3–5 min' },
        { title: 'Or use a microwave', text: 'Cover the bowl and heat for 2 minutes, stirring halfway.', time: '2 min' },
        { title: 'Serve', text: 'Serve hot with parathas, theple, puri or rice.' },
      ],
      tips: ['Finish with chopped coriander and a squeeze of lemon.', 'Pairs perfectly with Maitri plain parathas.'],
      storage: ['Refrigerate as soon as you receive it.', 'Reheat only the portion you will eat.', 'Use by the date written on your sticker.'],
    },
  },
]

export const productBySlug = (slug: string) => products.find(product => product.slug === slug)

export const assets = {
  hero: 'hero',
  logo: { src: '/images/logo-320.webp', srcSet: '/images/logo-160.webp 160w, /images/logo-320.webp 320w, /images/logo-640.webp 640w' },
  owner: { src: '/images/neetu-800.webp', srcSet: '/images/neetu-400.webp 400w, /images/neetu-800.webp 800w', width: 1165, height: 1350 },
} as const
