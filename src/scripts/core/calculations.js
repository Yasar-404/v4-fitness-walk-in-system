/* ==========================================================
   Health calculations (pure — no DOM, unit-tested)
   BMR: Mifflin-St Jeor · Body fat: Relative Fat Mass (waist)
   or Deurenberg (BMI) · Energy: 7700 kcal per kg
========================================================== */

function calculate(input) {
    const { weight: w, height: h, age, gender, goal, activity, waist } = input;
    if (!(w > 0) || !(h > 0)) return null;

    const hm = h / 100;
    const bmi = w / (hm * hm);
    const band = BMI_BANDS.find((b) => bmi < b.max);
    const a = age > 0 ? age : 30;

    // Energy
    const sexConst = gender === 'male' ? 5 : gender === 'female' ? -161 : -78;
    const bmr = Math.round(10 * w + 6.25 * h - 5 * a + sexConst);
    const tdee = Math.round(bmr * (Number(activity) || 1.375));

    // Body fat
    let bodyFat;
    let fatMethod;
    if (waist > 0) {
        const base = gender === 'male' ? 64 : gender === 'female' ? 76 : 70;
        bodyFat = base - 20 * (h / waist);
        fatMethod = 'Relative Fat Mass (waist)';
    } else {
        const sex = gender === 'male' ? 1 : gender === 'female' ? 0 : 0.5;
        bodyFat = 1.2 * bmi + 0.23 * a - 10.8 * sex - 5.4;
        fatMethod = 'Deurenberg (BMI)';
    }
    bodyFat = clamp(bodyFat, 4, 60);

    // Weight targets (BMI 18.5 – 24.9, ideal 22)
    const healthyMin = 18.5 * hm * hm;
    const healthyMax = 24.9 * hm * hm;
    const ideal = 22 * hm * hm;

    let target = w;
    if (goal === 'loss') target = w > ideal ? ideal : w;
    else if (goal === 'gain') target = w < ideal ? ideal : w + (gender === 'female' ? 2 : 3);
    else if (w > healthyMax) target = healthyMax;
    else if (w < healthyMin) target = healthyMin;
    target = round(target, 0.5);

    // Daily calories, never below a safe floor
    const floor = gender === 'male' ? 1500 : gender === 'female' ? 1200 : 1350;
    let calories;
    if (goal === 'loss') calories = Math.max(floor, tdee - Math.min(500, tdee * 0.25));
    else if (goal === 'gain') calories = tdee + 300;
    else if (target < w) calories = Math.max(floor, tdee - 300);
    else if (target > w) calories = tdee + 250;
    else calories = tdee;
    calories = round(calories, 10);

    // Pace (kg/week) and timeline; a 12-week program when no weight change is needed
    const change = target - w;
    const pace = Math.abs(tdee - calories) * 7 / 7700;
    let weeks = 12;
    if (Math.abs(change) >= 0.5 && pace > 0.05) {
        weeks = Math.ceil(Math.abs(change) / (goal === 'gain' ? Math.min(pace, 0.3) : pace));
    }
    weeks = Math.max(4, weeks);
    const months = Math.max(1, Math.round(weeks / 4.345));

    // Macros: protein on goal weight when overweight, 25% fat, the rest carbs
    const refWeight = w > healthyMax ? Math.max(target, healthyMax) : w;
    const protein = Math.round(refWeight * GOALS[goal].protein);
    const fat = Math.round(calories * 0.25 / 9);
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
    const water = clamp(round(w * 0.035 + (Number(activity) >= 1.55 ? 0.5 : 0), 0.1), 2, 5);

    return {
        bmi: round(bmi, 0.1),
        bmiLabel: band.label,
        bmiColor: band.color,
        bmr, tdee, calories,
        bodyFat: round(bodyFat, 0.1),
        fatMethod,
        whtr: waist > 0 ? round(waist / h, 0.01) : null,
        healthyMin: round(healthyMin, 0.5),
        healthyMax: round(healthyMax, 0.5),
        ideal: round(ideal, 0.5),
        target,
        change: round(change, 0.5),
        pace: round(pace, 0.05),
        weeks, months,
        macros: { protein, carbs, fat },
        water
    };
}

// Position on the BMI 16 → 40 scale, in %
const bmiPosition = (bmi) => clamp((bmi - 16) / 24, 0, 1) * 100;
