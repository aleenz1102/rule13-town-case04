# Case 04 — In This Town, The Canteen Bills Your House

- **Slug:** `case-04-canteen-tab` · **Case:** 04 · **Episode title:** The Rule Files — Case 04
- **Lane:** The Rule Files (flagship, vertical 9:16, 2:10–2:50) · **Story lane:** school (second school episode after Case 03)
- **Novelty verdict:** `CLEAR` (2026-12-29) — see `novelty.json`, `..\..\research\novelty-batch-03.json`, `..\..\research\novelty-bare-rule-recheck.json`, `..\..\research\novelty-batch-03-web.md` (script-safe now; publish-safe to 2027-01-12, bare-rule re-run before publishing if later)
- **Script:** written (85 lines, 628 spoken words; voice `boy_next` = Kokoro `am_liam` ×1.335 → ffmpeg `rubberband=pitch=1.40:tempo=1.0`, 151.41 s / 2:31 at 250.1 WPM; "But me?" at line 19, 33.88 s) · **Shots:** `done` — `src\shots.js` rewritten for Case 04 (83 shots, 11 sets, 2026-12-30; camera pass 2026-12-31)
- **Lint / package:** 19 pass, 0 warn, 0 fail; package 0 errors, 0 warnings · **Script gate:** PASS (0 fail, 0 warn, 2026-12-30)
- **Title:** `In This Town, The Canteen Bills Your House` (42 chars) · alt: `In This Town, Unpaid Lunch Comes Off Your House`
- **Status:** **rendered + video-gated (2026-12-31 camera + `boy_next` voice pass) — awaiting owner GO.** FINAL render: GitHub Actions run 52951274303 attempt 2 (workflow `render-case04`, branch `case-04-canteen-tab`, commit `03fdc2a`): 151.42 s (2:31), 3,634 frames, **151.2 MB**, first-frame luma 111, −14.6 LUFS, TP −1.1 dBTP, gate PASS 0F/0W — see §6. Supersedes run 52836030712 (old `am_liam` voice, no camera pass).

## 0. Case file

- **Rule (one sentence):** In this town, the school canteen doesn't take money. Whatever you can't pay for, it takes off your house at home time.
- **Concrete trade ("If X, then Y"):** Leave food unpaid at the canteen → at home time the canteen takes the same value out of your house (roof tiles, a window, the front door, whole rooms), and the debt is written in chalk on the wall behind the till until it is paid.
- **The rule's own mechanics (the out):** the canteen only charges for what is left on the plate. Paying means clearing every plate in the dinner hall — including the untouched tray that caused the debt.
- **Self-insert question (pinned comment):** "What would be missing from your house tonight? 👇"
- **Close relationship:** Bea (11, Year Seven, narrator) and her little brother Ollie (7, Year Three); Mum works nights at the hospital and leaves before they wake up.
- **Rule words echoed at the twist:** left on the plate → white squares → "It takes what you leave. / So nobody leaves anything anymore."
- **Rule 13 clue (one beat, never explained):** one white square on the canteen wall is older than the school; someone has pencilled `Rule 13` in the corner and nobody rubs that one off (lines 7–9, 11.05–16.43 s). Logged in `research\rule13-clues.md`. Nothing else about Rule 13.
- **Novelty:** `CLEAR` — 2026-12-29 — `canteen-tab` (batch-03, school lane); 3 title-style queries (23 rows) 0 flagged, bare-rule re-run `NO_MATCH_FOUND` (10 rows), web no title.

**Premise test:** [x] rule repeatable in one breath · [x] viewer can compute their own result (what did you leave on your plate?) · [x] the rule contains its own out (the canteen only charges for what is left)

## 1. Title / cover / comment

- **Title:** `In This Town, The Canteen Bills Your House` (42 chars, inside mobile). Statement, no "Rule 04", not a question.
- **Cover text:** `THE DOOR IS GONE` (4 words, differs from the title)
- **Cover (built 2026-12-31, `tools\make_cover.py`):** the brick front of Bea's house with the front door gone — one open rectangle of warm hallway, the stairs climbing behind it; left dark panel with bone-white ALL-CAPS `THE DOOR IS GONE` (`GONE` in warning red), `RULE 13 TOWN` lockup, amber strapline `THE CANTEEN BILLS YOUR HOUSE`, `CASE 04` plaque. Source frame: full-res S36 (`review\_qa\cov\t70.20.jpg`, committed copy `tools\_coversrc.jpg`), crop stops at row 1280 above the caption band. Files: `cover.png` (1280x720) + `cover-vertical.png` (1080x1920); QA slices `review\_qa\_qa-cover-120.png`, `_qa-cover-320.jpg`, `_qa-cover-v-270.jpg`.
- **Pinned comment:** `What would be missing from your house tonight? 👇`
- **Tags:** 15 phrases, 231 chars (see `package.json`).
- **Description:** rule + mechanic + examples + hook + question + `RULE FILES · CASE 04` + hashtags (see `package.json` / `upload-pack.md`).

## 2. Beat sheet (times from `data\lines.json`, 151.41 s)

| Time | Beat | Lines | On screen: shot → prop → face → camera |
|---|---|---|---|
| 0:00–0:18 | Rule + mechanics + clue | 1–10 | Frame 0 visible: the school canteen till with a chalk wall behind it; debts rubbed off to white squares; one old white square with `Rule 13` pencilled in the corner. |
| 0:18–0:34 | Two examples | 11–18 | Clara: four chips, no money, four tiles missing from her roof, her dad staring at the ceiling. Marcus Odey: a month of debt, house shrunk to one room, family sharing one chair, little sister clutching a toothbrush in her coat. |
| 0:34–0:52 | "But me?" + stake | 19–28 | Bea at school; Ollie (7) crying at the lunch table since Mum started nights; his whole tray — fish pie, peas — tipped into the bin. |
| 0:52–1:06 | Friday at the till | 29–35 | Dinner lady's chalk on the wall: five rows under `OLLIE`. "That's a week of lunches, love." "I haven't got any money." "I know. The canteen doesn't take money." |
| 1:06–1:20 | Home time | 36–43 | Quarter past three; the gate; the front door is gone — open doorway, hall, stairs, kitchen on show; `"Is it broken?"`; the kitchen window goes, brick by brick. |
| 1:20–1:28 | All is lost | 44–48 | Mum finishes at seven; Bea sees the house with no door and Mum thinking she was robbed / it was her fault for working; Ollie waits by the gate, Bea runs back to school. |
| 1:28–1:45 | The out | 49–58 | Empty canteen; the dinner lady wiping tables. "What's left on his plates?" "Everything." "Then it's all still owing. The canteen only charges for what's left. Not what's gone. What's left." Four hundred plates; a tray slid along the counter: "Better get clearing." |
| 1:45–2:12 | Clearing the hall | 59–72 | Cold peas, pizza crusts, sweetcorn, a half-eaten sausage; four o'clock until dark; table nine — Ollie's untouched tray; Bea eats every bite; the dinner lady takes out her chalk; the rows under `OLLIE` go white. |
| 2:12–2:31 | Payoff + button | 73–85 | Home: door back, window back, Ollie on the step ("I saw it come back."); next morning the five squares are white; Ollie eats all his lunch, asks for seconds; "I still clear my plate. Every day." Rule echo + button. No CTA, no question. |

## 3. Line-level checklist

- [x] Short beats (avg 5.4 words/sentence; 4 lines ≤3 words: "But me?", "That's the rule.", "Four hundred plates.", "I ran home.").
- [x] "You/your" in the rule ("you can't pay", "you find out").
- [x] 2 named examples before "Me?" (Clara, Marcus Odey) in 16 s — tightened from Case 01's 35 s example block after the 2026-12-29 retention read; "But me?" at 33.88 s.
- [x] Direct speech (the dinner lady, Ollie, Bea) for the rule-clash and payoff.
- [x] In-world text props planned: chalk wall (`Clara`, `Marcus Odey`, `OLLIE` ×5, white squares), the old `Rule 13` square, the canteen hatch, the unticked lunch tray, the missing front door.
- [x] Twist uses the rule's own words ("what's left", "left on the plate"); removing the rule breaks the ending.
- [x] Last line ≤12 words ("So nobody leaves anything anymore."), echoes the opening, no CTA/ending question.
- [x] Rule 13: one clue beat (old white square, `Rule 13` pencilled), never explained, not in title/cover/pinned comment/description question.

## 4. Production notes

- **Locked look (Cases 01–02 `am_liam` ×1.335; Case 03 onward `boy_next` = `am_liam` ×1.335 → ffmpeg `rubberband=pitch=1.40:tempo=1.0`):** captions bottom-centre `CAP.y = 1530` (engine default), `subs: false`, `upper: false`; `outro` 0.45 s, `lead` 0.05 s, `gap` 0.24 s; no opening fade (frame 0 luma > 40); natural colour, no glow rings; 1080x1920, 24 fps CPU profile.
- **Audio (Rule 13 mix v3, engine default):** `tools\mix.py` = engine `example\tools\mix.py` = `..\..\tools\mix_v3.py`. Line-keyed duck from `data\lines.json`: bed 100% in gaps, 35% while a line speaks, 30 ms pre-roll / 150 ms release; one `musicDips` event at line index 18 (`But me?`, 33.88 s; depth 0.6, dur 2.4, lead −0.05) multiplying on top; bed RMS-normalised at `BED_DB = -25.0` dBFS RMS; harmonic tension bed; harmonic layer on the six sub-only cues. See `..\..\tools\README.md`.
- **Measured voice (2026-12-30, local Kokoro via the in-this-town bridge: `voice.py` → `words.py` with whisper.cpp turbo `-fa`):** 151.41 s, 85 lines, 628 words, 250.1 WPM over the spoken span (150.67 s); outputs `data\narration.wav` (24 kHz mono), `data\lines.json`, `data\words.json` (628 words; whisper heard 626), `data\words.txt`. **2026-12-31 owner voice lock:** the take was passed through ffmpeg `rubberband=pitch=1.40:tempo=1.0` → `boy_next` (young-male narrator), duration bit-for-bit unchanged, so `lines.json` / `words.json` / `cues.json` timings stay valid; `data\narration.wav` now holds `boy_next`, old take backed up at `data\_vo_amliam\narration.wav` (not tracked in git). Mix v3 rebuilt 2026-12-31: `data\mix.wav` 151.41 s, 197 cues, −14.5 LUFS / TP −1.0 dBTP pre-AAC.
- **Music dip:** line 18 (`But me?`, 33.88–34.47 s), window 33.83–36.23 s.
- **Camera pass (2026-12-31, owner direction, in `src\shots.js`):** non-macro `shoot()` forces `fov >= 36`, `minD >= 1.0`, amplifies authored travel ×1.25 when `dlt >= 0.45 m` else pushes in 0.72 m, and adds a ±0.20 m alternating lateral arc (`camSign`); `LOOKS.wall` plus S56 tray slide, S58 plate scraped, S59 sausage, S64 tray at table 9, S65 pie push-in stay `macro: true` with their tight authored framing. Lives only in this episode's `src\shots.js`.
- **Render (final 2026-12-31):** GitHub Actions only (13 chunks of 12 s + join with `data\mix.wav`), software GL `res=0.6`, 24 fps. Repo `https://github.com/aleenz1102/rule13-town-case04` (public; created after the owner deleted the old `nusrath2404-sys/rule13-town-case01`; Actions on `nusrath2404-sys` stayed queued), branch `case-04-canteen-tab`, commit `03fdc2a`, workflow `render-case04`, run **52951274303 attempt 2** → success (attempt 1 failed only on chunk 12 `Chrome did not start`; `rerun-failed-jobs` fixed it, 13/13 chunks + join). Supersedes run 52836030712 (commit `c3af462`, old `am_liam` voice, no camera pass). Local frames are QA only.

## 5. Gates

1. [x] Novelty `CLEAR` recorded in `novelty.json` (2026-12-29; 3 queries + bare-rule re-run; re-check before publishing if after 2027-01-12).
2. [x] `rule13.py gate case-04-canteen-tab --stage script` → PASS (0F/0W, 2026-12-30; `gate-script.json`), lint 19P/0W/0F, pack 0E/0W.
3. [x] Production: `src\shots.js` rewritten (83 shots, 11 sets; QA pass on 1080x1920 frames, 2 framing fix rounds; `capture.mjs check` CHECK OK), `status.json` `shots: done`; cover built from the S36 render frame (see §6).
4. [x] Video gate `rule13.py gate case-04-canteen-tab --stage video --video renders\case-04-canteen-tab.mp4` → **PASS (0 fail, 0 warn, 14 pass)**, `gate-video.json`, `lint-video.json`; contact sheets + cover reviewed.
5. [ ] Owner GO → upload with `upload-pack.md` → log in `SEASON-01.md` and `analytics\videos.csv`.

## 6. Render + QA log (2026-12-31)

- **Final file (camera + `boy_next` pass, 2026-12-31):** `renders\case-04-canteen-tab.mp4` — 151.42 s (2:31), 3,634 frames, 1080x1920 24 fps, H.264 High (yuvj420p) + AAC LC 48 kHz stereo, 7.99 Mbps, 151.2 MB (artifact `final-mp4`, run 52951274303 attempt 2, 13/13 chunks + join success). Supersedes the 2026-12-30/31 render (run 52836030712, commit `c3af462`, 115.7 MB, 6.11 Mbps, old voice, no camera pass).
- **Loudness / audio (new final):** −14.6 LUFS integrated, true peak −1.1 dBFS (ebur128 on the MP4, 2026-12-31); decoded MP4 audio vs `data\mix.wav` correlation 0.99982, 0-sample lag, RMS −14.82 vs −14.80 dBFS (new-final check 2026-12-31); gap RMS median −24.9 dBFS (min −31.7, max −18.2 over 84 gaps — the max is the gap inside the `musicDips` window), mid-line RMS median −17.1 dBFS (85 lines). Mix v3 confirmed in the final file: bed 100% in gaps, 35% under voice.
- **Frames:** first-frame luma 111 (not black); shot-midpoint luma 48–155 (all 83 shots); captions bottom-centre band y 1380–1700 on 83/84 sampled frames, only 3/84 in y 1050–1360 (in-world headings like `OLLIE`), so `CAP.y = 1530` held through the render.
- **Shot list (`src\shots.js`, 83 shots, 11 sets):** canteen day (`CANT`) + evening (`CANTE`), Bea's house day (`HS`) + dusk (`HN`), Clara's roof (`RF`), Clara's hallway (`CLH`), Marcus's one room (`MARC`), school gate (`GATE`), hospital (`HOSP`), kitchen (`KIT`), street day/night (`ST`/`STN`), shrinking house (`SHRINK`), flat debt wall (`WL`). Reuses `props13.js` builders (makeHall, makeFrontDoor, makeFridge, makeWallClock, textPanel, paperTex, blk …).
- **QA rounds (1080x1920 stills, 2026-12-30):** first sheet flagged framing problems, all fixed and re-checked: till sign `NO MONEY` cropped (S00/S01 reframed), `Rule 13` corner under the caption band (S04–S06 pulled back; wipe now ends on a clean white square), one-chair shot blocked by Marcus (S14 restaged, fov 54, five around the chair readable), toothbrush oversized (S15 rescaled), `TOWN HOSPITAL` sign hidden by a lit window (S19/S42 fov 46/44 + overlapping windows removed), brick scale seams on the house (per-piece texture repeat), S36 door-gone wide blocked by the kids (kids removed → clean facade), reverse close-ups of Bea showed the back of her head (turn 155–158°, camera moved behind the counter), S47 empty canteen reframed on Okafor wiping table 1, S54/S55 hall + 400 plates (crane over the tables; 6 trays per table), S56 tray slide, S59 sausage shot (thumb prop dropped, camera back), S62 stomach/hands, S64–S66 table nine diagonal framing with the `OLLIE` card, S70/S76/S81 white squares sit beside the day labels (MON ■ … FRI ■) with the wall camera pulled back, S74 Ollie alone on the step. Fish pie + peas and chips models rebuilt to read at 360p.
- **Cues / mix:** `data\cues.json` 197 cues (whoosh 25, pop 44, tock 30, heartbeat 29, steps 17, slide 14, chirp 11, ding 11, …); `tools\mix.py` (engine mix v3) → `data\mix.wav` 151.41 s, 48 kHz stereo.
- **Gates:** `gate-script.json` PASS (2026-12-30) · `gate-video.json` **PASS 14/0/0** · `lint-video.json` 1080x1920 24 fps 151.42 s luma 110.5 · `lint.json` 19P/0W/0F · `novelty.json` CLEAR 2026-12-29 (publish-safe to 2027-01-12; bare-rule re-run before publishing if later).
- **Not done:** upload (needs owner GO). Nothing is scheduled or posted for Case 04.

## Rule 13 check

- [x] Nothing about Rule 13 is explained (clue only: one white square older than the school, `Rule 13` pencilled in the corner, nobody rubs that one off — lines 7–9, 11.05–16.43 s).

## FINAL v4 (2027-01-01)

- Idle doll body motion removed (`src/core/blocky.js`): natural per-doll blink + authored acting only.
- Camera kit v2 check: GitHub Actions run 53096091424 PASS, 83 shots, 0 issues (`CHECK OK`, commit 519da09).
- Render: workflow `render-case04` run 53097670423 attempt 1, commit 519da09, 13/13 chunks + join.
- `renders/case-04-canteen-tab.mp4`: 151.42 s (2:31), 3634 frames, 1080x1920 24 fps H.264 High + AAC LC 48 kHz stereo, 6.11 Mbps, 115.7 MB; -14.6 LUFS, TP -0.8 dBTP; first-frame luma 111; captions bottom band 83/84 frames (3/84 in-world headings); audio corr vs `data/mix.wav` 0.99977; mix v4 (197 cues, music duck 30% / SFX duck 55% under speech).
- Video gate: PASS 0F/0W (`gate-video.json`, 2027-01-01). Final sheets 1-5 re-inspected.
- Not uploaded - awaiting owner GO.
