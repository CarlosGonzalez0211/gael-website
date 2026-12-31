import { LanguageProvider } from './i18n/LanguageContext'
import { About } from './sections/About/About'
import { Contact } from './sections/Contact/Contact'
import { Credentials } from './sections/Credentials/Credentials'
import { Faq } from './sections/Faq/Faq'
import { Footer } from './sections/Footer/Footer'
import { Hero } from './sections/Hero/Hero'
import { Knowledge } from './sections/Knowledge/Knowledge'
import { Method } from './sections/Method/Method'
import { MobileCta } from './sections/Nav/MobileCta'
import { Nav } from './sections/Nav/Nav'
import { Pillars } from './sections/Pillars/Pillars'
import { Plans } from './sections/Plans/Plans'

export default function App() {
  return (
    <LanguageProvider>
      <Nav />
      <main>
        <Hero />
        <Credentials />
        <About />
        <Pillars />
        <Method />
        <Knowledge />
        <Plans />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <MobileCta />
    </LanguageProvider>
  )
}
