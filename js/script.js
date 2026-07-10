'use strict';

// ==========================================================
// Configuration
// ==========================================================

const STORAGE_KEY = 'v4_clients_v1';

const PDF_CONFIG = {
    pageFormat: 'a4',
    orientation: 'portrait',
    imageType: 'JPEG',
    imageQuality: 1,
    canvasScale: 2
};

// ==========================================================
// DOM Helpers
// ==========================================================

const $ = (id) => document.getElementById(id);
const $$ = (selector) => document.querySelectorAll(selector);

// ==========================================================
// DOM Elements
// ==========================================================

const elements = {
    form: $('clientForm'),
    historyBtn: $('historyBtn'),
    historyList: $('historyList'),
    clearAll: $('clearAll'),
    calculate: $('calcBtn'),
    preview: $('previewBtn'),
    download: $('downloadBtn'),
    siteLogo: $('siteLogo'),
    printLogo: $('printLogo'),
    printArea: $('printArea'),
    printContainer: $('printContainer')
};

// ==========================================================
// Utility Functions
// ==========================================================

function getValue(id){
    return $(id).value.trim();
}

function setText(id,value){
    $(id).textContent = value;
}

function showToast(message){
    console.log(message);
    // Toast UI will be added later
}

function generateId(){
    return `client_${Date.now()}`;
}

// ==========================================================
// Logo
// ==========================================================

let logoDataUrl = '';

async function loadDefaultLogo(){
    try{
        const response = await fetch(elements.siteLogo.src);
        const blob = await response.blob();
        logoDataUrl = await blobToDataURL(blob);
        elements.printLogo.src = logoDataUrl;
    }

    catch(error){
        console.warn(error);
        logoDataUrl='';
    }
}

function blobToDataURL(blob){
    return new Promise((resolve,reject)=>{
        const reader = new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;
        reader.readAsDataURL(blob);
    });
}

// ==========================================================
// Local Storage
// ==========================================================

function getClients(){
    return JSON.parse(
        localStorage.getItem(STORAGE_KEY)
        || '[]'
    );
}

function saveClients(clients){
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(clients)
    );
}

// ==========================================================
// History
// ==========================================================

function addClient(client){
    const clients = getClients();
    const index = clients.findIndex(
        item=>item.id===client.id
    );

    if(index>-1){
        clients[index]=client;
    }

    else{
        clients.unshift(client);
    }

    saveClients(clients);
    renderHistory();
}

function deleteClient(id){
}

function openClient(id){
}

function renderHistory(){
}

// ==========================================================
// BMI
// ==========================================================

function calculateBMI(weight, heightCm) {
    if (!weight || !heightCm) {
        return 0;
    }

    const heightM = heightCm / 100;
    return weight / (heightM * heightM);
}

function getBMICategory(bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
}

// ==========================================================
// BMR
// ==========================================================

function calculateBMR(weight, height, age, gender) {
    if (gender === 'male') {
        return Math.round(
            (10 * weight)
            + (6.25 * height)
            - (5 * age)
            + 5
        );
    }

    if (gender === 'female') {
        return Math.round(
            (10 * weight)
            + (6.25 * height)
            - (5 * age)
            - 161
        );
    }

    return Math.round(
        (10 * weight)
        + (6.25 * height)
        - (5 * age)
    );
}

// ==========================================================
// TDEE
// ==========================================================

function calculateTDEE(bmr, activity) {
    return Math.round(
        bmr * Number(activity)
    );
}

// ==========================================================
// Target Weight
// ==========================================================

function calculateTargetWeight(heightCm) {
    const bmi = 22;
    const height = heightCm / 100;

    return Number(
        (bmi * height * height)
            .toFixed(1)
    );
}

// ==========================================================
// Calories
// ==========================================================

function calculateTargetCalories(goal, tdee) {
    if (goal === 'gain') {
        return tdee + 500;
    }
    return tdee - 500;

}

// ==========================================================
// Duration
// ==========================================================

function estimateDuration(current, target) {
    const difference =
        Math.abs(current - target);
    const weeklyRate =
        500 * 7 / 7700;
    const months =
        difference
        / weeklyRate
        / 4.345;
    return Math.max(
        1,
        Math.round(months)
    );
}

// ==========================================================
// Client Health Summary
// ==========================================================

function buildHealthSummary(client) {
    const bmi = calculateBMI(
        client.weight,
        client.height
    );

    const bmr = calculateBMR(
        client.weight,
        client.height,
        client.age,
        client.gender
    );

    const tdee = calculateTDEE(
        bmr,
        client.activity
    );

    const targetWeight =
        calculateTargetWeight(
            client.height
        );

    return {
        bmi: Number(bmi.toFixed(1)),
        bmiCategory: getBMICategory(bmi),
        bmr,
        tdee,
        targetWeight,
        targetCalories:

            calculateTargetCalories(
                client.goal,
                tdee
            ),

        duration:
            estimateDuration(
                client.weight,
                targetWeight
            )
    };
}

// ==========================================================
// Form
// ==========================================================

function getFormData() {

    return {
        id: generateId(),
        name: getValue('name'),
        date: getValue('date'),
        mobile: getValue('mobile'),
        residence: getValue('residence'),
        profession: $('profession').value,
        followStatus: $('followStatus').value,
        weight: Number(getValue('weight')),
        height: Number(getValue('height')),
        age: Number(getValue('age')),
        gender: $('gender').value,
        goal: $('goal').value,
        activity: Number($('activity').value),
        health: getValue('health'),
        reviewed: getValue('reviewed'),
        packageSuggest: $('packageSuggest').value,
        packageAmount: getValue('packageAmount'),
        notes: getValue('notes')
    };

}

// ==========================================================
// Summary
// ==========================================================

function updateSummary(summary){

    setText(
        'outBMI',
        `${summary.bmi} (${summary.bmiCategory})`
    );

    setText(
        'outBMR',
        `${summary.bmr} kcal/day`
    );

    setText(
        'outTDEE',
        `${summary.tdee} kcal/day`
    );

}

// ==========================================================
// Save Client
// ==========================================================

function saveCurrentClient(){
    const client = getFormData();
    const summary = buildHealthSummary(client);
    Object.assign(client, summary);
    addClient(client);
    updateSummary(summary);
    populatePrint(client);
    showToast('Client saved successfully.');
}

// ==========================================================
// Preview
// ==========================================================

function handlePreview(){
    const clients = getClients();
    if(!clients.length){
        showToast('No client found.');
        return;
    }
    previewPdf();
}

// ==========================================================
// Download
// ==========================================================

async function handleDownload(){
    const clients = getClients();
    if(!clients.length){
        showToast('No client found.');
        return;
    }
    await downloadPdf();
}

// ==========================================================
// Events
// ==========================================================

function registerEvents(){
    elements.calculate.addEventListener(
        'click',
        saveCurrentClient
    );

    elements.preview.addEventListener(
        'click',
        handlePreview
    );

    elements.download.addEventListener(
        'click',
        handleDownload
    );

    elements.clearAll.addEventListener(
        'click',
        clearAll
    );
}

// ==========================================================
// App
// ==========================================================

async function init(){
    await loadDefaultLogo();
    renderHistory();
    registerEvents();
}

document.addEventListener(
    'DOMContentLoaded',
    init
);

