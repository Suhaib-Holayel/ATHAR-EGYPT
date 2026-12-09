import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LangContext } from './i18n.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Corridor from './components/Corridor.jsx';
import Explorer from './components/Explorer.jsx';
import ThinkTank from './components/ThinkTank.jsx';
import VisionWall from './components/VisionWall.jsx';
import PhotoViewer from './components/PhotoViewer.jsx';
import { ViewerContext } from './viewer.js';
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
  const [photo, setPhoto] = useState(null);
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

  // Each milestone has a shareable address: /#benban opens that plaque directly.
  const openItem = useCallback((item) => {
    setActive(item);
    window.history.replaceState(null, '', `#${item.id}`);
  }, []);
  const closeDrawer = useCallback(() => {
    setActive(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const item = ACHIEVEMENTS.find((a) => a.id === id);
      if (item) setActive(item);
    };
    fromHash();
    // Arriving from another page with /#wall or /#explore: scroll there once the layout has settled.
    const section = window.location.hash.slice(1);
    const jump = ['wall', 'explore', 'gallery', 'thinktank'].includes(section)
      ? setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'instant' }), 400)
      : 0;
    window.addEventListener('hashchange', fromHash);
    return () => {
      clearTimeout(jump);
      window.removeEventListener('hashchange', fromHash);
    };
  }, []);
  const closeAbout = useCallback(() => setAboutOpen(false), []);
  const closePhoto = useCallback(() => setPhoto(null), []);
  // From the photo viewer straight to that milestone's plaque.
  const photoToPlaque = useCallback(
    (item) => {
      setPhoto(null);
      openItem(item);
    },
    [openItem]
  );

  return (
    <LangContext.Provider value={langValue}>
      <ViewerContext.Provider value={setPhoto}>
      <Navbar onPillar={goPillar} onAbout={() => setAboutOpen(true)} />
      <main>
        <Hero onExplore={() => corridor.current?.goToStart()} />
        <Corridor ref={corridor} onOpen={openItem} />
        <Explorer
          pillar={pillar}
          setPillar={setPillar}
          query={query}
          setQuery={setQuery}
          region={region}
          setRegion={setRegion}
          onOpen={openItem}
        />
        <ThinkTank onOpen={openItem} onHall={goPillar} />
        <VisionWall />
      </main>
      <Footer onAbout={() => setAboutOpen(true)} />
      <DetailDrawer item={active} onClose={closeDrawer} />
      <AboutModal open={aboutOpen} onClose={closeAbout} />
      <PhotoViewer item={photo} onClose={closePhoto} onPlaque={active ? null : photoToPlaque} />
      </ViewerContext.Provider>
    </LangContext.Provider>
  );
}
