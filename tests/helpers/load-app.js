'use strict';

/*
 * Loads the browser scripts (in build order) into a Node sandbox and returns
 * their functions. core/config.js (reads the page) and main.js (starts the
 * app) are skipped; BRANCH and BRAND are injected instead. Pass the same
 * `storage` to several loadApp() calls to simulate branches on one domain.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { SCRIPT_ORDER } = require('../../scripts/sources');

const SRC = path.resolve(__dirname, '..', '..', 'src', 'scripts');
const MODULES = SCRIPT_ORDER.filter((f) => f !== 'core/config.js' && f !== 'main.js');

const BRANCHES = {
    kodungaiyur: { id: 'kodungaiyur', code: 'KDG', name: 'Kodungaiyur', addressLines: ['Kodungaiyur'], phone: '90802 31838' },
    madhavaram: { id: 'madhavaram', code: 'MDV', name: 'Madhavaram', addressLines: ['Madhavaram'], phone: '78451 00604' },
    pattalam: { id: 'pattalam', code: 'PTM', name: 'Pattalam', addressLines: ['Pattalam'], phone: '99405 37043' }
};

function createStorage() {
    const data = new Map();
    return {
        getItem: (k) => (data.has(k) ? data.get(k) : null),
        setItem: (k, v) => data.set(k, String(v)),
        removeItem: (k) => data.delete(k),
        clear: () => data.clear(),
        keys: () => [...data.keys()]
    };
}

function loadApp(branchId = 'kodungaiyur', storage = createStorage()) {
    const sandbox = { localStorage: storage, console };
    const source = [
        `const BRANCH = Object.freeze(${JSON.stringify(BRANCHES[branchId])});`,
        'const BRAND = Object.freeze({ name: "V4 Fitness Hub", tagline: "", website: "" });',
        ...MODULES.map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')),
        `({ calculate, bmiPosition, nextReportNo, upsertRecord, deleteRecord, getRecords, saveRecords,
            storageKey, pdfFileName, csvSafe, fmtMobile, roadmap, habits, nutritionIntent, localStorage })`
    ].join('\n');
    return vm.runInNewContext(source, sandbox, { filename: 'app-under-test.js' });
}

module.exports = { loadApp, createStorage, BRANCHES };
