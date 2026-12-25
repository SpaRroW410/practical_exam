# Public sample release: plan and status

## Why this exists

The exam system runs from a pendrive for the author's own exams. The goal of this folder is a
**small public download** so that other teachers can try it and **build their own question
bank** with it, without getting the real bank (which has the exam questions and the "already
used" exclusion list).

The repo is about 900 MB (about 360 MB of images), so "clone the repo" is not the way to
distribute it. Instead a script builds a **zip with a double-click launcher** from a small slice
of the real bank, and that zip is published as a **GitHub Release** download.

Decisions made along the way:

| Topic | Decision |
|---|---|
| Admin | A tile hub: Question Bank, Data Builder, UI Settings, Teaching Mode. |
| Data Builder | Can start from a blank bank (Excel is optional). |
| Teaching Mode | Teacher-led: answers revealed on click, one sub-question at a time. |
| Distribution | Zip + double-click launcher (Windows launcher only). |
| Codes | The public copy asks the owner to set its own access/admin codes on first run. |
| Sample content | First two questions of each written section; Spotter sets 1 and 3. |
| Images the author cannot source | Ship a neutral "Add image for context" placeholder. |
| Logo stations (WHO, UNFPA) | Placeholder too, with the station text rewritten as a template. |
| Licence, question text | **CC BY 4.0** (see below). |

### Licence choice (question text)

Code stays GPL-3.0 (`LICENSE`). The sample's question text and answer keys are offered under
**CC BY 4.0**: anyone may reuse and adapt them, including in their own exams, if they credit the
source. It is the simplest licence for teachers who just want to reuse questions. Alternatives
if you change your mind: CC BY-SA (adaptations must stay open) or CC BY-NC (no commercial
coaching use). This is written into the sample as `LICENSE-CONTENT.md` (see `make-sample.js`).
Images are **not** covered by it; each has its own terms in `CREDITS.md`.

## How the build works

```
node release/make-sample.js --check     # report the slice and the state of each image, write nothing
node release/make-sample.js             # build dist/CME-Exam-Sample-v<version>/ and the .zip
```

- `sample-manifest.json`: which questions/sets, image `credits`, `placeholders` (with a reason),
  `rowOverrides` (rewritten station text for placeholder stations), `creditsTodo` (notes).
- `sample-getting-started.md`: becomes `GETTING-STARTED.md` in the zip.
- `dist/` is git-ignored.

Every image in the slice must be in one of three states, or the build **refuses to run**:

1. **Credited**: ships as is; its source and licence go in `CREDITS.md`.
2. **Placeholder**: the original is *not* shipped; `placeholder.svg` is used, and the credit is
   "no third-party content".
3. **Unresolved**: no credit, no placeholder: build stops.

To restore a real picture later: remove it from `placeholders`, put its source in `credits`,
update `IMAGE-SOURCES.md`.

The build also guarantees: access/admin codes are blanked in `config.js`, the exclusion list is
empty, and only the images the slice uses are copied.

## Status

- [x] Admin hub, Teaching Mode, blank-bank Data Builder, first-run codes (merged, PR #2)
- [x] Sample builder, with the guard
- [x] Image credits recorded for 14 images
- [x] `release/` folder; placeholder system; 9 placeholders; licence file in the sample
- [x] Test build runs from `file://` (Teaching Mode walk of both Spotter sets: no broken images, no console errors)
- [ ] Merge this branch into `main` (needs a pull request)
- [ ] Build the zip and publish it as a GitHub Release, with release notes
- [ ] Optional: replace placeholders with properly licensed pictures (see `IMAGE-SOURCES.md`)
- [ ] Optional: ask WHO for written permission to use its emblem

## Housekeeping to remember

- The repo is **public** and the author's real access/admin codes are in `js/config.js` and in
  git history. Treat them as exposed and change them before the next real exam.
- BS006's `Image_File` is `BIO06_paired_bp` (no `.png`), so that picture 404s. Not in the sample
  slice, but fix it in the real bank.
- Epidemiology Q21 marks (4+4+3 = 11) disagree with its total of 10. Not in the sample slice.
- The sample is Windows-only for the double-click launcher. Others open `index.html` in Chrome or Edge.
