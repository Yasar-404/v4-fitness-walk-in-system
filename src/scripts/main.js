/* ==========================================================
   Entry point: wires events and starts the app
========================================================== */

function saveAndPreview(e) {
    if (e) e.preventDefault();
    const data = readForm();
    if (!validate(data)) return;
    const record = upsertRecord(data, state.editing);
    state.editing = record;
    refreshRecordCount();
    updateReportNoPreview();
    toast(`Saved · ${record.reportNo}`);
    openPreview(record);
}

function bindEvents() {
    const form = $('#clientForm');
    form.addEventListener('input', (e) => {
        const field = e.target.closest('.field');
        if (field) field.classList.remove('invalid');
        if (e.target.id === 'mobile') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
        updateSnapshot();
    });
    form.addEventListener('change', updateSnapshot);
    form.addEventListener('submit', saveAndPreview);
    $('#date').addEventListener('change', updateReportNoPreview);
    $('#generateBtn2').addEventListener('click', saveAndPreview);
    $('#resetBtn').addEventListener('click', resetForm);
    $('#newBtn').addEventListener('click', () => { closeOverlays(); resetForm(); });

    $('#historyBtn').addEventListener('click', openRecords);
    $('#historySearch').addEventListener('input', renderRecords);
    $('#historyList').addEventListener('click', onRecordAction);
    $('#exportBtn').addEventListener('click', exportCsv);
    $('#clearAllBtn').addEventListener('click', deleteAllRecords);

    $('#downloadBtn').addEventListener('click', downloadPdf);
    $('#printBtn').addEventListener('click', () => printReport(state.activeRecord));
    $('#shareBtn').addEventListener('click', sharePdf);
    $('#shareBtn').hidden = !canShareFiles();

    document.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeOverlays(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlays(); });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { if (!$('#previewModal').hidden) renderPreview(); }, 150);
    });
}

function init() {
    $('#year').textContent = new Date().getFullYear();
    $('#date').value = todayISO();
    refreshRecordCount();
    bindEvents();
    updateReportNoPreview();
    updateSnapshot();
    loadLogo();
}

document.addEventListener('DOMContentLoaded', init);
