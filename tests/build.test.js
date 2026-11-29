'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { build, BuildError } = require('../scripts/build');

const CONFIG = path.resolve(__dirname, '..', 'config', 'branches.json');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'v4-build-'));
const quiet = () => {};

function buildWith(mutate) {
    const dir = tmp();
    const config = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
    mutate(config);
    const file = path.join(dir, 'branches.json');
    fs.writeFileSync(file, JSON.stringify(config));
    return () => build({ outDir: path.join(dir, 'out'), configFile: file, log: quiet });
}

const out = tmp();
const { branches } = build({ outDir: out, log: quiet });
const page = (name) => fs.readFileSync(path.join(out, name), 'utf8');
const embeddedConfig = (html) => JSON.parse(html.match(/<script id="app-config" type="application\/json">(.*?)<\/script>/)[1]);

test('builds one page per branch plus the directory, 404 and shared assets', () => {
    const files = fs.readdirSync(out).sort();
    assert.deepEqual(files, ['404.html', 'app.css', 'app.js', 'assets', 'index.html', 'kodungaiyur.html', 'madhavaram.html', 'pattalam.html']);
    assert.ok(fs.existsSync(path.join(out, 'assets', 'logo.png')));
});

test('each branch page carries its own branch config and name', () => {
    for (const b of branches) {
        const html = page(`${b.id}.html`);
        const cfg = embeddedConfig(html);
        assert.equal(cfg.branch.id, b.id);
        assert.equal(cfg.branch.code, b.code);
        assert.deepEqual(cfg.branch.addressLines, b.addressLines);
        assert.match(html, new RegExp(`<title>V4 Fitness Hub ${b.name} \\| Walk-in Assessment</title>`));
        assert.match(html, new RegExp(`<span id="topBranch">${b.name} branch</span>`));
        assert.match(html, new RegExp(`<a class="brand" href="/${b.id}"`));
    }
});

test('all pages share one app bundle and stylesheet', () => {
    const scripts = branches.map((b) => page(`${b.id}.html`).match(/src="(\/app\.js\?v=\w+)"/)[1]);
    assert.equal(new Set(scripts).size, 1);
    assert.ok(!/kodungaiyur|madhavaram|pattalam/i.test(page('app.js')), 'no branch data baked into app.js');
});

test('no unfilled placeholders and no relative asset paths', () => {
    for (const f of ['index.html', '404.html', ...branches.map((b) => `${b.id}.html`)]) {
        const html = page(f);
        assert.ok(!/\{\{[A-Z_]+\}\}/.test(html), `placeholder left in ${f}`);
        assert.ok(!/(src|href)="\.\//.test(html), `relative path in ${f}`);
    }
});

test('CDN scripts are pinned with Subresource Integrity', () => {
    const html = page('kodungaiyur.html');
    const cdn = html.match(/<script src="https:\/\/cdnjs[^>]+>/g);
    assert.equal(cdn.length, 2);
    cdn.forEach((tag) => assert.match(tag, /integrity="sha384-[A-Za-z0-9+/=]+" crossorigin="anonymous"/));
});

test('directory and 404 pages link to every branch', () => {
    for (const f of ['index.html', '404.html']) {
        for (const b of branches) assert.match(page(f), new RegExp(`href="/${b.id}"`));
    }
});

test('branch names are HTML-escaped in pages and JSON is safe to embed', () => {
    const dir = tmp();
    const config = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
    config.branches[0].name = '</script><script>alert(1)</script>';
    const file = path.join(dir, 'branches.json');
    fs.writeFileSync(file, JSON.stringify(config));
    build({ outDir: path.join(dir, 'site'), configFile: file, log: quiet });

    const html = fs.readFileSync(path.join(dir, 'site', `${config.branches[0].id}.html`), 'utf8');
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.equal(embeddedConfig(html).branch.name, '</script><script>alert(1)</script>');
});

test('config validation rejects unsafe or duplicate branches', () => {
    const cases = [
        [(c) => { c.branches[1].id = c.branches[0].id; }, /duplicate branch id/],
        [(c) => { c.branches[1].code = c.branches[0].code; }, /duplicate branch code/],
        [(c) => { c.branches[0].id = 'Kodungaiyur'; }, /must be lowercase/],
        [(c) => { c.branches[0].id = '../etc'; }, /must be lowercase/],
        [(c) => { c.branches[0].id = 'assets'; }, /reserved/],
        [(c) => { c.branches[0].code = 'kdg'; }, /capital letters/],
        [(c) => { delete c.branches[0].phone; }, /missing: phone/],
        [(c) => { c.branches = []; }, /at least one branch/]
    ];
    for (const [mutate, message] of cases) {
        assert.throws(buildWith(mutate), (err) => err instanceof BuildError && message.test(err.message));
    }
});
