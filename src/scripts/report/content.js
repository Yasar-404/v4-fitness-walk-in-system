/* ==========================================================
   Report copy: roadmap steps and daily habits per goal
========================================================== */

function roadmap(rec, r) {
    const end = fmtDate(addDays(rec.date, r.weeks * 7), { month: 'short', year: 'numeric' });
    const mid = r.weeks > 8 ? `Week 5 – ${r.weeks - 4}` : 'Weeks 5 – 8';
    const paceTxt = r.pace >= 0.1 ? `about ${r.pace.toFixed(2).replace(/0$/, '')} kg a week` : 'a steady pace';

    const plans = {
        loss: [
            ['Weeks 1 – 4', 'Foundation', `4 sessions a week, learn correct form, settle into ${num(r.calories)} kcal a day.`],
            [mid, 'Progression', `Strength plus cardio. Expect to lose ${paceTxt}, re-assessed every 4 weeks.`],
            [end, 'Goal weight', `Reach around ${r.target} kg, then switch to maintenance to keep it.`]
        ],
        gain: [
            ['Weeks 1 – 4', 'Foundation', 'Master the compound lifts and hit your daily protein.'],
            [mid, 'Hypertrophy', `Progressive overload on a 300 kcal surplus, ${paceTxt} of lean gain.`],
            [end, 'Stronger you', `Reach around ${r.target} kg with visible strength and size.`]
        ],
        fitness: [
            ['Weeks 1 – 4', 'Foundation', 'Build the habit, improve mobility, learn strength and cardio basics.'],
            [mid, 'Conditioning', 'Circuits, endurance and strength blocks. Re-assessed every 4 weeks.'],
            [end, 'Fit for life', 'Better stamina, energy and body composition that lasts.']
        ],
        rehab: [
            ['Weeks 1 – 4', 'Assess & relieve', 'Pain relief, assisted mobility and corrective exercise.'],
            [mid, 'Rebuild', 'Strengthen support muscles, restore range, add load gradually.'],
            [end, 'Return to strength', 'Move pain-free and step into a regular fitness routine.']
        ]
    };
    return plans[rec.goal] || plans.fitness;
}

function habits(rec, r) {
    const list = [
        ['Protein', `${r.macros.protein} g`, 'over 3–4 meals'],
        ['Water', `${r.water.toFixed(1)} L`, 'more on training days'],
        ['Sleep', '7–8 hrs', 'fixed sleep window'],
        ['Steps', '8–10k', 'on top of training'],
        ['Training', '4× week', 'consistency wins'],
        ['Re-assess', '4 weeks', 'weight, inches, photos']
    ];
    if (rec.goal === 'rehab' || rec.physio === 'Required') list[3] = ['Pain', 'Pain-free', 'report sharp pain'];
    return list;
}

function nutritionIntent(rec, r) {
    if (rec.goal === 'loss') return `A ${num(r.tdee - r.calories)} kcal deficit below maintenance to lose fat and keep muscle.`;
    if (rec.goal === 'gain') return `A ${num(r.calories - r.tdee)} kcal surplus above maintenance to fuel muscle growth.`;
    // Calories are rounded to 10 kcal, so compare the weight change, not calories vs TDEE
    if (r.change === 0) return 'Eat at maintenance to fuel training and recovery.';
    return `Adjusted ${r.change < 0 ? 'below' : 'above'} maintenance to reach your healthy range.`;
}
