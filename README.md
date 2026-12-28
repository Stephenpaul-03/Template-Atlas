# Template Atlas

A gallery for optional portfolio templates. Visitors can explore an installed portfolio, edit its content, upload pictures or a PDF résumé, and download the finished website. Drafts stay in the current browser.

## Run locally

```sh
npm ci
npm run dev
```

## Build

```sh
npm run lint
npm run build
npm run preview
```

The gallery and build script discover installed templates through `portfolio/*/listing.json`. With no listings, the homepage and collection show their empty states. The predev and prebuild scripts compile the installed sources into standalone pages under `public/portfolios/`. Re-run the script after changing a portfolio source. Publish `dist/` to a static host. The full searchable collection lives at `/templates/`. Edit `src/portfolio-lineups.json` to choose the homepage content. The `hero` and `homepage` arrays each list template IDs in display order. The homepage grid shows up to four entries.

The editor reads each original design’s content structure from its compiled page. The ZIP includes the ready-to-host website, its license, a JSON copy of the edited content, a manual publishing guide, and an AI-assisted publishing guide.

