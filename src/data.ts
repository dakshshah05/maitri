export const business = { name: 'Maitri', owner: 'Neetu Shah', phone: '+91 93524 24588', telephone: 'tel:+919352424588', whatsapp: 'https://wa.me/919352424588' } as const
export const navigation = [{ id: 'home', label: 'Home' }, { id: 'menu', label: 'Menu' }, { id: 'weekend-specials', label: 'Weekend Specials' }, { id: 'about', label: 'About' }, { id: 'contact', label: 'Contact' }] as const
export const messages = {
  general: 'Hi Neetu, I’d like to order from Maitri. Could you help me with availability?',
  item: (name: string) => `Hi Neetu, I’d like to order ${name}. Is it available?`,
  single: 'Hi Neetu, is the weekend single Brownie Tub offer at ₹550 available?',
  double: 'Hi Neetu, is the weekend double Brownie Tub offer at ₹1,000 available?',
  sabzi: 'Hi Neetu, is the Aloo Pyaaz Sabzi available this weekend? Could you share the price?',
}
export const whatsappUrl = (message: string = messages.general) => `${business.whatsapp}?text=${encodeURIComponent(message)}`
export interface MenuItem { name: string; price: string; category: string; image?: string; imageAlt?: string; className?: string }
export const menuItems: MenuItem[] = [
  { name: 'Theple', price: '₹10 per piece · ₹25 per vacuum pack', category: 'A little everyday comfort', image: 'theple', imageAlt: 'Golden Gujarati Theple stacked on a ceramic plate', className: 'menu-lead' },
  { name: 'Cake', price: 'From ₹300', category: 'Something sweet', image: 'cake', imageAlt: 'Chocolate cake with a simple chocolate finish' },
  { name: 'Sev Khamni', price: '₹100 per 250 g box', category: 'The savoury edit', image: 'khamni', imageAlt: 'Crumbled yellow sev khamni topped with fine sev' },
  { name: 'Plain Paratha', price: '₹20 per piece', category: 'From the kitchen', image: 'paratha', imageAlt: 'Golden plain parathas with toasted flaky layers', className: 'menu-paper' },
  { name: 'Mathri', price: '₹450 per kg', category: 'For your snack cupboard', image: 'mathri', imageAlt: 'Golden crisp mathri crackers in a ceramic bowl', className: 'menu-green' },
]
export interface Special { id: string; name: string; eyebrow: string; description: string; image: string; alt: string; options: { cartId: string; label: string; price: string; regular?: string; message: string; action: string }[] }
export const specials: Special[] = [
  { id: 'brownie', name: 'Brownie Tub', eyebrow: 'A sweet weekend', description: 'A little chocolate. A lot to look forward to.', image: 'brownie', alt: 'A tub of rich chocolate brownie pieces', options: [ { cartId: 'brownie-single', label: 'Single tub', price: '₹550', regular: '₹600', message: messages.single, action: 'Enquire for single tub' }, { cartId: 'brownie-double', label: 'Double tub', price: '₹1,000', message: messages.double, action: 'Enquire for double tub' } ] },
  { id: 'sabzi', name: 'Aloo Pyaaz Sabzi', eyebrow: 'The savoury special', description: 'Potatoes and onions, nestled in a comforting gravy.', image: 'sabzi', alt: 'Potato chunks and onion petals in a rich gravy', options: [ { cartId: 'sabzi', label: 'Pricing & availability', price: 'Ask on WhatsApp', message: messages.sabzi, action: 'Ask on WhatsApp' } ] },
]
export const assets = { hero: 'hero', brand: '/images/brand.webp', owner: { src: '/images/neetu-800.webp', srcSet: '/images/neetu-400.webp 400w, /images/neetu-800.webp 800w', width: 1165, height: 1350 } } as const
