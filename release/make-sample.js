#!/usr/bin/env node
// ============================================================
// Community Medicine Examination System
// Sample Edition Builder
//
//   node release/make-sample.js            build dist/ folder + zip
//   node release/make-sample.js --check    report the slice and the state of
//                                          every image, write nothing
//   (options: --manifest <file>  use another manifest;  --out <dir>  write
//    there instead of dist/)
//
// Builds the small public download from this repository: the app code,
// a slice of the real question bank (see release/sample-manifest.json),
// only the images that slice uses, and a CREDITS.md. No dependencies —
// the zip is written by hand with Node's own zlib.
//
// What deliberately does NOT go into the sample:
//   - the access/admin codes (js/config.js is rewritten with null codes,
//     so the first Admin launch asks the new owner to set their own);
//   - the exclusion list ("previously used" questions) — an empty one
//     ships instead;
//   - any image the slice doesn't use, the full bank, docs/, tools/build.R
//     and developer scripts.
//
// Every image in the slice is in one of three states:
//   credited     "credits" in release/sample-manifest.json has its source and
//                licence ("<section>/<file>": "..."): it ships as is.
//   placeholder  listed in "placeholders" (with the reason): the original is
//                NOT shipped; a neutral "Add image for context" picture takes
//                its place, and "rowOverrides" can rewrite that station's
//                question text so it still makes sense.
//   unresolved   neither: the build refuses to run, so nothing third-party
//                with an unknown source can go public by accident.
// Wikimedia CC-BY / CC-BY-SA images need attribution, and AI-generated
// images have their own terms, hence the credit requirement.
// ============================================================

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

function option(name) {

    const at = process.argv.indexOf(name);

    return at === -1 ? null : process.argv[at + 1];

}

const DIST = path.resolve(option("--out") || path.join(ROOT, "dist"));

const manifest = JSON.parse(
    fs.readFileSync(option("--manifest") || path.join(__dirname, "sample-manifest.json"), "utf8")
);

const checkOnly = process.argv.includes("--check");

const WRITTEN = ["clinical", "epidemiology", "biostatistics", "ospe"];

function fail(message) {

    console.error("\nSAMPLE BUILD STOPPED: " + message);

    process.exit(1);

}

function readJSON(rel) {

    return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

}

function setNumber(row) {

    return Number(String(row.Set_No).replace(/[^\d]/g, ""));

}


// ------------------------------------------------------------
// 1. The slice of the bank
// ------------------------------------------------------------

const fullQuestions = JSON.parse(JSON.stringify(readJSON("data/questions.json")));

const questions = {};

WRITTEN.forEach(function(section){

    const rows = fullQuestions[section];

    const headers = rows.filter(r => r.Item_Type === "Section_Header");

    const picked = rows
        .filter(r => r.Item_Type === "Question")
        .sort((a, b) => Number(a.Question_No) - Number(b.Question_No))
        .slice(0, manifest.questionsPerSection);

    questions[section] = headers.concat(picked);

});

questions.spotter = fullQuestions.spotter.filter(
    r => manifest.spotterSets.indexOf(setNumber(r)) !== -1
);

const settings = readJSON("data/settings.json");

settings.Institution = null;

settings.Version = manifest.version;


// ------------------------------------------------------------
// 2. Images + credits (the guard)
// ------------------------------------------------------------

const images = []; // { key, section, file, ids[], credit, placeholder }

const placeholders = manifest.placeholders || {};

const rowOverrides = manifest.rowOverrides || {};

const PLACEHOLDER_FILE = "placeholder.svg";

const PLACEHOLDER_CREDIT = "Placeholder picture (no third-party content). Add your own image.";

Object.keys(questions).forEach(function(section){

    questions[section].forEach(function(row){

        if (!row.Image_File) return;

        const key = section + "/" + row.Image_File;

        const id = row.Question_ID || row.Spotter_ID;

        let entry = images.find(i => i.key === key);

        if (!entry) {

            entry = {
                key, section, file: row.Image_File, ids: [], credit: null,
                placeholder: Object.prototype.hasOwnProperty.call(placeholders, key)
            };

            images.push(entry);

        }

        entry.ids.push(id);

        const credit = (row.Image_Credit || manifest.credits[key] || "").trim();

        if (credit) entry.credit = credit;

        if (entry.placeholder) {

            // The original never reaches the sample: point the row at the
            // placeholder and apply any rewritten station text.
            row.Image_File = PLACEHOLDER_FILE;

            row.Image_Credit = PLACEHOLDER_CREDIT;

            Object.assign(row, rowOverrides[id] || {});

        } else if (credit) {

            row.Image_Credit = credit;

        }

    });

});

const credited = images.filter(i => !i.placeholder && i.credit);

const placeheld = images.filter(i => i.placeholder);

const missingFiles = images.filter(
    i => !i.placeholder && !fs.existsSync(path.join(ROOT, "images", i.section, i.file))
);

const missingCredits = images.filter(i => !i.placeholder && !i.credit);

const staleCredits = Object.keys(manifest.credits).filter(
    key => !images.some(i => i.key === key)
);

const stalePlaceholders = Object.keys(placeholders).filter(
    key => !images.some(i => i.key === key)
);

const staleOverrides = Object.keys(rowOverrides).filter(
    id => !images.some(i => i.placeholder && i.ids.indexOf(id) !== -1)
);

console.log("Sample slice:");

WRITTEN.forEach(function(section){

    console.log("  " + section + ": " +
        questions[section].filter(r => r.Item_Type === "Question").length + " question(s)");

});

console.log("  spotter: sets " + manifest.spotterSets.join(", ") + " (" +
    questions.spotter.filter(r => r.Item_Type === "Spotter_Slide").length + " slides)");

console.log("  images: " + images.length + " (" + credited.length + " credited, " +
    placeheld.length + " placeholder, " + missingCredits.length + " unresolved)");

placeheld.forEach(function(i){

    console.log("    placeholder  " + i.key + "  - " + placeholders[i.key]);

});

if (staleCredits.length) {

    console.warn("\nNote: credits listed for images not in the slice (ignored): " +
        staleCredits.join(", "));

}

if (stalePlaceholders.length || staleOverrides.length) {

    fail("manifest names things that are not in the slice (typo or stale entry):\n  " +
        stalePlaceholders.concat(staleOverrides).join("\n  "));

}

placeheld.forEach(function(i){

    if (!placeholders[i.key] || typeof placeholders[i.key] !== "string") {

        fail('placeholder "' + i.key + '" needs a reason (a short string) in the manifest.');

    }

});

if (missingFiles.length) {

    fail("image file(s) referenced but not on disk:\n  " +
        missingFiles.map(i => "images/" + i.key).join("\n  "));

}

if (missingCredits.length) {

    fail(missingCredits.length + " image(s) are neither credited nor placeholders. For each, either add\n" +
        '  "<section>/<file>": "source and licence"  under "credits" in release/sample-manifest.json,\n' +
        '  or  "<section>/<file>": "why"  under "placeholders" to ship a stand-in picture:\n  ' +
        missingCredits.map(function(i){

            const note = manifest.creditsTodo && manifest.creditsTodo[i.key];

            return i.key + (note ? "\n      -> " + note : "");

        }).join("\n  "));

}

if (checkOnly) {

    console.log("\nCheck passed: every image is credited or a placeholder. Nothing written (--check).");

    process.exit(0);

}


// ------------------------------------------------------------
// 3. Assemble the file list
// ------------------------------------------------------------

const files = []; // { rel, data: Buffer }

function add(rel, data) {

    files.push({ rel: rel.split(path.sep).join("/"), data: Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8") });

}

function addFromDisk(rel) {

    add(rel, fs.readFileSync(path.join(ROOT, rel)));

}

function addDir(rel, skip) {

    fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).forEach(function(entry){

        const child = path.join(rel, entry.name);

        if (skip && skip(child)) return;

        if (entry.isDirectory()) addDir(child, skip);

        else addFromDisk(child);

    });

}

// App code, styles, audio, launchers, licence
["index.html", "LICENSE", "Start Exam System.bat", "Start Admin Mode.bat", "Select Launch Mode.ps1"]
    .forEach(addFromDisk);

addDir("css");

addDir("js", child => child === path.join("js", "config.js"));

addFromDisk("audio/beep.mp3");

addFromDisk("tools/rebuild.js");

addFromDisk("tools/vendor/xlsx.full.min.js");

addFromDisk("tools/vendor/README.md");

// config.js with the codes removed — everything else in it stays as is
const config = fs.readFileSync(path.join(ROOT, "js", "config.js"), "utf8");

const configNoCodes = config
    .replace(/ACCESS_CODE:\s*"[^"]*"/, "ACCESS_CODE: null")
    .replace(/ADMIN_CODE:\s*"[^"]*"/, "ADMIN_CODE: null");

if (/ACCESS_CODE:\s*"|ADMIN_CODE:\s*"/.test(configNoCodes)) {

    fail("could not blank the codes in js/config.js — refusing to ship them.");

}

add("js/config.js", configNoCodes);

// Data: the slice, generated the same way Data Builder writes it
add("data/questions.json", JSON.stringify(questions, null, 2));

add("data/settings.json", JSON.stringify(settings, null, 2));

add("data/data-embedded.js",
    "// ============================================================\n" +
    "// Community Medicine Examination System\n" +
    "// Embedded Application Data — sample edition\n" +
    "//\n" +
    "// Replaced by Admin > Data Builder when you generate your own files.\n" +
    "// ============================================================\n\n" +
    "const EMBEDDED_APP_DATA = {\n" +
    "    questions: " + JSON.stringify(questions, null, 4) + ",\n" +
    "    settings: " + JSON.stringify(settings, null, 4) + "\n" +
    "};\n");

add("data/used-questions-embedded.js",
    "// Embedded exclusion list (questions already used in earlier exams).\n" +
    "// Empty in the sample; Admin > Home's EXPORT LIST button writes a real one.\n\n" +
    "const EMBEDDED_USED_QUESTIONS = {\n" +
    '    "clinical": [],\n    "epidemiology": [],\n    "biostatistics": [],\n    "ospe": [],\n' +
    '    "spotterSets": [],\n    "spotterSlides": []\n};\n');

// Images the slice uses, nothing else
images.filter(i => !i.placeholder).forEach(i => addFromDisk(path.join("images", i.section, i.file)));

// One stand-in picture per section folder that needs it
const PLACEHOLDER_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">\n' +
    '  <rect width="1280" height="720" fill="#f1f3f5"/>\n' +
    '  <rect x="40" y="40" width="1200" height="640" rx="24" fill="none" stroke="#9aa3ad" stroke-width="6" stroke-dasharray="26 18"/>\n' +
    '  <g fill="none" stroke="#6b7480" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">\n' +
    '    <rect x="540" y="190" width="200" height="150" rx="14"/>\n' +
    '    <path d="M560 320 L620 255 L660 295 L690 265 L720 320"/>\n' +
    '    <circle cx="600" cy="236" r="14"/>\n' +
    '  </g>\n' +
    '  <text x="640" y="440" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="700" fill="#3d4650">Add image for context</text>\n' +
    '  <text x="640" y="505" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#6b7480">The original picture is not included in the sample for licence reasons.</text>\n' +
    '  <text x="640" y="550" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#6b7480">Admin &#8250; Data Builder &#8250; choose your own image for this question.</text>\n' +
    '</svg>\n';

placeheld.map(i => i.section).filter((v, n, all) => all.indexOf(v) === n).forEach(function(section){

    add("images/" + section + "/" + PLACEHOLDER_FILE, PLACEHOLDER_SVG);

});

add("images/README.txt",
    "Images live in one folder per section:\n\n" +
    "  images/clinical  images/epidemiology  images/biostatistics  images/ospe  images/spotter\n\n" +
    "In Admin > Data Builder, choosing an image for a question copies it into the right\n" +
    "folder for you (Chrome or Edge; you pick this images folder once). Elsewhere, copy it\n" +
    "here yourself and type its file name in the question.\n");

// A workbook of the slice, built by the same code Data Builder runs
(function addSampleWorkbook(){

    const context = { XLSX: require(path.join(ROOT, "tools", "vendor", "xlsx.full.min.js")), Date, Object, Array, String };

    vm.createContext(context);

    vm.runInContext(fs.readFileSync(path.join(ROOT, "tools", "rebuild.js"), "utf8"), context);

    const parsed = vm.runInContext("buildBlankBank()", context);

    parsed.questions = questions;

    parsed.settings = settings;

    const buffer = vm.runInContext("buildUpdatedWorkbook", context)(parsed);

    add("SampleQuestionBank.xlsx", Buffer.from(buffer));

})();

// Credits
let credits =
    "# Credits\n\n" +
    "Every image in this sample, with its source and licence. Add the same for any image\n" +
    "you add to your own bank (the Image_Credit field in Admin > Data Builder is for this).\n\n" +
    "| Image | Used by | Credit |\n|---|---|---|\n";

credited.forEach(function(i){

    credits += "| `images/" + i.key + "` | " + i.ids.join(", ") + " | " + i.credit.replace(/\|/g, "\\|") + " |\n";

});

if (placeheld.length) {

    credits += "\n## Placeholder pictures\n\n" +
        "These stations show a neutral \"Add image for context\" picture (`placeholder.svg`).\n" +
        "The original pictures are not part of this sample. Replace each with your own image.\n\n" +
        "| Station | Image slot |\n|---|---|\n";

    placeheld.forEach(function(i){

        credits += "| " + i.ids.join(", ") + " | `images/" + i.section + "/" + PLACEHOLDER_FILE + "` |\n";

    });

}

add("CREDITS.md", credits);

add("LICENSE-CONTENT.md",
    "# Licence of the sample content\n\n" +
    "- **Code** (everything outside `data/` and `images/`): GNU GPL v3.0, see `LICENSE`.\n" +
    "- **Sample question text and answer keys** (`data/`, `SampleQuestionBank.xlsx`): Creative Commons\n" +
    "  Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/ .\n" +
    "  You may copy, adapt and reuse them, including in your own exams, if you credit the original\n" +
    "  author (\"Community Medicine Examination System sample\") and say what you changed.\n" +
    "- **Images**: each has its own source and terms, listed in `CREDITS.md`. The CC BY 4.0 licence\n" +
    "  above does **not** cover them.\n" +
    "- Organisation names and logos mentioned in questions belong to their owners.\n");

add("GETTING-STARTED.md", fs.readFileSync(path.join(__dirname, "sample-getting-started.md"), "utf8")
    .replace(/\{\{VERSION\}\}/g, manifest.version));


// ------------------------------------------------------------
// 4. Write the folder and the zip
// ------------------------------------------------------------

const baseName = "CME-Exam-Sample-v" + manifest.version;

const outDir = path.join(DIST, baseName);

const zipPath = path.join(DIST, baseName + ".zip");

if (!outDir.startsWith(DIST + path.sep)) fail("unexpected output path " + outDir);

fs.rmSync(outDir, { recursive: true, force: true });

fs.rmSync(zipPath, { force: true });

files.forEach(function(f){

    const target = path.join(outDir, f.rel);

    fs.mkdirSync(path.dirname(target), { recursive: true });

    fs.writeFileSync(target, f.data);

});

// Minimal zip writer (deflate, UTF-8 names, no extras)
const CRC_TABLE = (function(){

    const table = new Uint32Array(256);

    for (let n = 0; n < 256; n++) {

        let c = n;

        for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;

        table[n] = c >>> 0;

    }

    return table;

})();

function crc32(buffer) {

    let crc = 0xFFFFFFFF;

    for (let i = 0; i < buffer.length; i++) crc = CRC_TABLE[(crc ^ buffer[i]) & 0xFF] ^ (crc >>> 8);

    return (crc ^ 0xFFFFFFFF) >>> 0;

}

function writeZip(entries, target) {

    const now = new Date();

    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);

    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

    const chunks = [];

    const central = [];

    let offset = 0;

    entries.forEach(function(entry){

        const name = Buffer.from(entry.rel, "utf8");

        const deflated = zlib.deflateRawSync(entry.data, { level: 9 });

        const useDeflate = deflated.length < entry.data.length;

        const body = useDeflate ? deflated : entry.data;

        const method = useDeflate ? 8 : 0;

        const crc = crc32(entry.data);

        const local = Buffer.alloc(30);

        local.writeUInt32LE(0x04034b50, 0);

        local.writeUInt16LE(20, 4);

        local.writeUInt16LE(0x0800, 6);

        local.writeUInt16LE(method, 8);

        local.writeUInt16LE(dosTime, 10);

        local.writeUInt16LE(dosDate, 12);

        local.writeUInt32LE(crc, 14);

        local.writeUInt32LE(body.length, 18);

        local.writeUInt32LE(entry.data.length, 22);

        local.writeUInt16LE(name.length, 26);

        chunks.push(local, name, body);

        const header = Buffer.alloc(46);

        header.writeUInt32LE(0x02014b50, 0);

        header.writeUInt16LE(20, 4);

        header.writeUInt16LE(20, 6);

        header.writeUInt16LE(0x0800, 8);

        header.writeUInt16LE(method, 10);

        header.writeUInt16LE(dosTime, 12);

        header.writeUInt16LE(dosDate, 14);

        header.writeUInt32LE(crc, 16);

        header.writeUInt32LE(body.length, 20);

        header.writeUInt32LE(entry.data.length, 24);

        header.writeUInt16LE(name.length, 28);

        header.writeUInt32LE(offset, 42);

        central.push(header, name);

        offset += local.length + name.length + body.length;

    });

    const centralBuffer = Buffer.concat(central);

    const end = Buffer.alloc(22);

    end.writeUInt32LE(0x06054b50, 0);

    end.writeUInt16LE(entries.length, 8);

    end.writeUInt16LE(entries.length, 10);

    end.writeUInt32LE(centralBuffer.length, 12);

    end.writeUInt32LE(offset, 16);

    fs.writeFileSync(target, Buffer.concat(chunks.concat([centralBuffer, end])));

}

// Zip entries sit inside one top-level folder, so unzipping never spills
// files into whatever folder the user is in.
writeZip(files.map(f => ({ rel: baseName + "/" + f.rel, data: f.data })), zipPath);

const megabytes = fs.statSync(zipPath).size / 1e6;

console.log("\nBuilt " + files.length + " files.");

console.log("  folder: " + path.relative(ROOT, outDir));

console.log("  zip:    " + path.relative(ROOT, zipPath) + " (" + megabytes.toFixed(1) + " MB)");
