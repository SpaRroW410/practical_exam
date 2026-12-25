# Community Medicine Examination System: Sample Edition v{{VERSION}}

A browser-based exam presentation system (written sections and timed Spotter stations),
with a built-in editor so you can make your own question bank. This download is a small
sample (a few questions and two Spotter sets) to show how it works. It needs no install
and no internet connection.

## Open it

- **Windows:** double-click `Start Admin Mode.bat` (setup and editing) or
  `Start Exam System.bat` (the exam, full screen).
- **Anything else:** open `index.html` in Chrome or Edge. Add `?mode=admin` to the address
  for Admin mode.

Chrome or Edge is recommended: only they can write files and images into the folder from
Admin. Other browsers still run the exam; you copy the generated files by hand.

## First run: set your codes

The first time you open Admin mode you are asked to choose two codes: the **exam access
code** you give candidates, and the **admin code** that opens Admin. Exam mode will say
"Not set up yet" until you have done this once.

These codes are a casual gate, not security: anyone who can open this folder can read
them. They are saved in that browser only, so a pendrive plugged into another PC will ask
again. To carry them with the folder, write them into `js/config.js` instead.

## What is in Admin

- **Question Bank:** print any section (with or without answers) or step through it on
  screen.
- **Data Builder:** make your own bank. Choose **Start a blank bank** (or upload
  `SampleQuestionBank.xlsx` to start from the sample), then **Review & Edit** to add
  questions, set timers under **Settings**, pick images, and **Add Spotter Set**. Press
  **Preview** to see a question exactly as candidates will. Finish with **Save to data/
  folder** and reload the app.
- **Teaching Mode:** walk through questions with their answers, one sub-question at a time
  (Next, Right Arrow or Page Down, so a slide clicker works).
- **UI Settings:** how large exam text may grow on this screen or projector.

## Running an exam

Open Exam mode, enter the access code, choose a question for each section (or leave one
as *None*), then **Start Exam**. Keys: Right Arrow / Page Down = next, Left Arrow /
Page Up = previous, `b` = black screen and pause. The sections, marks (separate UG and PG
splits) and timers all come from your data.

## Files you may want to edit

- `js/config.js`: pin the access/admin codes.
- `data/`: your generated question bank (`questions.json`, `settings.json`,
  `data-embedded.js`). Data Builder writes these.
- `images/`: one folder per section.

## Pictures marked "Add image for context"

A few Spotter stations show a grey "Add image for context" picture instead of a photo. The
original pictures could not be included with a clear licence. Those stations are templates:
open **Admin > Data Builder**, choose your own image for the station, and rewrite the
question if needed. `CREDITS.md` lists which stations these are.

## Licence and credits

- Code: GPL-3.0 (see `LICENSE`).
- Sample question text and answer keys: CC BY 4.0 (see `LICENSE-CONTENT.md`).
- Images: each has its own source and licence in `CREDITS.md`, which the CC BY licence does
  not cover. Keep that file up to date for any image you add to your own bank.
