# Changelog

## [5.0.0] - 2026-11-29

### Changed
- One application on one domain, `walkin.v4fitness.in`, with a route per branch: `/kodungaiyur`, `/madhavaram`, `/pattalam`.
  Replaces the three per-branch Vercel projects and domains.
- The build outputs a single site: `index.html` (branch list), `<branch>.html` per branch, `404.html`, and one shared
  `app.js` / `app.css`. Branch details are embedded in each branch page; `app.js` contains no branch data.
- Records are stored per branch (`v4_walkin_records:<branch-id>`), because all branches now share one domain's storage.
  Saved records always take their branch from the page, and a branch only lists its own records.
- `vercel.json` now builds one project (no `SITE` variable), with clean URLs and no trailing slashes.

### Added
- Branch directory at `/` and a 404 page for unknown paths.
- Content Security Policy, plus Subresource Integrity on the html2canvas and jsPDF CDN scripts.
- CSV export neutralises cells that spreadsheets would run as formulas (`=`, `+`, `-`, `@`).
- Config validation: URL-safe, unique, non-reserved branch ids and unique codes.
- Dev server that mirrors Vercel: clean URLs, case-sensitive paths, 404 status, headers from `vercel.json`.
- Tests for branch isolation on one domain, branch spoofing, routing output, SRI, HTML/JSON escaping and config validation (33 tests).

### Fixed
- Report number and date in the page header no longer break across lines on tablets.

## [4.0.0] - 2026-11-29

### Changed
- Restructured into one source (`src/`) and one branch config (`config/branches.json`), with a build
  (`scripts/build.js`) that generates a separate site per branch in `dist/<branch>/`. The three hand-copied
  branch folders are gone.
- Split the 900-line script into focused modules: core (constants, state, utils, calculations),
  data (records), report (content, template, export), ui (form, snapshot, preview, records, toast) and main.
- Storage code no longer touches the page; the UI refreshes itself after changes.
- Builds add a content hash to `app.css` / `app.js`, so browsers load updates without a hard refresh.
- Footer credit: "Crafted by Yasar Designs". On mobile, client details come before the snapshot and the footer is centred.
- PDF downloads are named `V4-Walkin-<Name>-<Report No>.pdf`.

### Added
- Vercel deployment: `vercel.json` (tests + build, security and cache headers) and `build.js --out` / `SITE` for one site per Vercel project.
- Unit tests (`npm test`, Node's built-in runner) for health calculations, report numbers, records and file names.
- Local dev server (`npm run dev`) with branch index and folder redirects, plus `.editorconfig`.

### Removed
- Netlify `_redirects` (the sites are deployed on Vercel), `CONTRIBUTING.md` and `architecture.md` (covered by the README).

### Fixed
- The PDF lost all styling when the page was opened from a file. Report styles are now inlined in the page.
- Rounded values had float artefacts (BMI 29.200000000000003) that showed in the CSV export.
- General Fitness / Rehab clients at a healthy weight were told "Adjusted below maintenance" instead of
  "Eat at maintenance", because calories are rounded to 10 kcal.

## [3.0.0] - 2026-11-29

- Split into three separate branch sites: `kodungaiyur/`, `madhavaram/` and `pattalam/`, for
  kodungaiyurwalkin.v4fitness.in, madhavaramwalkin.v4fitness.in and pattalamwalkin.v4fitness.in.
- Each site is fixed to its branch, with its address and phone in `js/branch.js`. Records stay private to each site.
- Removed the branch picker, the main-domain portal, the branch filter, 2-page report code and v1 data migration.
- Cleaned and merged the stylesheet into one set of final report styles.

## [2.1.0] - 2026-11-29

- Client report redesigned as a single A4 page that tightens automatically for long notes.

## [2.0.0] - 2026-11-29

- Premium redesign: live health snapshot, new fields (waist, lead source, health conditions, preferred slot),
  four goals, branded PDF report, Print and Share, and a records drawer with search, edit, delete and CSV export.

## [1.0.0] - 2026-07-10

- Initial walk-in form with BMI, BMR and TDEE, local history and PDF export.
