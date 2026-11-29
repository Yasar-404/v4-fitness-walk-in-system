#!/usr/bin/env node
'use strict';

/*
 * Local preview of dist/ that behaves like the Vercel deployment:
 *   - clean URLs: /kodungaiyur serves kodungaiyur.html, /kodungaiyur.html → 308 /kodungaiyur
 *   - no trailing slash: /kodungaiyur/ → 308 /kodungaiyur
 *   - unknown paths serve 404.html with status 404
 *   - response headers from vercel.json (CSP, caching, …)
 *
 * Usage: node scripts/dev-server.js [port] [--allow-framing]   (default port 5179)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) || process.env.PORT || 5179);
const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.json': 'application/json'
};

if (!fs.existsSync(DIST)) {
    console.error('dist/ not found. Run "npm run build" first.');
    process.exit(1);
}

const headerRules = (JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).headers || [])
    .map((rule) => ({ pattern: new RegExp(`^${rule.source}$`), headers: rule.headers }));

// --allow-framing: for previewing inside an editor/IDE pane, which shows pages in a frame.
// Drops only the anti-clickjacking rules; every other header stays as in production.
const ALLOW_FRAMING = process.argv.includes('--allow-framing');

function headersFor(urlPath) {
    const out = {};
    for (const rule of headerRules) {
        if (rule.pattern.test(urlPath)) rule.headers.forEach((h) => { out[h.key] = h.value; });
    }
    if (ALLOW_FRAMING) {
        delete out['X-Frame-Options'];
        if (out['Content-Security-Policy']) {
            out['Content-Security-Policy'] = out['Content-Security-Policy'].replace(/;\s*frame-ancestors [^;]+/, '');
        }
    }
    return out;
}

// Case-sensitive like Vercel, even on Windows/macOS file systems
const isFile = (p) => p.startsWith(DIST) && fs.existsSync(p) && fs.statSync(p).isFile()
    && fs.readdirSync(path.dirname(p)).includes(path.basename(p));

function resolve(urlPath) {
    if (urlPath === '/') return { file: path.join(DIST, 'index.html') };
    if (urlPath.endsWith('/')) return { redirect: urlPath.replace(/\/+$/, '') };
    if (urlPath.endsWith('.html')) return { redirect: urlPath.slice(0, -5).replace(/\/index$/, '/') };

    const direct = path.join(DIST, urlPath);
    if (isFile(direct)) return { file: direct };
    const page = path.join(DIST, `${urlPath}.html`);
    if (isFile(page)) return { file: page };
    return { file: path.join(DIST, '404.html'), status: 404 };
}

http.createServer((req, res) => {
    const [rawPath, query] = req.url.split('?');
    let urlPath;
    try { urlPath = path.posix.normalize(decodeURIComponent(rawPath)); }
    catch { res.writeHead(400); return res.end('Bad request'); }

    const target = resolve(urlPath);
    if (target.redirect !== undefined) {
        res.writeHead(308, { Location: (target.redirect || '/') + (query ? `?${query}` : '') });
        return res.end();
    }

    fs.readFile(target.file, (err, data) => {
        if (err) { res.writeHead(500); return res.end('Server error'); }
        res.writeHead(target.status || 200, {
            'Content-Type': TYPES[path.extname(target.file)] || 'application/octet-stream',
            'Cache-Control': 'no-store',
            ...headersFor(urlPath)
        });
        res.end(data);
    });
}).listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}/`));
