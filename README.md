# V4 Fitness Hub: Walk-in Assessment

Front-desk staff fill in a walk-in client's details, and the app produces a branded **single-page A4 PDF report** for the client.
Each branch runs as its **own website**, so client records stay private to that branch.

| Branch | Website | Build output |
|---|---|---|
| Kodungaiyur | https://kodungaiyurwalkin.v4fitness.in | `dist/kodungaiyur/` |
| Madhavaram | https://madhavaramwalkin.v4fitness.in | `dist/madhavaram/` |
| Pattalam | https://pattalamwalkin.v4fitness.in | `dist/pattalam/` |

All three sites are built from **one source** in `src/`. Only the branch details in `config/branches.json` differ.

## Quick start

Requires [Node.js](https://nodejs.org) 18 or newer. There are no dependencies to install.

```bash
npm run dev      # build all sites and serve them at http://localhost:5179
npm test         # run the unit tests
npm run build    # build all sites into dist/
npm run check    # tests + build (run before deploying)
```

## Project structure

```
config/
  branches.json         Branch name, code, address, phone, domain + brand details
src/
  index.html            Page template ({{BRANCH_NAME}}, {{REPORT_CSS}}, … filled in by the build)
  styles/
    app.css             Website styles
    report.css          A4 report + print styles (inlined into the HTML so the PDF never loses them)
  scripts/
    core/               constants, shared state, utilities, health calculations (pure)
    data/records.js     localStorage records + report numbers (no DOM)
    report/             report copy, HTML template, PDF / print export
    ui/                 form, live snapshot, preview modal, records drawer, toasts
    main.js             entry point: wires events and starts the app
  assets/               logo + favicons
scripts/
  build.js              src/ + config → dist/<branch>/ (one static site per branch, or --out for Vercel)
  sources.js            script load order, shared by the build and the tests
  dev-server.js         local preview of dist/
tests/                  unit tests (node:test) for calculations, records and file names
vercel.json             Vercel build, output folder, security + cache headers
dist/                   generated: never edit by hand
```

### How the build works

For each branch in `config/branches.json`, `scripts/build.js`:

1. Bundles the scripts in `src/scripts/` (in the order in `scripts/sources.js`) into one `app.js`, wrapped in a single scope, with the branch's details injected as `BRANCH` and `BRAND`.
2. Fills the `src/index.html` template with the branch name and inlines `report.css`.
3. Adds a content hash to `app.css` and `app.js` (`app.js?v=…`), so browsers always load the latest version after a deploy.
4. Copies the assets and checks the bundle for syntax errors.

## Common changes

- **Branch address or phone:** edit `config/branches.json`, then run `npm run build`.
- **A new branch:** add an entry to `config/branches.json` with a unique `id` and `code`. The build creates `dist/<id>/`.
- **Design or features:** edit files in `src/`. All three sites pick up the change on the next build.
- **Report layout:** `src/scripts/report/template.js` and `src/styles/report.css`.
- **Health formulas:** `src/scripts/core/calculations.js`. Then run `npm test`.

## Deploy (Vercel)

One GitHub repository, **three Vercel projects**: one per branch. Every push to `main` redeploys all three.
The shared `vercel.json` runs the tests, then builds only the branch named in the project's `SITE` variable.

For each branch, in Vercel choose **Add New → Project → Import** `Yasar-404/v4-fitness-walk-in-system`, then:

| Setting | Kodungaiyur | Madhavaram | Pattalam |
|---|---|---|---|
| Project name | `v4-walkin-kodungaiyur` | `v4-walkin-madhavaram` | `v4-walkin-pattalam` |
| Framework preset | Other | Other | Other |
| Environment variable | `SITE` = `kodungaiyur` | `SITE` = `madhavaram` | `SITE` = `pattalam` |
| Custom domain | `kodungaiyurwalkin.v4fitness.in` | `madhavaramwalkin.v4fitness.in` | `pattalamwalkin.v4fitness.in` |

Leave the build, output and install settings empty: they come from `vercel.json`.
If `SITE` is missing, the build stops with a clear error instead of deploying the wrong branch.

**Domains:** in each project open **Settings → Domains**, add its domain, then add the **CNAME** record Vercel shows
(for example `kodungaiyurwalkin` → `cname.vercel-dns.com`) at the DNS provider for v4fitness.in. HTTPS is automatic.

To check a deploy locally: `npm test && node scripts/build.js pattalam --out public`.

## Data and privacy

Records are stored in the browser (`localStorage`) of each front-desk device. Each branch website keeps its own records, so branches never see each other's clients. Use **Records → Export CSV** regularly as a backup.

## Tech

HTML, CSS and vanilla JavaScript · html2canvas + jsPDF (CDN) · Google Fonts (Archivo, Inter) · Node.js build with no dependencies

## Author

**Yasar Designs** · https://yasardesigns.framer.website
