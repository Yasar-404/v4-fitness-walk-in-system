'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, createStorage } = require('./helpers/load-app');

test('report numbers count up per branch and day', () => {
    const app = loadApp();
    assert.equal(app.nextReportNo('2026-11-29'), 'V4-KDG-261129-01');

    const first = app.upsertRecord({ name: 'A', date: '2026-11-29' });
    const second = app.upsertRecord({ name: 'B', date: '2026-11-29' });
    const nextDay = app.upsertRecord({ name: 'C', date: '2026-11-30' });

    assert.equal(first.reportNo, 'V4-KDG-261129-01');
    assert.equal(second.reportNo, 'V4-KDG-261129-02');
    assert.equal(nextDay.reportNo, 'V4-KDG-261130-01');
});

test('report numbers use the branch code', () => {
    assert.equal(loadApp('pattalam').nextReportNo('2026-12-01'), 'V4-PTM-261201-01');
    assert.equal(loadApp('madhavaram').nextReportNo('2026-12-01'), 'V4-MDV-261201-01');
});

test('each branch stores records under its own key', () => {
    assert.equal(loadApp('kodungaiyur').storageKey(), 'v4_walkin_records:kodungaiyur');
    assert.equal(loadApp('madhavaram').storageKey(), 'v4_walkin_records:madhavaram');
    assert.equal(loadApp('pattalam').storageKey(), 'v4_walkin_records:pattalam');
});

test('branches on one domain never see each other\'s records', () => {
    const storage = createStorage(); // one browser, one domain
    const kdg = loadApp('kodungaiyur', storage);
    const mdv = loadApp('madhavaram', storage);
    const ptm = loadApp('pattalam', storage);

    kdg.upsertRecord({ name: 'Kodungaiyur client', date: '2026-11-29' });
    mdv.upsertRecord({ name: 'Madhavaram client', date: '2026-11-29' });

    assert.deepEqual(Array.from(kdg.getRecords(), (r) => r.name), ['Kodungaiyur client']);
    assert.deepEqual(Array.from(mdv.getRecords(), (r) => r.name), ['Madhavaram client']);
    assert.equal(ptm.getRecords().length, 0);
    // Numbering is independent per branch
    assert.equal(mdv.getRecords()[0].reportNo, 'V4-MDV-261129-01');
});

test('the branch on a record always comes from the page, not the submitted data', () => {
    const storage = createStorage();
    const kdg = loadApp('kodungaiyur', storage);
    const rec = kdg.upsertRecord({ name: 'Spoofed', date: '2026-11-29', branch: 'pattalam' });

    assert.equal(rec.branch, 'kodungaiyur');
    assert.match(rec.reportNo, /^V4-KDG-/);
    assert.equal(loadApp('pattalam', storage).getRecords().length, 0);
});

test('records tagged with another branch are ignored even if stored under this key', () => {
    const app = loadApp('kodungaiyur');
    app.localStorage.setItem('v4_walkin_records:kodungaiyur', JSON.stringify([
        { id: '1', name: 'Mine', branch: 'kodungaiyur' },
        { id: '2', name: 'Not mine', branch: 'pattalam' },
        null
    ]));
    assert.deepEqual(Array.from(app.getRecords(), (r) => r.name), ['Mine']);
});

test('editing keeps the id and report number', () => {
    const app = loadApp();
    const rec = app.upsertRecord({ name: 'Arun', date: '2026-11-29', weight: 80 });
    const edited = app.upsertRecord({ name: 'Arun Kumar', date: '2026-11-29', weight: 78 }, rec);

    assert.equal(edited.id, rec.id);
    assert.equal(edited.reportNo, rec.reportNo);
    assert.equal(app.getRecords().length, 1);
    assert.equal(app.getRecords()[0].name, 'Arun Kumar');
});

test('deleting removes only that record', () => {
    const app = loadApp();
    const a = app.upsertRecord({ name: 'A', date: '2026-11-29' });
    app.upsertRecord({ name: 'B', date: '2026-11-29' });
    app.deleteRecord(a.id);
    assert.deepEqual(Array.from(app.getRecords(), (r) => r.name), ['B']);
});

test('corrupt or non-list storage reads as an empty list', () => {
    const app = loadApp();
    app.localStorage.setItem('v4_walkin_records:kodungaiyur', '{not json');
    assert.equal(app.getRecords().length, 0);
    app.localStorage.setItem('v4_walkin_records:kodungaiyur', '{"a":1}');
    assert.equal(app.getRecords().length, 0);
});

test('PDF file name: V4-Walkin-<Name>-<Report No>.pdf', () => {
    const app = loadApp();
    assert.equal(app.pdfFileName({ name: 'yasar k', reportNo: 'V4-KDG-261129-01' }), 'V4-Walkin-Yasar-K-V4-KDG-261129-01.pdf');
    assert.equal(app.pdfFileName({ name: 'PRIYA  dharshini.R', reportNo: 'V4-PTM-261129-02' }), 'V4-Walkin-Priya-Dharshini-R-V4-PTM-261129-02.pdf');
    assert.equal(app.pdfFileName({ name: '***', reportNo: 'V4-MDV-261129-03' }), 'V4-Walkin-Client-V4-MDV-261129-03.pdf');
});

test('CSV cells that a spreadsheet would run as formulas are neutralised', () => {
    const app = loadApp();
    assert.equal(app.csvSafe('=HYPERLINK("http://x")'), '\'=HYPERLINK("http://x")');
    assert.equal(app.csvSafe('+91 98765'), '\'+91 98765');
    assert.equal(app.csvSafe('-2 kg'), '\'-2 kg');
    assert.equal(app.csvSafe('@cmd'), '\'@cmd');
    assert.equal(app.csvSafe('Arun Kumar'), 'Arun Kumar');
    assert.equal(app.csvSafe(86.4), '86.4');
    assert.equal(app.csvSafe(null), '');
});

test('mobile numbers are formatted as +91 XXXXX XXXXX', () => {
    const app = loadApp();
    assert.equal(app.fmtMobile('9876543210'), '+91 98765 43210');
    assert.equal(app.fmtMobile(''), '—');
});
