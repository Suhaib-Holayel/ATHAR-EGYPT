import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LangContext } from './i18n.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Corridor from './components/Corridor.jsx';
import Explorer from './components/Explorer.jsx';
import VisionWall from './components/VisionWall.jsx';
import DetailDrawer from './components/DetailDrawer.jsx';
import AboutModal from './components/AboutModal.jsx';
import Footer from './components/Footer.jsx';

const TITLES = {
  ar: 'أَثَر | ATHAR | أثر مصر: سجل الإنجاز الموثق',
  en: "ATHAR | أَثَر | Egypt's Impact Chronicle",
};

function initialLang() {
  try {
    const saved = localStorage.getItem('athar-lang');
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
  } catch {
    return 'ar';
  }
}

export default function App() {
  const [lang, setLang] = useState(initialLang);
  const [pillar, setPillar] = useState('all');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState(null);
  const [active, setActive] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const corridor = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = TITLES[lang];
    try {
      localStorage.setItem('athar-lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const langValue = useMemo(() => ({ lang, setLang }), [lang]);

  // Navbar pillars walk to that hall of the gallery; the index below keeps its own filters.
  const goPillar = (p) => corridor.current?.goToHall(p);

  const closeDrawer = useCallback(() => setActive(null), []);
  const closeAbout = useCallback(() => setAboutOpen(false), []);

  return (
    <LangContext.Provider value={langValue}>
      <Navbar onPillar={goPillar} onAbout={() => setAboutOpen(true)} />
      <main>
        <Hero onExplore={() => corridor.current?.goToStart()} />
        <Corridor ref={corridor} onOpen={setActive} />
        <Explorer
          pillar={pillar}
          setPillar={setPillar}
          query={query}
          setQuery={setQuery}
          region={region}
          setRegion={setRegion}
          onOpen={setActive}
        />
        <VisionWall />
      </main>
      <Footer onAbout={() => setAboutOpen(true)} />
      <DetailDrawer item={active} onClose={closeDrawer} />
      <AboutModal open={aboutOpen} onClose={closeAbout} />
    </LangContext.Provider>
  );
}
