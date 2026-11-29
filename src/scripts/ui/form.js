/* ==========================================================
   Assessment form: read, fill, reset, validate
========================================================== */

const radio = (name) => ($(`input[name="${name}"]:checked`) || {}).value || '';

function setRadio(name, value) {
    const el = $(`input[name="${name}"][value="${CSS.escape(value || '')}"]`);
    if (el) el.checked = true;
}

function readForm() {
    return {
        branch: BRANCH.id,
        name: $('#name').value.trim(),
        date: $('#date').value || todayISO(),
        mobile: $('#mobile').value.replace(/\D/g, ''),
        age: Number($('#age').value) || 0,
        gender: radio('gender'),
        residence: $('#residence').value.trim(),
        profession: $('#profession').value,
        source: $('#source').value,
        weight: Number($('#weight').value) || 0,
        height: Number($('#height').value) || 0,
        waist: Number($('#waist').value) || 0,
        activity: $('#activity').value,
        goal: radio('goal') || 'loss',
        conditions: $$('#conditionChips input:checked').map((c) => c.value),
        health: $('#health').value.trim(),
        physio: radio('physio'),
        slot: radio('slot'),
        packageSuggest: $('#packageSuggest').value,
        packageAmount: $('#packageAmount').value.replace(/\D/g, ''),
        reviewed: $('#reviewed').value.trim(),
        notes: $('#notes').value.trim()
    };
}

function fillForm(r) {
    $('#name').value = r.name || '';
    $('#date').value = r.date || todayISO();
    $('#mobile').value = r.mobile || '';
    $('#age').value = r.age || '';
    setRadio('gender', r.gender);
    $('#residence').value = r.residence || '';
    $('#profession').value = r.profession || 'Business';
    $('#source').value = r.source || 'Walk-in / Passing by';
    $('#weight').value = r.weight || '';
    $('#height').value = r.height || '';
    $('#waist').value = r.waist || '';
    $('#activity').value = r.activity || '1.375';
    setRadio('goal', r.goal);
    $$('#conditionChips input').forEach((c) => { c.checked = (r.conditions || []).includes(c.value); });
    $('#health').value = r.health || '';
    setRadio('physio', r.physio);
    setRadio('slot', r.slot);
    $('#packageSuggest').value = r.packageSuggest || 'Quarterly';
    $('#packageAmount').value = r.packageAmount || '';
    $('#reviewed').value = r.reviewed || '';
    $('#notes').value = r.notes || '';
    updateSnapshot();
    updateReportNoPreview();
}

function resetForm() {
    state.editing = null;
    $('#clientForm').reset();
    $('#date').value = todayISO();
    $$('.field.invalid').forEach((f) => f.classList.remove('invalid'));
    updateSnapshot();
    updateReportNoPreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validate(data) {
    $$('.field.invalid').forEach((f) => f.classList.remove('invalid'));
    const errors = [];
    const check = (ok, id, msg) => {
        if (ok) return;
        $(`#${id}`).closest('.field').classList.add('invalid');
        errors.push({ id, msg });
    };

    check(data.name, 'name', 'Enter the client\'s name');
    check(/^[6-9]\d{9}$/.test(data.mobile), 'mobile', 'Enter a valid 10-digit mobile number');
    check(data.age >= 10 && data.age <= 100, 'age', 'Age should be between 10 and 100');
    check(data.weight >= 20 && data.weight <= 300, 'weight', 'Weight should be 20–300 kg');
    check(data.height >= 100 && data.height <= 230, 'height', 'Height should be 100–230 cm');

    if (!errors.length) return true;
    toast(errors[0].msg, 'err');
    const el = $(`#${errors[0].id}`);
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
}

function updateReportNoPreview() {
    const date = $('#date').value || todayISO();
    $('#todayLabel').textContent = fmtDate(date);
    $('#reportNoPreview').textContent = state.editing ? state.editing.reportNo : nextReportNo(date);
}
