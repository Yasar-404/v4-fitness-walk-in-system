/* ==========================================================
   Records — browser localStorage, one key per branch
   (v4_walkin_records:<branch-id>). No DOM access here.
========================================================== */

const storageKey = () => `${STORAGE_PREFIX}:${BRANCH.id}`;

// Only this branch's records, even if the stored list was edited by hand
function getRecords() {
    try {
        const list = JSON.parse(localStorage.getItem(storageKey()) || '[]');
        return Array.isArray(list) ? list.filter((r) => r && r.branch === BRANCH.id) : [];
    } catch {
        return [];
    }
}

function saveRecords(records) {
    localStorage.setItem(storageKey(), JSON.stringify(records));
}

// V4-KDG-261129-01: branch code, visit date (YYMMDD), running number for that day
function nextReportNo(dateISO, records = getRecords()) {
    const prefix = `V4-${BRANCH.code}-${dateISO.replace(/-/g, '').slice(2)}-`;
    const used = records
        .filter((r) => (r.reportNo || '').startsWith(prefix))
        .map((r) => Number(r.reportNo.slice(prefix.length)) || 0);
    return `${prefix}${String(Math.max(0, ...used) + 1).padStart(2, '0')}`;
}

// Creates a new record, or updates `existing` in place (keeping its id and report no.).
// The branch always comes from the page, never from the submitted data.
function upsertRecord(input, existing) {
    const data = { ...input, branch: BRANCH.id };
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
