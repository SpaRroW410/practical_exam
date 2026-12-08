// ============================================================
// Community Medicine Examination System
// Access / Admin Codes
//
// Where the two codes come from, in order:
//   1. js/config.js — APP_CONFIG.ACCESS_CODE / ADMIN_CODE, when set
//      (a code written there is "pinned": it travels with the folder and
//      always wins);
//   2. this browser's localStorage, set once through the first-run setup
//      below — which is how the public sample edition ships (its
//      config.js has no codes), so nobody's real code is ever in the
//      download.
// A code found in neither place means this copy hasn't been set up yet.
//
// Setup is only offered from Admin mode (index.html?mode=admin, i.e.
// "Start Admin Mode.bat"). Exam mode (the kiosk a candidate sits at) just
// says the copy isn't set up — it never lets whoever is at the keyboard
// choose the codes.
//
// These are client-side gates, not security: anyone who can open the
// folder can read config.js or the browser's storage. They keep a casual
// candidate out of Admin; they do not protect the questions from someone
// determined. Codes saved in localStorage stay with that browser profile
// (a pendrive plugged into another PC will ask again); pin them in
// config.js to carry them with the folder.
// ============================================================


const CODES_KEY = "cme_codes";

const MIN_CODE_LENGTH = 4;


function loadStoredCodes() {

    try {

        const parsed = JSON.parse(localStorage.getItem(CODES_KEY));

        return parsed && typeof parsed === "object" ? parsed : {};

    }

    catch (error) {

        return {};

    }

}

function getAccessCode() {

    return APP_CONFIG.ACCESS_CODE || loadStoredCodes().access || null;

}

function getAdminCode() {

    return APP_CONFIG.ADMIN_CODE || loadStoredCodes().admin || null;

}

function codesAreSet() {

    return Boolean(getAccessCode() && getAdminCode());

}


// ------------------------------------------------------------
// Exam mode, copy not set up yet — no input, nothing to guess.
// ------------------------------------------------------------

function renderCodesNotSetUp() {

    appState.currentView = "codes-not-set";

    renderPage(`

        <section class="home-screen">

            <div class="home-card">

                <h2>Not set up yet</h2>

                <p>
                    This copy has no access codes yet. Ask the administrator to
                    open <strong>Admin Mode</strong> (<code>Start Admin Mode.bat</code>)
                    once to set them.
                </p>

            </div>

        </section>

    `);

}


// ------------------------------------------------------------
// Admin mode, first run — choose whichever codes aren't set yet.
// ------------------------------------------------------------

function renderFirstRunSetup() {

    appState.currentView = "codes-setup";

    const needAccess = !getAccessCode();

    const needAdmin = !getAdminCode();

    function field(id, label) {

        return `

            <div class="selector">

                <label>${label}</label>

                <input
                    type="password"
                    id="${id}"
                    autocomplete="new-password"
                    style="width:100%; padding:10px; box-sizing:border-box; font-size:16px;">

            </div>

        `;

    }

    renderPage(`

        <section class="home-screen">

            <div class="home-card" style="max-width: 700px;">

                <h2>First-time setup</h2>

                <p>
                    Choose the codes for this copy (at least ${MIN_CODE_LENGTH} characters).
                    The <strong>exam access code</strong> is what candidates are given;
                    the <strong>admin code</strong> opens Admin and stays with you.
                    They are saved in this browser only.
                </p>

                ${needAccess ? field("setupAccess", "Exam access code") + field("setupAccess2", "Repeat exam access code") : ""}

                ${needAdmin ? field("setupAdmin", "Admin code") + field("setupAdmin2", "Repeat admin code") : ""}

                <p id="setupError" style="color:#c0392b; display:none;"></p>

                <button id="setupSave" class="start-button">SAVE CODES</button>

            </div>

        </section>

    `);

    function value(id) {

        const el = document.getElementById(id);

        return el ? el.value : null;

    }

    function fail(message) {

        const error = document.getElementById("setupError");

        error.textContent = message;

        error.style.display = "block";

    }

    function save() {

        const access = needAccess ? value("setupAccess") : getAccessCode();

        const admin = needAdmin ? value("setupAdmin") : getAdminCode();

        if (needAccess && access !== value("setupAccess2")) return fail("The two exam access codes don't match.");

        if (needAdmin && admin !== value("setupAdmin2")) return fail("The two admin codes don't match.");

        if (access.length < MIN_CODE_LENGTH || admin.length < MIN_CODE_LENGTH) {

            return fail("Each code needs at least " + MIN_CODE_LENGTH + " characters.");

        }

        if (access === admin) return fail("The access code and the admin code must be different.");

        const stored = loadStoredCodes();

        if (needAccess) stored.access = access;

        if (needAdmin) stored.admin = admin;

        localStorage.setItem(CODES_KEY, JSON.stringify(stored));

        renderAdminScreen();

    }

    document.getElementById("setupSave").onclick = save;

    document.querySelectorAll(".home-card input").forEach(function(input){

        input.addEventListener("keydown", function(event){

            if (event.key === "Enter") save();

        });

    });

    const first = document.querySelector(".home-card input");

    if (first) first.focus();

}
