'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load-app');

const app = loadApp();
const base = { age: 32, gender: 'male', goal: 'loss', activity: '1.375', waist: 0 };

test('returns null until weight and height are entered', () => {
    assert.equal(app.calculate({ ...base, weight: 0, height: 172 }), null);
    assert.equal(app.calculate({ ...base, weight: 80, height: 0 }), null);
});

test('BMI, BMR (Mifflin-St Jeor) and TDEE', () => {
    const r = app.calculate({ ...base, weight: 86.4, height: 172 });
    assert.equal(r.bmi, 29.2);
    assert.equal(r.bmiLabel, 'Overweight');
    assert.equal(r.bmr, 1784);   // 10×86.4 + 6.25×172 − 5×32 + 5
    assert.equal(r.tdee, 2453);  // 1784 × 1.375
});

test('BMI bands use the standard cut-offs', () => {
    const at = (bmi) => app.calculate({ ...base, height: 100, weight: bmi }).bmiLabel;
    assert.equal(at(18.4), 'Underweight');
    assert.equal(at(18.5), 'Healthy');
    assert.equal(at(24.9), 'Healthy');
    assert.equal(at(25), 'Overweight');
    assert.equal(at(30), 'Obese');
});

test('fat loss: 500 kcal deficit toward BMI 22, about 0.45 kg a week', () => {
    const r = app.calculate({ ...base, weight: 86.4, height: 172 });
    assert.equal(r.calories, 1950);
    assert.equal(r.target, 65);
    assert.equal(r.change, -21.5);
    assert.equal(r.pace, 0.45);
    assert.equal(r.weeks, 47);
    assert.equal(r.months, 11);
});

test('fat loss never goes below the safe calorie floor', () => {
    const r = app.calculate({ ...base, gender: 'female', age: 60, weight: 50, height: 150, activity: '1.2' });
    assert.ok(r.calories >= 1200, `got ${r.calories}`);
});

test('muscle gain: 300 kcal surplus', () => {
    const r = app.calculate({ ...base, goal: 'gain', age: 26, weight: 65, height: 180, activity: '1.55' });
    assert.equal(r.calories, Math.round((r.tdee + 300) / 10) * 10); // rounded to 10 kcal
    assert.equal(r.target, 71.5);
    assert.ok(r.change > 0);
});

test('general fitness at a healthy weight keeps maintenance and a 12-week plan', () => {
    const r = app.calculate({ ...base, goal: 'fitness', weight: 70, height: 175 });
    assert.ok(Math.abs(r.calories - r.tdee) <= 5, `${r.calories} vs ${r.tdee}`);
    assert.match(app.nutritionIntent({ goal: 'fitness' }, r), /Eat at maintenance/);
    assert.equal(r.change, 0);
    assert.equal(r.weeks, 12);
});

test('body fat uses waist (RFM) when given, otherwise BMI (Deurenberg)', () => {
    const withWaist = app.calculate({ ...base, weight: 86.4, height: 172, waist: 96 });
    const withoutWaist = app.calculate({ ...base, weight: 86.4, height: 172 });
    assert.match(withWaist.fatMethod, /Relative Fat Mass/);
    assert.match(withoutWaist.fatMethod, /Deurenberg/);
    assert.equal(withWaist.whtr, 0.56);
    assert.ok(withWaist.bodyFat >= 4 && withWaist.bodyFat <= 60);
});

test('macros add up to the calorie target (within rounding)', () => {
    const r = app.calculate({ ...base, weight: 86.4, height: 172 });
    const { protein, carbs, fat } = r.macros;
    const total = protein * 4 + carbs * 4 + fat * 9;
    assert.ok(Math.abs(total - r.calories) <= 15, `macros ${total} vs ${r.calories}`);
});

test('water is between 2 and 5 litres', () => {
    assert.equal(app.calculate({ ...base, weight: 40, height: 150 }).water, 2);
    assert.equal(app.calculate({ ...base, weight: 200, height: 190, activity: '1.9' }).water, 5);
});

test('BMI scale position is clamped to 0–100%', () => {
    assert.equal(app.bmiPosition(10), 0);
    assert.equal(app.bmiPosition(28), 50);
    assert.equal(app.bmiPosition(60), 100);
});

test('rounded values have no float artefacts', () => {
    const r = app.calculate({ ...base, weight: 86.4, height: 172, waist: 96 });
    for (const key of ['bmi', 'bodyFat', 'healthyMin', 'healthyMax', 'target', 'pace', 'whtr', 'water']) {
        assert.ok(String(r[key]).length <= 6, `${key} = ${r[key]}`);
    }
});

test('roadmap and habits cover every goal', () => {
    for (const goal of ['loss', 'gain', 'fitness', 'rehab']) {
        const rec = { ...base, goal, date: '2026-11-29', weight: 80, height: 175 };
        const r = app.calculate(rec);
        assert.equal(app.roadmap(rec, r).length, 3, goal);
        assert.equal(app.habits(rec, r).length, 6, goal);
    }
});
