'use strict';

/*
 * Script load order for the app bundle (also used by the tests).
 * Files share one scope inside the bundle, so a file may only use
 * names defined by files listed above it (functions are hoisted).
 */
const SCRIPT_ORDER = [
    'core/config.js',
    'core/constants.js',
    'core/state.js',
    'core/utils.js',
    'core/calculations.js',
    'data/records.js',
    'report/content.js',
    'report/template.js',
    'report/export.js',
    'ui/toast.js',
    'ui/form.js',
    'ui/snapshot.js',
    'ui/preview.js',
    'ui/records.js',
    'main.js'
];

module.exports = { SCRIPT_ORDER };
