/* ==========================================================
   Constants
   BRANCH and BRAND come from core/config.js.
========================================================== */

// One domain serves every branch, and browsers share storage per domain,
// so each branch keeps its records under its own key.
const STORAGE_PREFIX = 'v4_walkin_records';

const PDF_SCALE = 2.5;    // canvas px per CSS px (≈ 240 dpi on A4)
const PDF_QUALITY = 0.94; // JPEG quality

const GOALS = Object.freeze({
    loss:    { label: 'Fat Loss',         protein: 1.8 },
    gain:    { label: 'Muscle Gain',      protein: 2.0 },
    fitness: { label: 'General Fitness',  protein: 1.6 },
    rehab:   { label: 'Rehab & Mobility', protein: 1.4 }
});

const ACTIVITY = Object.freeze({
    '1.2': 'Sedentary',
    '1.375': 'Lightly active',
    '1.55': 'Moderately active',
    '1.725': 'Very active',
    '1.9': 'Athlete'
});

const BMI_BANDS = Object.freeze([
    { max: 18.5,     label: 'Underweight', color: '#5AA9E6' },
    { max: 25,       label: 'Healthy',     color: '#2FB57A' },
    { max: 30,       label: 'Overweight',  color: '#E7A93B' },
    { max: Infinity, label: 'Obese',       color: '#E05A52' }
]);
