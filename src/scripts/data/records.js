/* ==========================================================
   Records — browser localStorage (separate for each branch domain)
   No DOM access here; the UI refreshes itself after changes.
========================================================== */

function getRecords() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
}

function saveRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// V4-KDG-261129-01: branch code, visit date (YYMMDD), running number for that day
function nextReportNo(dateISO, records = getRecords()) {
    const prefix = `V4-${BRANCH.code}-${dateISO.replace(/-/g, '').slice(2)}-`;
    const used = records
        .filter((r) => (r.reportNo || '').startsWith(prefix))
        .map((r) => Number(r.reportNo.slice(prefix.length)) || 0);
    return `${prefix}${String(Math.max(0, ...used) + 1).padStart(2, '0')}`;
}

// Creates a new record, or updates `existing` in place (keeping its id and report no.)
function upsertRecord(data, existing) {
    const records = getRecords();
    let record;
    if (existing) {
        record = { ...existing, ...data, updatedAt: Date.now() };
        const idx = records.findIndex((r) => r.id === existing.id);
        if (idx > -1) records[idx] = record; else records.unshift(record);
    } else {
        record = {
            id: `c_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
            reportNo: nextReportNo(data.date, records),
            createdAt: Date.now(),
            ...data
        };
        records.unshift(record);
    }
    saveRecords(records);
    return record;
}

function deleteRecord(id) {
    saveRecords(getRecords().filter((r) => r.id !== id));
}
