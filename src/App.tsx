import { MotionConfig } from 'motion/react'
import { CartProvider } from './cart'
import { usePath, useDocumentTitle, useScrollOnRoute } from './router'
import { Footer, Header } from './components/layout'
import { Cursor, Loader, useSmoothScroll } from './components/effects'
import { MenuSection } from './components/MenuBook'
import { Contact, DishMarquee, DomeGallery, Hero, ReadyToEat, Story, WeekendStack, ZoomStory } from './components/home'
import { GuidePage, GuidesIndex, NotFound } from './components/guides'
import { StickersPage } from './components/stickers'
import { CakeDesigner } from './components/CakeDesigner'

function Home() {
  useDocumentTitle('Maitri | Homemade with love by Neetu Shah', 'Homemade vegetarian food by Neetu Shah. Theple, sev khamni, mathri, cakes, ready-to-eat poha and weekend specials. Order on WhatsApp.')
  return <main id="main">
    <Hero />
    <DishMarquee />
    <MenuSection />
    <ReadyToEat />
    <ZoomStory />
    <WeekendStack />
    <Story />
    <DomeGallery />
    <Contact />
  </main>
}

function Route({ path }: { path: string }) {
  if (path === '/') return <Home />
  if (path === '/guide' || path === '/how-to-make') return <GuidesIndex />
  const guide = path.match(/^\/(?:guide|how-to-make)\/([a-z0-9-]+)$/)
  if (guide) return <GuidePage slug={guide[1]} />
  if (path === '/qr-stickers') return <StickersPage />
  if (path === '/cake') return <CakeDesigner />
  return <NotFound />
}

export default function App() {
  const path = usePath()
  useSmoothScroll()
  useScrollOnRoute(path)
  return <CartProvider>
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">Skip to content</a>
      <Loader quick={path !== '/'} />
      <Cursor />
      <Header />
      <Route key={path} path={path} />
      <Footer />
    </MotionConfig>
  </CartProvider>
}
