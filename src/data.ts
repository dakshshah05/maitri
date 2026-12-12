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

export const navigation: readonly { id: string; label: string; href?: string }[] = [
  { id: 'menu', label: 'Menu' },
  { id: 'cake', label: 'Cakes', href: '/cake' },
  { id: 'ready-to-eat', label: 'Ready to eat' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'story', label: 'Our story' },
  { id: 'contact', label: 'Contact' },
]

export const messages = {
  general: 'Hi Neetu, I’d like to order from Maitri. Could you help me with availability?',
  item: (name: string) => `Hi Neetu, I’d like to order ${name}. Is it available?`,
}
export const whatsappUrl = (message: string = messages.general) => `${business.whatsapp}?text=${encodeURIComponent(message)}`

export const imageSet = (name: string) => ({
  src: `/images/${name}-800.webp`,
  srcSet: `/images/${name}-480.webp 480w, /images/${name}-800.webp 800w, /images/${name}-1280.webp 1280w`,
})

export interface GuideStep {
  title: string
  text: string
  /** Shows a "Start timer" button on this step. */
  timerSeconds?: number
}
/** Instructions printed on a ready-to-eat pack, opened from its QR sticker. */
export interface Guide {
  /** One line under the title. */
  summary: string
  /** Total time from opening the pack to eating. */
  totalTime: string
  /** Water to add for ONE pack, in millilitres. Drives the pack calculator. */
  waterPerPackMl: number
  /** How the water should be: "boiling", "hot", etc. */
  waterKind: string
  /** Minutes to keep it covered after adding water. */
  restMinutes: number
  /** Servings in one pack. */
  servesPerPack: number
  youNeed: string[]
  steps: GuideStep[]
  tips: string[]
  /** Shelf life and storage. */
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
  /** Photo name in public/images. Leave out to show the illustrated pack. */
  image?: string
  alt: string
  kind: 'everyday' | 'ready' | 'weekend'
  /** Orderable options; ids match cart-model.ts. */
  cartIds: string[]
  /** Products priced by a designer page instead of fixed options (custom cakes). */
  designer?: string
  /** Only ready-to-eat products have a guide (and a QR sticker). */
  guide?: Guide
}

export const products: Product[] = [
  {
    slug: 'theple', name: 'Theple', note: 'our everyday favourite',
    description: 'Soft Gujarati flatbread with methi and gentle spices. Good for breakfast, tiffin and train journeys.',
    priceLabel: '₹10 a piece, ₹25 a vacuum pack', image: 'theple', alt: 'Golden Gujarati theple stacked on a plate', kind: 'everyday', cartIds: ['theple-piece', 'theple-pack'],
  },
  {
    slug: 'paratha', name: 'Plain Paratha', note: 'flaky, layered, ready for your tawa',
    description: 'Layered plain parathas that crisp up beautifully on the tawa. Pair them with any sabzi, curd or pickle.',
    priceLabel: '₹20 a piece', image: 'paratha', alt: 'Golden plain parathas with flaky layers', kind: 'everyday', cartIds: ['paratha'],
  },
  {
    slug: 'sev-khamni', name: 'Sev Khamni', note: 'tangy, sweet, a little spicy',
    description: 'Crumbled steamed dhokla tempered with mustard seeds and green chilli, topped with fine sev.',
    priceLabel: '₹100 for a 250 g box', image: 'khamni', alt: 'Yellow sev khamni topped with fine sev', kind: 'everyday', cartIds: ['khamni'],
  },
  {
    slug: 'mathri', name: 'Mathri', note: 'for the snack jar',
    description: 'Crisp, flaky mathri with ajwain and black pepper. Made for chai time and long afternoons.',
    priceLabel: '₹450 a kg', image: 'mathri', alt: 'Golden crisp mathri in a ceramic bowl', kind: 'everyday', cartIds: ['mathri'],
  },
  {
    slug: 'cake', name: 'Custom Cake', note: 'designed by you, baked by Neetu',
    description: 'Pick the size, flavour, design and extras. You see an estimated price straight away, and Neetu confirms the final price on WhatsApp.',
    priceLabel: 'Estimated from ₹300', image: 'cake', alt: 'Chocolate cake with a glossy chocolate finish', kind: 'everyday', cartIds: [], designer: '/cake',
  },
  {
    slug: 'poha', name: 'Ready-to-eat Poha', note: 'just add hot water',
    description: 'Neetu’s homestyle kanda poha, dried and packed so you can make it anywhere. Hostel, office or travel: hot water and five minutes.',
    priceLabel: 'Price on WhatsApp', alt: 'A pack of Maitri ready-to-eat poha', kind: 'ready', cartIds: ['poha'],
    // TODO(Neetu): confirm water, resting time and shelf life for the actual pack size.
    guide: {
      summary: 'Hot water, a lid and five minutes. That’s all your poha needs.',
      totalTime: '6 min', waterPerPackMl: 150, waterKind: 'boiling', restMinutes: 5, servesPerPack: 1,
      youNeed: ['A bowl or mug with a lid (or a plate to cover it)', 'Boiling water', 'A spoon'],
      steps: [
        { title: 'Boil the water', text: 'Bring water to a rolling boil in a kettle or pan. Measure it using the calculator above for the number of packs you’re making.' },
        { title: 'Empty the pack', text: 'Tear the pack open and tip the poha, along with the masala sachet if there is one, into the bowl.' },
        { title: 'Add the water and stir', text: 'Pour the boiling water over the poha and stir well so every flake is wet.' },
        { title: 'Cover and wait', text: 'Cover the bowl and leave it alone. The poha soaks up the water and softens.', timerSeconds: 5 * 60 },
        { title: 'Fluff and serve', text: 'Uncover, fluff it with a fork and add a squeeze of lemon. Eat it hot.' },
      ],
      tips: [
        'Too dry after resting? Sprinkle one or two spoons of hot water, cover for another minute.',
        'Too soft? Use a little less water next time.',
        'Top with sev, chopped onion or coriander if you have them.',
      ],
      storage: [
        'Keep the sealed pack in a cool, dry place away from sunlight.',
        'Once water is added, eat it within an hour.',
        'Best before the date on your sticker.',
      ],
    },
  },
  {
    slug: 'brownie-tub', name: 'Brownie Tub', note: 'this weekend only',
    description: 'A tub of fudgy chocolate brownie pieces. A little chocolate, a lot to look forward to.',
    priceLabel: '₹550 a tub this weekend', regularPrice: '₹600', image: 'brownie', alt: 'A tub of chocolate brownie pieces', kind: 'weekend', cartIds: ['brownie-single', 'brownie-double'],
  },
  {
    slug: 'aloo-pyaaz-sabzi', name: 'Aloo Pyaaz Sabzi', note: 'comfort in a bowl',
    description: 'Potatoes and onions cooked in a comforting, homestyle gravy. Ask Neetu for portion size and price.',
    priceLabel: 'Price on WhatsApp', image: 'sabzi', alt: 'Potato chunks and onion in a rich gravy', kind: 'weekend', cartIds: ['sabzi'],
  },
]

/** Name without the "Ready-to-eat" prefix, for stickers and short labels. */
export const shortName = (product: Product) => product.name.replace(/^Ready-to-eat\s*/i, '')

/** Products that come with a QR sticker and guide. */
export const readyToEat = products.filter(product => product.guide)
export const productBySlug = (slug: string) => products.find(product => product.slug === slug)

export const assets = {
  hero: 'hero',
  logo: { src: '/images/logo-320.webp', srcSet: '/images/logo-160.webp 160w, /images/logo-320.webp 320w, /images/logo-640.webp 640w' },
  owner: { src: '/images/neetu-800.webp', srcSet: '/images/neetu-400.webp 400w, /images/neetu-800.webp 800w', width: 1165, height: 1350 },
} as const
