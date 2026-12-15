// ============================================================
// Community Medicine Examination System
// Access Screen
// Version 1.0
// ============================================================


// ------------------------------------------------------------
// Render Access Screen
// ------------------------------------------------------------

function renderPasswordScreen() {

    // A copy with no codes yet (the public sample's first launch) must not
    // present a gate nothing can pass — see js/codes.js.
    if (!codesAreSet()) {

        renderCodesNotSetUp();

        return;

    }

    appState.currentView = "password";

    renderPage(`

        <section class="home-screen">

            <div class="home-card">

                <h2>Restricted Access</h2>

                <p>Enter the access code to continue.</p>

                <div class="selector">

                    <label>Access Code</label>

                    <input
                        type="password"
                        id="accessCode"
                        autocomplete="off"
                        style="width:100%; padding:10px; box-sizing:border-box; font-size:16px;">

                </div>

                <p
                    id="accessError"
                    style="color:#c0392b; display:none;">

                    Incorrect code. Please try again.

                </p>

                <button
                    id="accessSubmit"
                    class="start-button">

                    ENTER

                </button>

            </div>

        </section>

    `);

    const input = document.getElementById("accessCode");

    const button = document.getElementById("accessSubmit");

    const error = document.getElementById("accessError");

    function attemptAccess() {

        if (input.value === getAccessCode()) {

            const saved = loadResumeState();

            if (saved) {

                renderResumePrompt(saved);

            }

            else {

                renderHome();

            }

        }

        else {

            error.style.display = "block";

            input.value = "";

            input.focus();

        }

    }

    button.onclick = attemptAccess;

    input.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            attemptAccess();

        }

    });

    input.focus();

}


// ------------------------------------------------------------
// Admin Login (question bank — separate code from the access code)
// ------------------------------------------------------------

function renderAdminLogin() {

    // First run of a copy with no codes: Admin mode is where they get set.
    if (!codesAreSet()) {

        renderFirstRunSetup();

        return;

    }

    appState.currentView = "adminLogin";

    renderPage(`

        <section class="home-screen">

            <div class="home-card">

                <h2>Admin Access</h2>

                <p>Enter the admin code to open the question bank.</p>

                <div class="selector">

                    <label>Admin Code</label>

                    <input
                        type="password"
                        id="adminCode"
                        autocomplete="off"
                        style="width:100%; padding:10px; box-sizing:border-box; font-size:16px;">

                </div>

                <p
                    id="adminError"
                    style="color:#c0392b; display:none;">

                    Incorrect code. Please try again.

                </p>

                <div class="home-actions">

                    <button
                        id="adminBack"
                        class="start-button print-button">

                        BACK

                    </button>

                    <button
                        id="adminSubmit"
                        class="start-button">

                        ENTER

                    </button>

                </div>

            </div>

        </section>

    `);

    const input = document.getElementById("adminCode");

    const error = document.getElementById("adminError");

    function attemptAdmin() {

        if (input.value === getAdminCode()) {

            renderAdminScreen();

        }

        else {

            error.style.display = "block";

            input.value = "";

            input.focus();

        }

    }

    document.getElementById("adminSubmit").onclick = attemptAdmin;

    document.getElementById("adminBack").onclick = renderPasswordScreen;

    input.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            attemptAdmin();

        }

    });

    input.focus();

}
