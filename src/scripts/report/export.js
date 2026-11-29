/* ==========================================================
   Report export: PDF (html2canvas + jsPDF), print, file names
========================================================== */

// Inline the logo so html2canvas never hits a tainted-canvas error
async function loadLogo() {
    try {
        const blob = await (await fetch('./assets/logo.png')).blob();
        state.logoSrc = await new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(fr.result);
            fr.onerror = reject;
            fr.readAsDataURL(blob);
        });
    } catch { /* keep the relative path (e.g. when opened from file://) */ }
}

async function waitForAssets(root) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await Promise.all($$('img', root).map((img) => (img.complete ? null : new Promise((res) => {
        img.onload = img.onerror = res;
    }))));
}

async function makePdf(record) {
    const stage = $('#reportStage');
    await waitForAssets(stage);

    // Move the stage into the viewport (behind everything) so html2canvas renders it reliably
    stage.setAttribute('style', 'position:fixed;left:0;top:0;z-index:-1;');
    try {
        const canvas = await html2canvas($('.rp', stage), {
            scale: PDF_SCALE, useCORS: true, backgroundColor: '#ffffff',
            logging: false, scrollX: 0, scrollY: 0, windowWidth: 1200
        });
        const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
        pdf.addImage(canvas.toDataURL('image/jpeg', PDF_QUALITY), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
        pdf.setProperties({
            title: `${BRAND.name} Assessment – ${record.name}`,
            subject: 'Personal Fitness Assessment',
            author: `${BRAND.name} ${BRANCH.name}`
        });
        return pdf.output('blob');
    } finally {
        stage.removeAttribute('style');
    }
}

// One PDF per record version, shared by Download and Share
function getPdfBlob(record) {
    const cache = state.pdfCache;
    if (!cache || cache.id !== record.id || cache.stamp !== record.updatedAt) {
        state.pdfCache = { id: record.id, stamp: record.updatedAt, promise: makePdf(record) };
        state.pdfCache.promise.catch(() => { state.pdfCache = null; });
    }
    return state.pdfCache.promise;
}

// e.g. V4-Walkin-Arun-Kumar-V4-KDG-261129-01.pdf
function pdfFileName(record) {
    const name = String(record.name)
        .split(/[^A-Za-z0-9]+/).filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
        .join('-') || 'Client';
    const id = String(record.reportNo).replace(/[^A-Za-z0-9-]/g, '');
    return `V4-Walkin-${name}-${id}.pdf`;
}

function saveFile(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function canShareFiles() {
    try {
        return Boolean(navigator.canShare && navigator.canShare({
            files: [new File([''], 'x.pdf', { type: 'application/pdf' })]
        }));
    } catch { return false; }
}

async function printReport(record) {
    await waitForAssets($('#reportStage'));
    const original = document.title;
    document.title = pdfFileName(record).replace(/\.pdf$/, '');
    window.print();
    document.title = original;
}
