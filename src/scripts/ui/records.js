/* ==========================================================
   Records drawer: list, search, edit, delete, CSV export
========================================================== */

const RECORD_ICONS = {
    view: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
};

const CSV_COLUMNS = [
    ['Report No', (r) => r.reportNo], ['Date', (r) => r.date], ['Name', (r) => r.name],
    ['Mobile', (r) => r.mobile], ['Age', (r) => r.age], ['Gender', (r) => r.gender],
    ['Residence', (r) => r.residence], ['Profession', (r) => r.profession], ['Source', (r) => r.source],
    ['Weight (kg)', (r) => r.weight], ['Height (cm)', (r) => r.height], ['Waist (cm)', (r) => r.waist || ''],
    ['Goal', (r) => (GOALS[r.goal] || {}).label], ['Activity', (r) => ACTIVITY[r.activity]],
    ['BMI', (r) => (calculate(r) || {}).bmi], ['Target kcal', (r) => (calculate(r) || {}).calories],
    ['Conditions', (r) => [...(r.conditions || []), r.health].filter(Boolean).join('; ')],
    ['Physio', (r) => r.physio], ['Slot', (r) => r.slot],
    ['Package', (r) => r.packageSuggest], ['Amount', (r) => r.packageAmount],
    ['Reviewed By', (r) => r.reviewed], ['Remarks', (r) => r.notes]
];

function refreshRecordCount() {
    $('#historyCount').textContent = getRecords().length;
}

function openRecords() {
    renderRecords();
    $('#historyDrawer').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#historySearch').focus(), 50);
}

function renderRecords() {
    const q = $('#historySearch').value.trim().toLowerCase();
    const all = getRecords();
    const list = all.filter((r) => !q || [r.name, r.mobile, r.reportNo].join(' ').toLowerCase().includes(q));
    const today = todayISO();

    $('#historyStats').innerHTML = `
        <span>Today <b>${all.filter((r) => r.date === today).length}</b></span>
        <span>This month <b>${all.filter((r) => (r.date || '').startsWith(today.slice(0, 7))).length}</b></span>
        <span>Total <b>${all.length}</b></span>`;

    if (!list.length) {
        $('#historyList').innerHTML = `<li class="records__empty">${all.length
            ? 'No records match your search.'
            : 'No assessments saved yet.<br>They will appear here after you generate a report.'}</li>`;
        return;
    }

    $('#historyList').innerHTML = list.map((r) => `
        <li class="record">
            <div class="record__avatar">${esc(initials(r.name))}</div>
            <div class="record__main">
                <span class="record__tag">${esc(r.reportNo)}</span>
                <strong>${esc(r.name)}</strong>
                <small>${esc(fmtMobile(r.mobile))} · ${fmtDate(r.date)} · ${esc((GOALS[r.goal] || {}).label || '')}</small>
            </div>
            <div class="record__actions">
                <button type="button" data-act="view" data-id="${esc(r.id)}" title="View report" aria-label="View report">${RECORD_ICONS.view}</button>
                <button type="button" data-act="edit" data-id="${esc(r.id)}" title="Edit" aria-label="Edit">${RECORD_ICONS.edit}</button>
                <button type="button" class="del" data-act="del" data-id="${esc(r.id)}" title="Delete" aria-label="Delete">${RECORD_ICONS.del}</button>
            </div>
        </li>`).join('');
}

function onRecordAction(e) {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const rec = getRecords().find((r) => r.id === btn.dataset.id);
    if (!rec) return;

    if (btn.dataset.act === 'view') {
        $('#historyDrawer').hidden = true;
        openPreview(rec);
    } else if (btn.dataset.act === 'edit') {
        state.editing = rec;
        fillForm(rec);
        closeOverlays();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        toast(`Editing ${rec.name}`);
    } else if (btn.dataset.act === 'del') {
        if (!confirm(`Delete the assessment for ${rec.name} (${rec.reportNo})? This cannot be undone.`)) return;
        deleteRecord(rec.id);
        if (state.editing && state.editing.id === rec.id) state.editing = null;
        refreshRecordCount();
        renderRecords();
        updateReportNoPreview();
        toast('Record deleted');
    }
}

function exportCsv() {
    const records = getRecords();
    if (!records.length) { toast('No records to export', 'err'); return; }
    const cell = (v) => `"${csvSafe(v).replace(/"/g, '""')}"`;
    const csv = [CSV_COLUMNS.map((c) => cell(c[0])).join(',')]
        .concat(records.map((r) => CSV_COLUMNS.map((c) => cell(c[1](r))).join(',')))
        .join('\r\n');
    saveFile(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `V4-Walkins-${BRANCH.name}-${todayISO()}.csv`);
}

// Stops spreadsheet apps from running typed-in text such as =HYPERLINK(...) as a formula
function csvSafe(value) {
    const text = String(value ?? '');
    return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function deleteAllRecords() {
    const count = getRecords().length;
    if (!count) return;
    if (!confirm(`Delete all ${count} saved assessments on this device? Export a CSV first if you need them. This cannot be undone.`)) return;
    saveRecords([]);
    state.editing = null;
    refreshRecordCount();
    renderRecords();
    updateReportNoPreview();
    toast('All records deleted');
}
