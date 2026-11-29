/* ==========================================================
   Report preview modal: download, print, share
========================================================== */

function renderPreview() {
    const stage = $('#previewStage');
    const scale = Math.min(1, (stage.clientWidth - 40) / 794);
    const page = $('#reportStage .rp').outerHTML.replace('class="rp', `style="transform:scale(${scale})" class="rp`);
    stage.innerHTML = `<div class="preview-pages">
        <div class="preview-page" style="width:${794 * scale}px;height:${1123 * scale}px">${page}</div>
    </div>`;
}

function openPreview(record) {
    state.activeRecord = record;
    renderReport(record);
    $('#previewTitle').textContent = `${record.name} · ${record.reportNo}`;
    $('#previewModal').hidden = false;
    document.body.style.overflow = 'hidden';
    renderPreview();
    // Build the PDF ahead of time so Share still counts as the user's tap
    if (canShareFiles()) getPdfBlob(record);
}

function closeOverlays() {
    $('#previewModal').hidden = true;
    $('#historyDrawer').hidden = true;
    document.body.style.overflow = '';
}

function downloadPdf() {
    const record = state.activeRecord;
    return withBusy($('#downloadBtn'), async () => {
        saveFile(await getPdfBlob(record), pdfFileName(record));
        toast('PDF downloaded');
    });
}

function sharePdf() {
    const record = state.activeRecord;
    return withBusy($('#shareBtn'), async () => {
        const blob = await getPdfBlob(record);
        await navigator.share({
            files: [new File([blob], pdfFileName(record), { type: 'application/pdf' })],
            title: `${BRAND.name} – Fitness Assessment`,
            text: `Hi ${record.name.split(' ')[0]}, here is your personal fitness assessment from ${BRAND.name}, ${BRANCH.name}.`
        });
    });
}
