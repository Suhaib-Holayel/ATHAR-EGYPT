# أَثَر | ATHAR | أثر مصر

**Egypt's Impact Chronicle.** An entry to the «أبدع لوطنك 2» programming competition (Consulate General of Egypt in Jeddah), under the theme «مصر: هويتي وانتمائي وحلمي للمستقبل».

A bilingual (Arabic RTL / English LTR) chronicle of 74 Egyptian national projects and milestones. Every milestone links to an official State Information Service source.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
```

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo. Vercel detects Vite: build command `npm run build`, output `dist`.
3. `vercel.json` rewrites every path to `index.html`, so reloading a page never returns a 404.

## Structure

```
src/
  data/achievements.js   8 verified milestones, pillars, map regions, sample visions
  i18n.js                language context (useLang → t / tx)
  components/            Navbar, Hero, Explorer, EgyptMap, AchievementCard,
                         SectorGraphic, DetailDrawer, VisionWall, AboutModal, Footer
  App.jsx                state: language, pillar filter, search, map region, drawer, modal
```

The Vision Wall saves cards in the visitor's browser (`localStorage`) only. Nothing is sent to a server.
