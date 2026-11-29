/* ==========================================================
   Report template — renders one A4 page into #reportStage
========================================================== */

const BMI_SCALE_BANDS = [[10.42, '#5AA9E6'], [27.08, '#2FB57A'], [20.83, '#E7A93B'], [41.67, '#E05A52']];

const reportRow = (label, value) => `<div><span>${label}</span><b>${value}</b></div>`;

const reportTitle = (n, text, aside = '') =>
    `<div class="rp-sec__t"><span>${n}</span><h2>${text}</h2>${aside ? `<em>${aside}</em>` : ''}</div>`;

function renderReport(rec) {
    const r = calculate(rec);
    const goal = GOALS[rec.goal] || GOALS.fitness;
    const gender = { male: 'Male', female: 'Female', other: 'Other' }[rec.gender] || '';
    const conditions = [...(rec.conditions || []), rec.health].filter(Boolean).join(', ') || 'None reported';
    const amount = rec.packageAmount ? `₹${num(rec.packageAmount)}` : 'On request';
    const changeTxt = r.change === 0 ? 'Maintain' : `${r.change > 0 ? '+' : '−'}${Math.abs(r.change)} kg`;
    const m = r.macros;
    const kcal = { p: m.protein * 4, c: m.carbs * 4, f: m.fat * 9 };
    const pct = (v) => Math.round(v / (kcal.p + kcal.c + kcal.f || 1) * 100);

    $('#reportStage').innerHTML = `
    <section class="rp">
        <div class="rp-top"></div>
        <header class="rp-head">
            <div class="rp-brand">
                <img src="${state.logoSrc}" alt="">
                <div>
                    <div class="rp-brand__name">${esc(BRAND.name)}</div>
                    <div class="rp-brand__sub">${esc(BRANCH.name)} · ${esc(BRAND.tagline)}</div>
                </div>
            </div>
            <div class="rp-meta">
                <div><span>Report No.</span><b>${esc(rec.reportNo)}</b></div>
                <div><span>Date</span><b>${fmtDate(rec.date)}</b></div>
            </div>
        </header>

        <div class="rp-hero">
            <div class="rp-hero__ring r1"></div><div class="rp-hero__ring r2"></div>
            <div class="rp-hero__v">V4</div>
            <div class="rp-kicker">Personal Fitness Assessment</div>
            <h1>${esc(rec.name)}</h1>
            <div class="rp-hero__sub">${[rec.age ? `${rec.age} yrs` : '', gender, rec.profession, rec.residence, fmtMobile(rec.mobile)].filter(Boolean).map(esc).join('  ·  ')}</div>
            <div class="rp-hero__tags">
                <span class="rp-tag solid">Goal · ${esc(goal.label)}</span>
                <span class="rp-tag">${esc(ACTIVITY[rec.activity] || 'Active')}</span>
                ${rec.slot ? `<span class="rp-tag">${esc(rec.slot)} slot</span>` : ''}
                ${rec.physio === 'Required' ? '<span class="rp-tag">Physio &amp; Rehab</span>' : ''}
            </div>
        </div>

        <div class="rp-inner">
            <section class="rp-sec">
                ${reportTitle('01', 'Body Composition', 'Healthy BMI 18.5 – 24.9')}
                <div class="rp-kpis">
                    <div class="rp-kpi dark">
                        <div class="rp-kpi__l">Body Mass Index</div>
                        <div class="rp-kpi__v">${r.bmi.toFixed(1)}</div>
                        <div class="rp-kpi__n" style="color:${r.bmiColor};font-weight:700">${esc(r.bmiLabel)}</div>
                    </div>
                    <div class="rp-kpi">
                        <div class="rp-kpi__l">Body Fat (est.)</div>
                        <div class="rp-kpi__v">${r.bodyFat.toFixed(1)}<small>%</small></div>
                        <div class="rp-kpi__n">${esc(r.fatMethod)}</div>
                    </div>
                    <div class="rp-kpi">
                        <div class="rp-kpi__l">BMR</div>
                        <div class="rp-kpi__v">${num(r.bmr)}<small>kcal</small></div>
                        <div class="rp-kpi__n">Energy burned at rest</div>
                    </div>
                    <div class="rp-kpi">
                        <div class="rp-kpi__l">Maintenance</div>
                        <div class="rp-kpi__v">${num(r.tdee)}<small>kcal</small></div>
                        <div class="rp-kpi__n">Daily calories (TDEE)</div>
                    </div>
                </div>
                <div class="rp-scale">
                    <div class="rp-scale__track">
                        <div class="rp-scale__bar">${BMI_SCALE_BANDS.map(([w, c]) => `<div style="width:${w}%;background:${c}"></div>`).join('')}</div>
                        <div class="rp-scale__pin" style="left:${bmiPosition(r.bmi)}%"></div>
                    </div>
                    <div class="rp-scale__labels">
                        <div style="width:10.42%"><b>Under</b>&lt; 18.5</div>
                        <div style="width:27.08%;padding-left:6px"><b>Healthy</b>18.5 – 24.9</div>
                        <div style="width:20.83%;padding-left:6px"><b>Overweight</b>25 – 29.9</div>
                        <div style="width:41.67%;padding-left:6px"><b>Obese</b>30 +</div>
                    </div>
                </div>
            </section>

            <div class="rp-two">
                <section class="rp-sec">
                    ${reportTitle('02', 'Profile &amp; Targets')}
                    <div class="rp-list">
                        ${reportRow('Current weight · height', `${rec.weight} kg · ${rec.height} cm`)}
                        ${rec.waist ? reportRow('Waist · waist-to-height', `${rec.waist} cm · ${r.whtr.toFixed(2)}`) : reportRow('Ideal weight (BMI 22)', `${r.ideal} kg`)}
                        ${reportRow('Healthy weight range', `${r.healthyMin} – ${r.healthyMax} kg`)}
                        ${reportRow('Target weight', `${r.target} kg`)}
                        ${reportRow('Change required', changeTxt)}
                        ${reportRow('Activity level', esc(ACTIVITY[rec.activity] || '—'))}
                        ${reportRow('Health conditions', esc(conditions))}
                        ${reportRow('Physio &amp; rehab', esc(rec.physio || '—'))}
                    </div>
                </section>

                <section class="rp-sec">
                    ${reportTitle('03', 'Nutrition Blueprint')}
                    <div class="rp-fuel">
                        <div class="rp-fuel__top">
                            <div>
                                <div class="l">Daily calorie target</div>
                                <div class="v">${num(r.calories)}<small>kcal</small></div>
                            </div>
                            <div class="rp-fuel__water"><span>Water</span><b>${r.water.toFixed(1)} L</b></div>
                        </div>
                        <p>${esc(nutritionIntent(rec, r))}</p>
                    </div>
                    <div class="rp-macros">
                        ${[
                            ['Protein', m.protein, pct(kcal.p), '#1F6FB8'],
                            ['Carbohydrates', m.carbs, pct(kcal.c), '#0B1220'],
                            ['Healthy fats', m.fat, pct(kcal.f), '#9AA3B2']
                        ].map(([label, g, p, color]) => `
                        <div class="rp-mrow">
                            <b>${label}</b>
                            <div class="rp-bar"><div style="width:${p}%;background:${color}"></div></div>
                            <span>${g}<small>g</small></span><em>${p}%</em>
                        </div>`).join('')}
                    </div>
                </section>
            </div>

            <section class="rp-sec">
                ${reportTitle('04', 'Your Roadmap', `Timeline <b>${r.months} month${r.months > 1 ? 's' : ''} (${r.weeks} wks)</b> · First re-assessment <b>${fmtDate(addDays(rec.date, 28))}</b>`)}
                <div class="rp-road">
                    ${roadmap(rec, r).map(([when, head, text], i) => `
                    <div class="rp-step ${i === 2 ? 'last' : ''}">
                        <div class="rp-step__n"><i>${i + 1}</i><span>${esc(when)}</span></div>
                        <h3>${esc(head)}</h3>
                        <p>${esc(text)}</p>
                    </div>`).join('')}
                </div>
            </section>

            <section class="rp-sec">
                ${reportTitle('05', 'Recommended Plan')}
                <div class="rp-plan">
                    <div class="rp-pack">
                        <div class="rp-pack__l">Suggested membership</div>
                        <div class="rp-pack__name">${esc(rec.packageSuggest)}</div>
                        <div class="rp-pack__amt">${esc(amount)}</div>
                    </div>
                    <div class="rp-note">
                        <div class="rp-note__l">Coach's note</div>
                        <p>${esc(rec.notes || `Welcome to ${BRAND.name}, ${rec.name.split(' ')[0]}. Your numbers give us a clear starting point. Follow the roadmap, stay consistent with nutrition, and we will re-assess together every four weeks.`)}</p>
                        <div class="rp-note__by">${rec.reviewed ? `Reviewed by <b>${esc(rec.reviewed)}</b>` : `Team ${esc(BRAND.name)}`}</div>
                    </div>
                </div>
            </section>

            <section class="rp-sec">
                ${reportTitle('06', 'Daily Habits That Win')}
                <div class="rp-habits">
                    ${habits(rec, r).map(([label, value, hint]) => `
                    <div><span>${esc(label)}</span><b>${esc(value)}</b><small>${esc(hint)}</small></div>`).join('')}
                </div>
            </section>

            <div class="rp-sign">
                <div><span>Client signature</span></div>
                <div><span>Fitness consultant${rec.reviewed ? ` · ${esc(rec.reviewed)}` : ''}</span></div>
            </div>
        </div>

        <footer class="rp-foot">
            <div class="rp-foot__band">
                <div class="rp-foot__branch">
                    <div class="rp-foot__pin">${esc(BRANCH.code)}</div>
                    <div>
                        <b>${esc(BRAND.name)} · ${esc(BRANCH.name)}</b>
                        <span>${BRANCH.addressLines.map(esc).join(', ')}</span>
                    </div>
                </div>
                <div class="rp-foot__contact">
                    <b>+91 ${esc(BRANCH.phone)}</b>
                    ${esc(BRAND.website)}
                </div>
            </div>
            <div class="rp-foot__legal">
                Estimates use standard formulas (Mifflin-St Jeor, ${esc(r.fatMethod)}) and are not a medical diagnosis. Consult a doctor if you have a medical condition.
            </div>
        </footer>
    </section>`;

    fitPage();
}

// Tighten spacing when long notes / many conditions would run past the footer
function fitPage() {
    const page = $('#reportStage .rp');
    const inner = $('.rp-inner', page);
    const limit = inner.getBoundingClientRect().bottom - parseFloat(getComputedStyle(inner).paddingBottom);
    if (inner.lastElementChild.getBoundingClientRect().bottom > limit + 1) page.classList.add('compact');
}
