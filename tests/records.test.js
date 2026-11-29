'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load-app');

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
    const app = loadApp({ id: 'pattalam', code: 'PTM', name: 'Pattalam', addressLines: [], phone: '' });
    assert.equal(app.nextReportNo('2026-12-01'), 'V4-PTM-261201-01');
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

test('corrupt storage reads as an empty list', () => {
    const app = loadApp();
    app.localStorage.setItem('v4_walkin_records', '{not json');
    assert.equal(app.getRecords().length, 0);
});

test('PDF file name: V4-Walkin-<Name>-<Report No>.pdf', () => {
    const app = loadApp();
    assert.equal(app.pdfFileName({ name: 'yasar k', reportNo: 'V4-KDG-261129-01' }), 'V4-Walkin-Yasar-K-V4-KDG-261129-01.pdf');
    assert.equal(app.pdfFileName({ name: 'PRIYA  dharshini.R', reportNo: 'V4-PTM-261129-02' }), 'V4-Walkin-Priya-Dharshini-R-V4-PTM-261129-02.pdf');
    assert.equal(app.pdfFileName({ name: '***', reportNo: 'V4-MDV-261129-03' }), 'V4-Walkin-Client-V4-MDV-261129-03.pdf');
});

test('mobile numbers are formatted as +91 XXXXX XXXXX', () => {
    const app = loadApp();
    assert.equal(app.fmtMobile('9876543210'), '+91 98765 43210');
    assert.equal(app.fmtMobile(''), '—');
});
