import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LangContext } from './i18n.js';
import { AppContext } from './app.js';
import { ViewerContext } from './viewer.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { K, NONE, getStored, setStored, useStored } from './store.js';
import { layersOpen } from './hooks.js';
import { useMarks } from './db.jsx';
import Navbar from './components/Navbar.jsx';
import TwoShores from './components/TwoShores.jsx';
import Corridor from './components/Corridor.jsx';
import Explorer from './components/Explorer.jsx';
import ToolsSection from './components/ToolsSection.jsx';
import ThinkTank from './components/ThinkTank.jsx';
import Pulse from './components/Pulse.jsx';
import VisionWall from './components/VisionWall.jsx';
import PhotoViewer from './components/PhotoViewer.jsx';
import DetailDrawer from './components/DetailDrawer.jsx';
import AboutModal from './components/AboutModal.jsx';
import FeedbackModal from './components/FeedbackModal.jsx';
import Palette from './components/Palette.jsx';
import Shortcuts from './components/Shortcuts.jsx';
import Toasts from './components/Toasts.jsx';
import { BackToTop, OfflineBar } from './components/Chrome.jsx';
import { PageLoading } from './components/Page.jsx';
import Footer from './components/Footer.jsx';

const PAGES = {
  quiz: lazy(() => import('./pages/Quiz.jsx')),
  compare: lazy(() => import('./pages/Compare.jsx')),
  numbers: lazy(() => import('./pages/Numbers.jsx')),
  passport: lazy(() => import('./pages/Passport.jsx')),
  photos: lazy(() => import('./pages/Photos.jsx')),
  sources: lazy(() => import('./pages/Sources.jsx')),
  facts: lazy(() => import('./pages/FactDesk.jsx')),
  day: lazy(() => import('./pages/OneDay.jsx')),
  drop: lazy(() => import('./pages/OneDrop.jsx')),
  admin: lazy(() => import('./pages/Admin.jsx')),
  letters: lazy(() => import('./pages/Letters.jsx')),
  obelisk: lazy(() => import('./pages/LastRegister.jsx')),
  grid: lazy(() => import('./pages/PeakHour.jsx')),
  train: lazy(() => import('./pages/WindowSeat.jsx')),
};
const SECTIONS = ['wall', 'explore', 'gallery', 'thinktank', 'tools', 'pulse', 'top'];
const BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
const FEATURED = ACHIEVEMENTS.filter((a) => a.featured);
const PHOTOS = ACHIEVEMENTS.filter((a) => a.image);
const TOUR_MS = 12000;
const SETTINGS = { size: 0, calm: false };
const SIZES = ['100%', '109%', '118%'];
// Passport milestones worth a word of encouragement.
const STAMP_MARKS = [1, 5, 15, 30, ACHIEVEMENTS.length];

const TITLES = {
  ar: 'أَثَر | ATHAR | أثر مصر: سجل الإنجاز الموثق',
  en: "ATHAR | أَثَر | Egypt's Impact Chronicle",
};

function initialLang() {
  try {
    // A shared link can pin the language: ?lang=en
    const asked = new URLSearchParams(window.location.search).get('lang');
    if (asked === 'en' || asked === 'ar') return asked;
    const saved = localStorage.getItem('athar-lang');
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
  } catch {
    return 'ar';
  }
}

// "#/quiz" or "#/compare/benban/dabaa" is a tool page; "#benban" is a plaque; "#wall" is a section.
function readHash() {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (!hash.startsWith('/')) return { id: hash };
  const [page, ...args] = hash.slice(1).split('/');
  return PAGES[page] ? { page, args } : {};
}
const homeUrl = () => window.location.pathname + window.location.search;

export default function App() {
  const [lang, setLang] = useState(initialLang);
  const [pillar, setPillar] = useState('all');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState(null);
  const [route, setRoute] = useState(() => {
    const r = readHash();
    return r.page ? r : null;
  });
  const [active, setActive] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [tour, setTour] = useState(null); // { index, paused }
  const [hall, setHall] = useState(null);
  const [settings] = useStored(K.settings, SETTINGS);
  const corridor = useRef(null);
  const routeRef = useRef(route);
  routeRef.current = route;
  const activeRef = useRef(active);
  activeRef.current = active;
  const marks = useMarks();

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

  // Reading settings: larger text scales the whole layout; calm mode stops decorative motion.
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = SIZES[settings.size] || SIZES[0];
    if (settings.calm) root.dataset.calm = '1';
    else delete root.dataset.calm;
  }, [settings]);

  const langValue = useMemo(() => ({ lang, setLang }), [lang]);

  const toast = useCallback((text) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list.slice(-2), { id, text }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 5000);
  }, []);

  // Each plaque has a shareable address: /#benban opens it directly. Opening one stamps the passport.
  const openItem = useCallback(
    (item) => {
      setActive(item);
      window.history.replaceState(null, '', `#${item.id}`);
      const seen = getStored(K.seen, NONE);
      if (!seen.includes(item.id)) {
        setStored(K.seen, [...seen, item.id], NONE);
        marks.touch('view', item.id);
        const n = seen.length + 1;
        if (STAMP_MARKS.includes(n))
          toast({
            ar: n === ACHIEVEMENTS.length ? 'اكتمل جوازك: قرأت كل لوحات المعرض.' : `ختم جديد في جوازك: ${n} من ${ACHIEVEMENTS.length} لوحة.`,
            en: n === ACHIEVEMENTS.length ? 'Passport complete: you have read every plaque.' : `New passport stamp: ${n} of ${ACHIEVEMENTS.length} plaques.`,
          });
      }
      setStored(K.recent, (list) => [item.id, ...list.filter((x) => x !== item.id)].slice(0, 8), NONE);
    },
    [marks, toast]
  );

  const closeDrawer = useCallback(() => {
    setActive(null);
    setTour(null);
    const r = routeRef.current;
    window.history.replaceState(null, '', r ? `#/${[r.page, ...r.args].join('/')}` : homeUrl());
  }, []);

  const openPage = useCallback((page, ...args) => {
    setActive(null);
    setTour(null);
    window.location.hash = `/${[page, ...args].join('/')}`;
  }, []);
  const closePage = useCallback(() => {
    window.history.pushState(null, '', homeUrl());
    setRoute(null);
  }, []);

  // Scroll the home page to a section, leaving any tool page first.
  const goSection = useCallback((id) => {
    const wasPage = Boolean(routeRef.current);
    if (wasPage) {
      window.history.pushState(null, '', homeUrl());
      setRoute(null);
    }
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), wasPage ? 120 : 0);
  }, []);
  // Navbar pillars walk to that hall of the gallery; the index below keeps its own filters.
  const goPillar = useCallback((p) => {
    const wasPage = Boolean(routeRef.current);
    if (wasPage) {
      window.history.pushState(null, '', homeUrl());
      setRoute(null);
    }
    setTimeout(() => corridor.current?.goToHall(p), wasPage ? 120 : 0);
  }, []);

  useEffect(() => {
    const first = readHash();
    if (BY_ID[first.id]) openItem(BY_ID[first.id]);
    // Arriving with /#wall or /#explore: scroll there once the layout has settled.
    const jump = SECTIONS.includes(first.id)
      ? setTimeout(() => document.getElementById(first.id)?.scrollIntoView({ behavior: 'instant' }), 400)
      : 0;
    const onHash = () => {
      const r = readHash();
      if (r.page) {
        setRoute(r);
        setActive(null);
        return;
      }
      setRoute(null);
      if (BY_ID[r.id]) openItem(BY_ID[r.id]);
    };
    window.addEventListener('hashchange', onHash);
    return () => {
      clearTimeout(jump);
      window.removeEventListener('hashchange', onHash);
    };
  }, [openItem]);

  // Count one visit per browser.
  useEffect(() => {
    marks.touch('visit', 'site');
  }, [marks]);

  const stepItem = useCallback(
    (dir) => {
      const current = activeRef.current;
      if (!current) return;
      setTour(null);
      const i = ACHIEVEMENTS.indexOf(current);
      openItem(ACHIEVEMENTS[(i + dir + ACHIEVEMENTS.length) % ACHIEVEMENTS.length]);
    },
    [openItem]
  );

  const surprise = useCallback(() => {
    const seen = getStored(K.seen, NONE);
    const fresh = ACHIEVEMENTS.filter((a) => !seen.includes(a.id));
    const pool = fresh.length ? fresh : ACHIEVEMENTS;
    openItem(pool[Math.floor(Math.random() * pool.length)]);
  }, [openItem]);

  // Guided tour: the featured exhibits open one after another.
  const startTour = useCallback(() => {
    if (routeRef.current) {
      window.history.pushState(null, '', homeUrl());
      setRoute(null);
    }
    setTour({ index: 0, paused: false });
    openItem(FEATURED[0]);
  }, [openItem]);
  useEffect(() => {
    if (!tour || tour.paused) return undefined;
    const id = setTimeout(() => {
      if (tour.index + 1 >= FEATURED.length) {
        setTour(null);
        toast({ ar: 'انتهت الجولة. أكمل الاستكشاف من الفهرس.', en: 'The tour is over. Keep exploring from the index.' });
        return;
      }
      setTour({ index: tour.index + 1, paused: false });
      openItem(FEATURED[tour.index + 1]);
    }, TOUR_MS);
    return () => clearTimeout(id);
  }, [tour, openItem, toast]);
  const tourView = useMemo(
    () =>
      tour && {
        index: tour.index,
        total: FEATURED.length,
        paused: tour.paused,
        ms: TOUR_MS,
        toggle: () => setTour((s) => s && { ...s, paused: !s.paused }),
        stop: () => setTour(null),
      },
    [tour]
  );

  const focusSearch = useCallback(() => {
    goSection('explore');
    setTimeout(() => document.getElementById('index-search')?.focus({ preventScroll: true }), 500);
  }, [goSection]);

  // Keyboard shortcuts. Single letters only act when nothing is open and nobody is typing.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (layersOpen()) return;
      const key = e.key.toLowerCase();
      if (e.key === '/') {
        e.preventDefault();
        focusSearch();
      } else if (e.key === '?') setHelpOpen(true);
      else if (key === 'l') setLang((l) => (l === 'ar' ? 'en' : 'ar'));
      else if (key === 'r') surprise();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusSearch, surprise]);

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
  const stepPhoto = useCallback((dir) => {
    setPhoto((current) => {
      const i = PHOTOS.indexOf(current);
      return i < 0 ? current : PHOTOS[(i + dir + PHOTOS.length) % PHOTOS.length];
    });
  }, []);

  const app = useMemo(
    () => ({
      openItem,
      openPage,
      closePage,
      goSection,
      goPillar,
      toast,
      surprise,
      startTour,
      focusSearch,
      openPhoto: setPhoto,
      openAbout: () => setAboutOpen(true),
      openPalette: () => setPaletteOpen(true),
      openHelp: () => setHelpOpen(true),
      openFeedback: (item = null) => setFeedback({ item }),
    }),
    [openItem, openPage, closePage, goSection, goPillar, toast, surprise, startTour, focusSearch]
  );

  const PageView = route ? PAGES[route.page] : null;

  return (
    <LangContext.Provider value={langValue}>
      <AppContext.Provider value={app}>
        <ViewerContext.Provider value={setPhoto}>
          <div inert={route || active || photo || aboutOpen || paletteOpen || helpOpen || feedback ? '' : undefined} className="print:hidden">
            <a href="#main" className="skip-link">
              {lang === 'ar' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
            </a>
            <Navbar onPillar={goPillar} hall={hall} />
            <main id="main">
              <TwoShores onExplore={() => corridor.current?.goToStart()} />
              <Corridor ref={corridor} onOpen={openItem} onHall={setHall} />
              <Explorer
                pillar={pillar}
                setPillar={setPillar}
                query={query}
                setQuery={setQuery}
                region={region}
                setRegion={setRegion}
                onOpen={openItem}
              />
              <ToolsSection />
              <ThinkTank onOpen={openItem} onHall={goPillar} />
              <Pulse />
              <VisionWall />
            </main>
            <Footer />
            <BackToTop />
          </div>
          {PageView && (
            <Suspense fallback={<PageLoading />}>
              <PageView key={route.page} args={route.args} />
            </Suspense>
          )}
          <DetailDrawer
            item={active}
            onClose={closeDrawer}
            onStep={stepItem}
            position={active ? ACHIEVEMENTS.indexOf(active) + 1 : 0}
            total={ACHIEVEMENTS.length}
            tour={tourView}
          />
          <AboutModal open={aboutOpen} onClose={closeAbout} />
          <FeedbackModal state={feedback} onClose={() => setFeedback(null)} />
          <Shortcuts open={helpOpen} onClose={() => setHelpOpen(false)} />
          <PhotoViewer item={photo} onClose={closePhoto} onStep={stepPhoto} onPlaque={active ? null : photoToPlaque} />
          <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
          <OfflineBar />
          <Toasts items={toasts} />
        </ViewerContext.Provider>
      </AppContext.Provider>
    </LangContext.Provider>
  );
}
