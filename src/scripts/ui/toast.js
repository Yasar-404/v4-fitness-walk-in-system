/* ==========================================================
   Toast notifications
========================================================== */

function toast(message, type = '') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    $('#toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 3000);
}

// Shows a spinner on `btn` while `task` runs and reports failures
async function withBusy(btn, task) {
    btn.classList.add('loading');
    btn.disabled = true;
    try { await task(); }
    catch (err) {
        console.error(err);
        if (err && err.name !== 'AbortError') toast('Something went wrong. Please try again.', 'err');
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}
