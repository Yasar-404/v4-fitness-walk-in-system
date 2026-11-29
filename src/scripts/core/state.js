/* ==========================================================
   Shared UI state (the only mutable module-level data)
========================================================== */

const state = {
    editing: null,        // record being edited (keeps its id + report no.)
    activeRecord: null,   // record shown in the preview
    pdfCache: null,       // { id, stamp, promise } for the active record's PDF
    logoSrc: './assets/logo.png'
};
