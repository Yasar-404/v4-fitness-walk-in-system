# V4 Fitness Hub: Walk-in Assessment

Front-desk staff record a walk-in client's details and give them a branded **single-page A4 PDF report**.
One application, one deployment, one domain: **https://walkin.v4fitness.in**

| Branch | URL |
|---|---|
| Kodungaiyur | https://walkin.v4fitness.in/kodungaiyur |
| Madhavaram | https://walkin.v4fitness.in/madhavaram |
| Pattalam | https://walkin.v4fitness.in/pattalam |

`/` lists the branches. Any other path returns a 404 page with links to the branches.

## Quick start

Requires [Node.js](https://nodejs.org) 18 or newer. No dependencies to install.

```bash
npm run dev      # build, then serve at http://localhost:5179 (same URLs and headers as Vercel)
npm test         # unit + build tests
npm run build    # build into dist/
npm run check    # tests + build
```

## How it works

- **Static site, no server or database.** Records are saved in the browser (`localStorage`) of each front-desk device.
- **The URL decides the branch.** The build generates one page per branch from one template. Each page embeds its branch
  config in `<script id="app-config" type="application/json">`, and the shared `app.js` reads it. The branch is never taken from a form field.
- **Records are separated per branch.** All branches share one domain, and browsers share storage per domain, so each branch
  stores its records under its own key: `v4_walkin_records:<branch-id>`. Every record also carries `branch`, set from the page when it is saved.
  A branch only lists records with its own id.
- **Report numbers** are `V4-<CODE>-<YYMMDD>-<NN>`, for example `V4-KDG-261129-01`, numbered per branch per day.

```
config/branches.json   site domain, brand, branches (the only place branch details live)
src/pages/             branch.html (form template), home.html (/), 404.html
src/styles/            app.css (site), report.css (A4 report + print, inlined into branch pages)
src/scripts/           core/ (config, constants, state, utils, calculations), data/records.js,
                       report/ (content, template, export), ui/ (form, snapshot, preview, records, toast), main.js
src/assets/            logo + favicons
scripts/build.js       src + config → dist/ (validates config, bundles scripts, fills templates)
scripts/dev-server.js  local server matching Vercel: clean URLs, 404s, headers from vercel.json
scripts/sources.js     script load order (shared by the build and the tests)
tests/                 node:test suites: calculations, records, build
vercel.json            build settings, clean URLs, security + cache headers
```

## Branch management

Branches are defined only in `config/branches.json`:

```json
{
  "id": "kodungaiyur",
  "code": "KDG",
  "name": "Kodungaiyur",
  "addressLines": ["Sidco Main Road, Kaviarasu Kannadhasan Nagar", "Kodungaiyur, Chennai – 600118"],
  "phone": "90802 31838"
}
```

| Field | Used for | Rules |
|---|---|---|
| `id` | URL path and storage key | lowercase letters, numbers, single dashes; not `index`, `404`, `app`, `assets` or `api` |
| `code` | report numbers (`V4-KDG-…`) | 2–5 capital letters, unique |
| `name` | page title, header, report | — |
| `addressLines`, `phone` | report footer | phone without `+91` |

**Add a branch:** add an entry, run `npm run check`, then push. The page appears at `/<id>` and on the branch list.

**Never change an existing branch's `id`:** its records are stored under that id, so the branch's devices would stop showing them.

The build stops with a clear error for duplicates, invalid ids or missing fields.

## Deployment (Vercel)

One Vercel project, connected to `Yasar-404/v4-fitness-walk-in-system`. All settings come from `vercel.json`
(build `npm test && npm run build`, output `dist`). Set the framework preset to **Other** and leave the dashboard build settings empty.
No environment variables are needed. Every push to `main` deploys to production, and the tests must pass first.

If you created per-branch Vercel projects for the earlier setup (with a `SITE` variable), delete them or disconnect them from the repository.

## Domain: walkin.v4fitness.in

1. In the Vercel project, open **Settings → Domains → Add** and enter `walkin.v4fitness.in`.
2. At the DNS provider for `v4fitness.in`, add the record Vercel shows. For a subdomain this is normally:

   | Type | Name | Value |
   |---|---|---|
   | CNAME | `walkin` | `cname.vercel-dns.com` |

3. Wait for Vercel to show the domain as valid. HTTPS is issued automatically.

## Data and privacy

The form collects personal and health information: name, mobile number, age, body measurements and health conditions.

- It stays in the browser on the front-desk device. Nothing is sent to a server.
- Anyone who can use that device and browser can open the records, so use a staff-only device with a locked screen and browser profile.
- The URL is not a password. Anyone who knows `/madhavaram` can open the empty form, but on their own device they see only records they created themselves, never a branch's.
- Clearing browser data deletes the records. Use **Records → Export CSV** regularly as a backup.
- Pages send `noindex`, so search engines don't list them.

## Troubleshooting

| Problem | Cause and fix |
|---|---|
| `/Kodungaiyur` shows 404 | URLs are case-sensitive. Use lowercase: `/kodungaiyur`. |
| Records missing after moving to walkin.v4fitness.in | Records belong to the domain they were saved on. Open the old address on the same device and export a CSV. |
| Build fails with `✖ Build failed: …` | The message names the problem in `config/branches.json`, or a syntax error in `src/scripts`. |
| Vercel build fails at `npm test` | A test failed. Run `npm test` locally to see which one. |
| PDF has no styling | Report styles are inlined into the branch pages by the build. Deploy `dist/`, not the `src/` files. |
| Old version still showing | Hard refresh once (Ctrl+F5). Later releases update automatically because the `app.js` / `app.css` URLs carry a content hash. |
| Vercel shows "Invalid configuration" for the domain | The CNAME record is missing or still propagating. Check with `nslookup walkin.v4fitness.in`. |

## Author

**Yasar Designs** · https://yasardesigns.framer.website
