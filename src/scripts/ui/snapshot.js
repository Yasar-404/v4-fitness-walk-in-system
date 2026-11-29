/* ==========================================================
   Live snapshot panel
========================================================== */

const SNAPSHOT_FIELDS = ['#snapBmi', '#snapFat', '#snapBmr', '#snapTdee', '#snapCal', '#snapRange', '#snapTarget', '#snapDuration'];

function updateSnapshot() {
    const data = readForm();
    const r = calculate(data);
    const set = (id, text) => { $(id).textContent = text; };
    const marker = $('#snapMarker');

    set('#snapGoal', GOALS[data.goal].label);

    if (!r) {
        SNAPSHOT_FIELDS.forEach((id) => set(id, '—'));
        set('#snapBmiCat', 'Enter weight & height');
        $('#snapBmiCat').style.color = '';
        marker.classList.remove('on');
        return;
    }

    set('#snapBmi', r.bmi.toFixed(1));
    set('#snapBmiCat', r.bmiLabel);
    $('#snapBmiCat').style.color = r.bmiColor;
    marker.style.left = `${bmiPosition(r.bmi)}%`;
    marker.classList.add('on');

    set('#snapFat', `${r.bodyFat.toFixed(1)}%`);
    set('#snapBmr', `${num(r.bmr)} kcal`);
    set('#snapTdee', `${num(r.tdee)} kcal`);
    set('#snapCal', `${num(r.calories)} kcal`);
    set('#snapRange', `${r.healthyMin}–${r.healthyMax} kg`);
    set('#snapTarget', `${r.target} kg`);
    set('#snapDuration', `${r.months} month${r.months > 1 ? 's' : ''} · ${r.weeks} wks`);
}
