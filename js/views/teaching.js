// ============================================================
// Community Medicine Examination System
// Teaching Mode
//
// Teacher-led walk-through of the question bank WITH answers, reached
// from the Admin hub. Pick a section, level and starting question (or
// Spotter set); then Next (button, Right Arrow, Page Down — a slide
// clicker works unchanged, since js/navigation.js's keydown listener
// just clicks #nextButton/#previousButton) reveals each sub-question's
// answer in turn and, once all are shown, moves to the next question.
// Previous undoes a reveal, then steps back (landing on the previous
// question fully revealed).
//
// Deliberately NOT an exam: no timers, no exclusion log, no crash-
// resume state, and no Exit/Home/Pause widgets (appState.currentView
// "teaching" is not in js/ui.js's EXAM_SECTION_VIEWS). The "b" black
// screen still works (js/navigation.js gates it on this view too).
//
// Rendering reuses js/views/admin-preview.js's buildWrittenPreviewHTML()
// / buildSpotterPreviewHTML() with { answers: true } and the same
// fitting pass the real exam uses; each reveal re-fits (see
// fitTeachingScreen) because question + answers do not fit at exam size.
// ============================================================

let teachingSectionKey = "clinical";

let teachingLevel = "UG";

let teachingItems = [];

let teachingIndex = 0;

let teachingRevealed = 0;


// ------------------------------------------------------------
// Picker
// ------------------------------------------------------------

function teachingWrittenItems(sectionKey, level) {

    const filter = level === "UG" ? "ug" : "all";

    return (appData.questions[sectionKey] || [])

        .filter(row => row.Item_Type === "Question")

        .filter(row => difficultyPassesLevel(row.Difficulty, filter))

        .sort((a, b) => Number(a.Question_No) - Number(b.Question_No));

}

// Same slide sequence the real exam uses for this level
// (settings UG_Spotter_Slides / PG_Spotter_Slides, as spotter.js's
// loadSpotterSlides()), for one chosen Set.
function teachingSpotterItems(setNo, level) {

    const sequence = String(
        level === "PG"
            ? appData.settings.PG_Spotter_Slides
            : appData.settings.UG_Spotter_Slides
    ).split(",").map(x => Number(x.trim()));

    const setSlides = appData.questions.spotter.filter(
        row => row.Item_Type === "Spotter_Slide" &&
            spotterSetNumberOfRow(row) === Number(setNo)
    );

    const items = [];

    sequence.forEach(function(position){

        const slide = setSlides.find(s => spotterPositionOfRow(s) === position);

        if (slide) items.push(slide);

    });

    return items;

}

function renderTeaching() {

    appState.currentView = "teaching-picker";

    renderPage(`

        <section class="home-screen">

            <div class="home-card admin-card" style="max-width: 700px;">

                <h2>Teaching Mode</h2>

                <p>Walk through a question with its answers, revealed one sub-question at a time.</p>

                <div class="selector-grid">

                    <div class="selector">

                        <label>Section</label>

                        <select id="teachSection">

                            ${ADMIN_SECTIONS.map(function(section){

                                return `<option value="${section.key}" ${section.key === teachingSectionKey ? "selected" : ""}>${section.label}</option>`;

                            }).join("")}

                        </select>

                    </div>

                    <div class="selector">

                        <label>Level</label>

                        <select id="teachLevel">
                            <option value="UG" ${teachingLevel === "UG" ? "selected" : ""}>Undergraduate</option>
                            <option value="PG" ${teachingLevel === "PG" ? "selected" : ""}>Postgraduate</option>
                        </select>

                    </div>

                    <div class="selector">

                        <label id="teachStartLabel">Start at</label>

                        <select id="teachStart"></select>

                    </div>

                </div>

                <div class="home-actions">

                    <button id="teachBack" class="start-button print-button">BACK TO ADMIN</button>

                    <button id="teachStartBtn" class="start-button">START</button>

                </div>

            </div>

        </section>

    `);

    const sectionSelect = document.getElementById("teachSection");

    const levelSelect = document.getElementById("teachLevel");

    const startSelect = document.getElementById("teachStart");

    function refreshStartOptions() {

        const isSpotter = sectionSelect.value === "spotter";

        document.getElementById("teachStartLabel").textContent =
            isSpotter ? "Spotter Set" : "Start at question";

        if (isSpotter) {

            startSelect.innerHTML =
                eligibleSpotterSetNumbersForLevel(levelSelect.value === "UG" ? "ug" : "all")
                    .map(n => `<option value="${n}">Set ${n}</option>`)
                    .join("");

        }

        else {

            startSelect.innerHTML =
                teachingWrittenItems(sectionSelect.value, levelSelect.value)
                    .map(row => `<option value="${row.Question_No}">Question ${row.Question_No}</option>`)
                    .join("");

        }

    }

    sectionSelect.onchange = refreshStartOptions;

    levelSelect.onchange = refreshStartOptions;

    refreshStartOptions();

    document.getElementById("teachBack").onclick = renderAdminScreen;

    document.getElementById("teachStartBtn").onclick = function(){

        teachingSectionKey = sectionSelect.value;

        teachingLevel = levelSelect.value;

        if (teachingSectionKey === "spotter") {

            teachingItems = teachingSpotterItems(startSelect.value, teachingLevel);

            teachingIndex = 0;

        }

        else {

            teachingItems = teachingWrittenItems(teachingSectionKey, teachingLevel);

            const at = teachingItems.findIndex(
                row => String(row.Question_No) === String(startSelect.value)
            );

            teachingIndex = at === -1 ? 0 : at;

        }

        if (teachingItems.length === 0) {

            alert("Nothing to teach for that selection.");

            return;

        }

        showTeachingItem(false);

    };

}


// ------------------------------------------------------------
// Viewer
// ------------------------------------------------------------

function teachingAnswerCount() {

    return document.querySelectorAll(".teach-answer").length;

}

function showTeachingItem(revealAll) {

    appState.currentView = "teaching";

    const row = teachingItems[teachingIndex];

    const isSpotter = teachingSectionKey === "spotter";

    const level = teachingLevel.toLowerCase();

    const positionLabel = isSpotter
        ? row.Set_No + " — " + row.Spotter_No
        : "Question " + row.Question_No;

    const html = isSpotter
        ? buildSpotterPreviewHTML(row, level, { answers: true })
        : buildWrittenPreviewHTML(row, teachingSectionKey, level, { answers: true });

    renderPage(`

        <section class="exam-screen">

            <div class="admin-preview-toolbar">

                <div class="admin-preview-position">
                    <strong>${escapeAdminPreviewHtml(positionLabel)}</strong>
                    (${teachingIndex + 1} of ${teachingItems.length})
                    &mdash; ${teachingLevel} &mdash;
                    <span id="teachProgress"></span>
                </div>

                <button id="teachList" class="start-button print-button">BACK TO LIST</button>

            </div>

            ${html}

            ${renderNavigationButtons(true, true)}

        </section>

    `);

    document.getElementById("teachList").onclick = renderTeaching;

    teachingRevealed = revealAll ? teachingAnswerCount() : 0;

    applyTeachingReveal();

    document.getElementById("previousButton").onclick = teachingPrevious;

    document.getElementById("nextButton").onclick = teachingNext;

    fitTeachingScreen();

}

// Same fitting pass the real exam screens use. With no answer showing
// it is exactly the exam's own sizing; once any answer is revealed the
// screen holds far more text than an exam screen ever does, so the
// floor drops (fitMinTextSize, js/ui.js) and the text re-fits smaller.
function fitTeachingScreen() {

    fitMinTextSize = teachingRevealed > 0 ? 14 : null;

    try {

        if (teachingSectionKey === "spotter") {

            fitQuestionLayout(

                null,

                document.querySelector(".spotter-layout .question-subquestions"),

                getUISetting("spotterSubQuestionMax")

            );

        }

        else {

            fitTwoBandLayout(!!document.querySelector(".question-image"));

        }

    }

    finally {

        fitMinTextSize = null;

    }

    if (teachingRevealed > 0) shrinkTeachingOverflow();

}

// The shared fit pass judges overflow by the whole .exam-screen, so
// answers can still spill a little past their own band into the
// Previous/Next bar's slack. Walk the text down a pixel at a time until
// each band (the image band and the sub-question band) holds its own
// content.
function shrinkTeachingOverflow() {

    document.querySelectorAll(
        ".exam-screen .question-top, .exam-screen .question-subquestions"
    ).forEach(function(band){

        const targets = band.querySelectorAll(".scenario, .question");

        for (let guard = 0; guard < 60 && band.scrollHeight > band.clientHeight + 2; guard++) {

            let shrunk = false;

            targets.forEach(function(t){

                const size = parseFloat(getComputedStyle(t).fontSize);

                if (size > 12) {

                    t.style.fontSize = (size - 1) + "px";

                    shrunk = true;

                }

            });

            if (!shrunk) break;

        }

    });

}

// Shows the first teachingRevealed answers, hides the rest, and keeps
// the progress text and Previous/Next enabled states in step.
function applyTeachingReveal() {

    const total = teachingAnswerCount();

    document.querySelectorAll(".teach-answer").forEach(function(el, i){

        el.classList.toggle("revealed", i < teachingRevealed);

    });

    document.getElementById("teachProgress").textContent =
        total === 0 ? "no answers on file" : "answers " + teachingRevealed + " of " + total;

    document.getElementById("previousButton").disabled =
        teachingIndex === 0 && teachingRevealed === 0;

    document.getElementById("nextButton").disabled =
        teachingIndex === teachingItems.length - 1 && teachingRevealed >= total;

}

function teachingNext() {

    if (teachingRevealed < teachingAnswerCount()) {

        teachingRevealed++;

        applyTeachingReveal();

        fitTeachingScreen();

        return;

    }

    if (teachingIndex < teachingItems.length - 1) {

        teachingIndex++;

        showTeachingItem(false);

    }

}

function teachingPrevious() {

    if (teachingRevealed > 0) {

        teachingRevealed--;

        applyTeachingReveal();

        fitTeachingScreen();

        return;

    }

    if (teachingIndex > 0) {

        teachingIndex--;

        showTeachingItem(true);

    }

}
