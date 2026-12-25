# Image sources for the sample

One row per image in the sample slice (Spotter sets 1 and 3, plus the Biostatistics BS001 table).
`make-sample.js` reads the same facts from `sample-manifest.json` (`credits`, `placeholders`).
Keep both in step. All paths are under `images/`.

**State:** *Credited* = ships as is. *Placeholder* = the sample ships `placeholder.svg`
("Add image for context") instead.

## Credited (ship as is)

| File | Station | Source / licence |
|---|---|---|
| `biostatistics/BIO01_hb_frequency.png` | BS001 | Table generated with Claude from the author's own data; screenshot by the author. |
| `spotter/spotter_1_1_anoph_egg.png` | SP001-01 | CDC. |
| `spotter/spotter_1_2_hard_tick.png` | SP001-02 | Composite of 4: two Gemini, one CDC, one the author's own. |
| `spotter/spotter_1_3_rice.jpg` | SP001-03 | Author's own photograph (Xiaomi phone). Not the Commons "Thai jasmine rice" picture. |
| `spotter/spotter_1_4_curd.png` | SP001-04 | Google Gemini. |
| `spotter/spotter_1_7_cut380a.jpg` | SP001-07 | Google Gemini. |
| `spotter/spotter_1_8_cm_chart.png` | SP001-08 | Google Gemini. |
| `spotter/spotteer_1_11_two_wheeler_haddon.png` | SP001-11 | Google Gemini. (File name has a typo, `spotteer`; the data uses the same name.) |
| `spotter/spotter_3_1_anoph_ad.png` | SP003-01 | CDC. |
| `spotter/spotter_3_2_bed_bug.png` | SP003-02 | Composite: one CDC, one Gemini. |
| `spotter/spotter_3_5_opv.jpg` | SP003-05 | Google Gemini. |
| `spotter/spotter_3_7_lng_ius.jpg` | SP003-07 | Google Gemini. |
| `spotter/spotter_3_8_rhythm_chart.jpg` | SP003-08 | Google Gemini. |
| `spotter/spotter_3_11_drowning.png` | SP003-11 | Google Gemini. |

Gemini images: "AI-generated with Google Gemini (prompt by the project author)." Check Google's
current terms for generated images if you ever sell the pack.

## Placeholder in the sample (original not shipped)

| File | Station | Why | What would fix it |
|---|---|---|---|
| `spotter/spotter_1_5_bcg.jpg` | SP001-05 BCG | Only source found was a seller's product photo (ExportersIndia), not licensed for reuse. Link given: `img2.exportersindia.com/product_images/bc-500/dir_116/3452486/bcg-vaccine-1512107179-3489498.jpg`. Not verified to be this exact image (host unreachable from the build machine). | A BCG vaccine photo on Wikimedia Commons / CDC / a WHO-licensed image. |
| `spotter/spotter_1_6_ad.jpg` | SP001-06 AD syringe | Wikimedia, per the author; file page link lost. | Find the Commons file page; record author and licence. |
| `spotter/spotter_1_9_bleaching_powder.jpg` | SP001-09 Bleaching powder | No source recorded. | Re-source or take your own photo. |
| `spotter/spotter_1_10_who.svg` | SP001-10 WHO | WHO emblem: WHO policy says it may only be used with express written permission (who.int/about/policies/publishing/logo; the website terms say "No use of the WHO logo"; read 19 Dec 2026). No educational exemption found. File is a vector of unknown origin (Inkscape, "Asset 3.svg"). | Written permission from WHO. |
| `spotter/spotter_3_3_ragi.jpg` | SP003-03 Ragi | Wikimedia, per the author; link lost. | As above. |
| `spotter/spotter_3_4_jaggery.jpg` | SP003-04 Jaggery | Wikimedia, per the author; link lost. | As above. |
| `spotter/spotter_3_6_day_carr.jpg` | SP003-06 Day carrier | Wikimedia, per the author; link lost. | As above. |
| `spotter/spotter_3_9_horrocks.jpeg` | SP003-09 Horrocks apparatus | Wikimedia, per the author; link lost. | As above. |
| `spotter/spotter_3_10_unfpa.png` | SP003-10 UNFPA | A Gemini recreation of the UNFPA logo (faint Gemini sparkle in the corner). Original: `File:UNFPA_logo.svg` on Wikimedia Commons (UNFPA; SVG by Heb, 2013; public domain as a simple text logo, UN emblem PD-UN). The name and logo remain protected marks. | Ship with a trademark note, or leave as placeholder (current choice). |

The two logo stations (SP001-10, SP003-10) also have their question text rewritten in the sample
(`rowOverrides`) because "identify the organisation from the emblem" makes no sense without the
emblem. The real bank is unchanged.

## How to find a lost Wikimedia source

1. Search commons.wikimedia.org for the subject and match the picture by eye.
2. On the file page note: author, licence (e.g. CC BY-SA 4.0, public domain), the page URL.
3. Add a line to `credits` in `sample-manifest.json`, remove the file from `placeholders`, move
   the row to the Credited table above. Rebuild with `--check`.
