/* ==========================================================
   Utilities: DOM, escaping, numbers, dates, formatting
========================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const num = (value) => Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 });
// Rounds to `step` without float artefacts (29.2, not 29.200000000000003)
function round(value, step = 1) {
    const decimals = (String(step).split('.')[1] || '').length;
    return Number((Math.round(value / step) * step).toFixed(decimals));
}
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

function parseISO(iso) {
    const [y, m, d] = (iso || todayISO()).split('-').map(Number);
    return new Date(y, m - 1, d);
}

function fmtDate(value, opts = { day: '2-digit', month: 'short', year: 'numeric' }) {
    const d = value instanceof Date ? value : parseISO(value);
    return d.toLocaleDateString('en-GB', opts);
}

function addDays(iso, days) {
    const d = parseISO(iso);
    d.setDate(d.getDate() + Math.round(days));
    return d;
}

function fmtMobile(mobile) {
    const digits = String(mobile || '').replace(/\D/g, '');
    return digits.length === 10 ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : (mobile || '—');
}

function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
}
