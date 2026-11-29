#!/usr/bin/env node
'use strict';

/*
 * Local preview of the built sites in dist/.
 *   node scripts/dev-server.js [port]     (default 5179)
 * http://localhost:5179/            lists the branches
 * http://localhost:5179/<branch>/   serves dist/<branch>/
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const DIST = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.argv[2] || process.env.PORT || 5179);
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

function branchIndex() {
    const branches = fs.readdirSync(DIST, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    return `<!doctype html><meta charset="utf-8"><title>V4 Walk-in · local</title>
<style>body{font:16px system-ui;background:#06080C;color:#F3F5F8;padding:48px}a{color:#3D8FE0;display:block;margin:10px 0;font-size:20px}</style>
<h1>V4 Walk-in · local preview</h1>${branches.map((b) => `<a href="/${b}/">${b}</a>`).join('')}`;
}

http.createServer((req, res) => {
    const [rawPath, query] = req.url.split('?');
    const urlPath = decodeURIComponent(rawPath);
    if (urlPath === '/') {
        res.writeHead(200, { 'Content-Type': TYPES['.html'] });
        return res.end(branchIndex());
    }

    let file = path.join(DIST, urlPath);
    if (!file.startsWith(DIST)) { res.writeHead(403); return res.end(); }

    // /madhavaram → /madhavaram/ so relative paths resolve
    if (!urlPath.endsWith('/') && fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        res.writeHead(301, { Location: `${rawPath}/${query ? `?${query}` : ''}` });
        return res.end();
    }
    if (urlPath.endsWith('/')) file = path.join(file, 'index.html');

    fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
    });
}).listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}/`));
