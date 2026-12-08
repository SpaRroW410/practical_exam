// ============================================================
// Community Medicine Examination System
// Admin — Hub and Question Bank
//
// Prints every question in one section at the chosen level, either as
// a candidate-safe question bank (no answers) or, on request, with the
// answer key included as a marking sheet. Also offers Display Testing:
// an on-screen walk-through of every question for visual QA, with its
// own independent All/Only UG/Only PG level filter (separate from the
// print level above), plus — Spotter only — a choice between browsing
// Individual slides (grouped by domain position, across all sets) or
// one whole Set at a time. See js/views/admin-preview.js for how the
// level and mode interact.
// ============================================================

const ADMIN_SECTIONS = [

    { key: "clinical",      label: "Clinical Case"  },

    { key: "epidemiology",  label: "Epidemiology"   },

    { key: "biostatistics", label: "Biostatistics"  },

    { key: "ospe",          label: "OSPE"           },

    { key: "spotter",       label: "Spotter"        }

];


// ------------------------------------------------------------
// Admin Hub
//
// One screen of tiles, sized to fit without scrolling (the previous
// single long page put Rebuild Data / UI Settings below the fold at
// 1366x768, where they were easy to miss). Each tile opens its own
// screen; those screens' "BACK TO ADMIN" buttons return here.
// ------------------------------------------------------------

const ADMIN_HUB_TILES = [

    {
        id: "adminTileBank",
        title: "Question Bank",
        text: "Print a section's questions (with or without answers) or walk through them on screen for display testing.",
        open: function(){ renderAdminQuestionBank(); }
    },

    {
        id: "adminTileBuilder",
        title: "Data Builder",
        text: "Build or edit the question bank, settings and images — from QuestionBank.xlsx or a blank start — with live preview.",
        open: function(){ renderAdminRebuild(); }
    },

    {
        id: "adminTileUI",
        title: "UI Settings",
        text: "Adjust how large exam text may grow, for this machine or projector only.",
        open: function(){ renderAdminUISettings(); }
    },

    {
        id: "adminTileTeaching",
        title: "Teaching Mode",
        text: "Walk through questions with their answers, revealed one sub-question at a time (works with a slide clicker).",
        open: function(){ renderTeaching(); }
    }

];

function renderAdminScreen() {

    appState.currentView = "admin-hub";

    renderPage(`

        <section class="home-screen">

            <div class="home-card admin-card">

                <h2>Admin</h2>

                <div class="admin-tile-grid">

                    ${ADMIN_HUB_TILES.map(function(tile){

                        return `

                            <button
                                id="${tile.id}"
                                class="admin-tile">

                                <span class="admin-tile-title">${tile.title}</span>

                                <span class="admin-tile-text">${tile.text}</span>

                            </button>

                        `;

                    }).join("")}

                </div>

                <button
                    id="adminBackToAccess"
                    class="start-button print-button admin-back-button">

                    BACK

                </button>

            </div>

        </section>

    `);

    ADMIN_HUB_TILES.forEach(function(tile){

        document.getElementById(tile.id).onclick = tile.open;

    });

    document
        .getElementById("adminBackToAccess")
        .onclick = renderPasswordScreen;

}


function renderAdminQuestionBank() {

    appState.currentView = "admin";

    renderPage(`

        <section class="home-screen">

            <div class="home-card admin-card">

                <h2>Question Bank</h2>

                <p>Print every question in a section, with or without the answer key — or walk through them on screen for display testing.</p>

                <div class="selector">

                    <label>Section</label>

                    <select id="adminSection">

                        ${ADMIN_SECTIONS.map(function(section){

                            return `<option value="${section.key}">${section.label}</option>`;

                        }).join("")}

                    </select>

                </div>

                <div class="admin-group">

                    <h3 class="admin-group-title">Display Testing</h3>

                    <div class="filter-row">

                        <div class="selector">

                            <label>Level</label>

                            <select id="adminPreviewLevel">
                                <option value="all">All (no filter)</option>
                                <option value="ug">Only UG</option>
                                <option value="pg">Only PG</option>
                            </select>

                        </div>

                        <div class="selector" id="adminSpotterModeWrap" style="display:none;">

                            <label>Mode (Spotter only)</label>

                            <select id="adminSpotterMode">
                                <option value="individual">Individual (by position/domain, across all sets)</option>
                                <option value="set">Set (one whole set, in order)</option>
                            </select>

                        </div>

                        <div class="selector" id="adminSpotterScopeWrap" style="display:none;">

                            <label>Scope (Spotter only)</label>

                            <select id="adminSpotterScope">

                                ${Object.keys(SPOTTER_PREVIEW_GROUPS).map(function(key){

                                    return `<option value="${key}">${SPOTTER_PREVIEW_GROUPS[key].label}</option>`;

                                }).join("")}

                            </select>

                        </div>

                        <div class="selector" id="adminSpotterSetNoWrap" style="display:none;">

                            <label>Set (Spotter only)</label>

                            <select id="adminSpotterSetNo"></select>

                        </div>

                    </div>

                    <button
                        id="adminDisplayTesting"
                        class="start-button print-button">

                        DISPLAY TESTING

                    </button>

                </div>

                <div class="admin-group">

                    <h3 class="admin-group-title">Print Question Bank</h3>

                    <div class="filter-row">

                        <div class="selector">

                            <label>Examination Level</label>

                            <select id="adminLevel">
                                <option value="UG">Undergraduate</option>
                                <option value="PG">Postgraduate</option>
                            </select>

                        </div>

                        <div class="selector">

                            <label>Questions Included</label>

                            <div id="adminCount">—</div>

                        </div>

                    </div>

                    <div class="home-actions">

                        <button
                            id="adminPrint"
                            class="start-button">

                            PRINT / SAVE PDF

                        </button>

                        <button
                            id="adminPrintWithAnswers"
                            class="start-button print-button">

                            PRINT WITH ANSWER KEY

                        </button>

                    </div>

                </div>

                <button
                    id="adminBackToHub"
                    class="start-button print-button admin-back-button">

                    BACK TO ADMIN

                </button>

            </div>

        </section>

    `);

    const sectionSelect = document.getElementById("adminSection");

    const levelSelect = document.getElementById("adminLevel");

    const previewLevelSelect = document.getElementById("adminPreviewLevel");

    const spotterModeWrap = document.getElementById("adminSpotterModeWrap");

    const spotterModeSelect = document.getElementById("adminSpotterMode");

    const spotterScopeWrap = document.getElementById("adminSpotterScopeWrap");

    const spotterSetNoWrap = document.getElementById("adminSpotterSetNoWrap");

    const spotterSetNoSelect = document.getElementById("adminSpotterSetNo");

    function refreshSpotterSetNoOptions() {

        const setNos = eligibleSpotterSetNumbersForLevel(previewLevelSelect.value);

        spotterSetNoSelect.innerHTML =
            setNos.length
                ? setNos.map(n => `<option value="${n}">Set ${n}</option>`).join("")
                : `<option value="">No eligible sets</option>`;

    }

    function refreshSpotterVisibility() {

        const isSpotter = sectionSelect.value === "spotter";

        const isSetMode = isSpotter && spotterModeSelect.value === "set";

        spotterModeWrap.style.display = isSpotter ? "block" : "none";

        spotterScopeWrap.style.display = isSpotter && !isSetMode ? "block" : "none";

        spotterSetNoWrap.style.display = isSetMode ? "block" : "none";

        if (isSetMode) refreshSpotterSetNoOptions();

    }

    function refreshCount() {

        document.getElementById("adminCount").textContent =

            countAdminQuestions(

                sectionSelect.value,

                levelSelect.value

            ) + " items";

        refreshSpotterVisibility();

    }

    sectionSelect.onchange = refreshCount;

    levelSelect.onchange = refreshCount;

    spotterModeSelect.onchange = refreshSpotterVisibility;

    previewLevelSelect.onchange = function(){

        if (sectionSelect.value === "spotter" && spotterModeSelect.value === "set") {

            refreshSpotterSetNoOptions();

        }

    };

    document
        .getElementById("adminPrint")
        .onclick = function(){

            printSectionBankToPDF(

                sectionSelect.value,

                levelSelect.value

            );

        };

    document
        .getElementById("adminPrintWithAnswers")
        .onclick = function(){

            printSectionBankToPDF(

                sectionSelect.value,

                levelSelect.value,

                true

            );

        };

    document
        .getElementById("adminDisplayTesting")
        .onclick = function(){

            renderAdminPreview(

                sectionSelect.value,

                {
                    level: previewLevelSelect.value,
                    spotterMode: spotterModeSelect.value,
                    spotterScope: document.getElementById("adminSpotterScope").value,
                    spotterSetNo: spotterSetNoSelect.value
                }

            );

        };

    document
        .getElementById("adminBackToHub")
        .onclick = renderAdminScreen;

    refreshCount();

}


// ------------------------------------------------------------
// How many items the current filter yields — shown before printing
// so an empty or unexpectedly small selection is obvious.
//
// Mirrors the eligibility rule used throughout the app: UG never
// sees anything marked Difficult.
// ------------------------------------------------------------

function countAdminQuestions(sectionKey, level) {

    const isUGLevel = level === "UG";

    if (sectionKey === "spotter") {

        return appData.questions.spotter.filter(

            s =>

                s.Item_Type === "Spotter_Slide" &&

                (!isUGLevel || s.Difficulty !== "Difficult")

        ).length;

    }

    return (appData.questions[sectionKey] || []).filter(

        q =>

            q.Item_Type === "Question" &&

            (!isUGLevel || q.Difficulty !== "Difficult")

    ).length;

}
