'use strict';

/*
 * Loads the browser scripts (in the same order as the build) into a Node
 * sandbox, with an in-memory localStorage, and returns the pure functions.
 * Only modules up to report/export.js are loaded: they touch no DOM at load time.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { SCRIPT_ORDER } = require('../../scripts/sources');

const SRC = path.resolve(__dirname, '..', '..', 'src', 'scripts');
const PURE_MODULES = SCRIPT_ORDER.slice(0, SCRIPT_ORDER.indexOf('report/export.js') + 1);

function createStorage() {
    const data = new Map();
    return {
        getItem: (k) => (data.has(k) ? data.get(k) : null),
        setItem: (k, v) => data.set(k, String(v)),
        removeItem: (k) => data.delete(k),
        clear: () => data.clear()
    };
}

function loadApp(branch = { id: 'kodungaiyur', code: 'KDG', name: 'Kodungaiyur', addressLines: [], phone: '' }) {
    const sandbox = { localStorage: createStorage(), console };
    const source = [
        `const BRANCH = ${JSON.stringify(branch)};`,
        'const BRAND = { name: "V4 Fitness Hub", tagline: "", website: "" };',
        ...PURE_MODULES.map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')),
        '({ calculate, bmiPosition, nextReportNo, upsertRecord, deleteRecord, getRecords, pdfFileName, fmtMobile, roadmap, habits, nutritionIntent, localStorage })'
    ].join('\n');
    return vm.runInNewContext(source, sandbox, { filename: 'app-under-test.js' });
}

module.exports = { loadApp };
