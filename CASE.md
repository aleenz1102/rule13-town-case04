# Case 03 — In This Town, Every Note From Home Comes True

- **Slug:** `case-03-home-note-true` · **Case:** 03 · **Episode title:** The Rule Files — Case 03
- **Lane:** The Rule Files (flagship, vertical 9:16, 2:10–2:50) · **Story lane:** school (school-first wave, owner direction 2026-12-29)
- **Novelty verdict:** `CLEAR` (2026-12-29) — see `novelty.json`, `..\..\research\novelty-batch-03.json`, `..\..\research\novelty-bare-rule-recheck.json`, `..\..\research\novelty-batch-03-web.md` (script-safe now; publish-safe to 2027-01-12, bare-rule re-run before publishing if later)
- **Script:** written (87 lines, 707 spoken words; voice `boy_next` = Kokoro `am_liam` ×1.335 → ffmpeg `rubberband=pitch=1.40:tempo=1.0`, 167.22 s / 2:47 at 255.2 WPM) · **Shots:** `done` — `src\shots.js` S00–S63 for this story (64 shots)
- **Lint / package:** 19 pass, 0 warn, 0 fail; package 0 errors, 0 warnings · **Script gate:** PASS (0 fail, 0 warn, 2026-12-29)
- **Title:** `In This Town, Every Note From Home Comes True` (45 chars) · alt: `In This Town, Whatever You Write on a Note Comes True`
- **Status:** **rendered + video-gated (2026-12-31 camera + `boy_next` voice pass), awaiting owner GO.** FINAL render on GitHub Actions run 52951103268 attempt 2 (workflow `render-case03`, branch `case-03-home-note-true`, commit `e1ea4a5`): `renders\case-03-home-note-true.mp4`, 167.21 s (2:47), 4,013 frames, 1080x1920, 24 fps CPU profile, H.264 High + AAC LC 48 kHz stereo, 6.93 Mbps, 144.9 MB, first-frame luma 148 (range 43–199), captions bottom-centre y 1530, −14.6 LUFS, TP −0.8 dBTP, 161 cues. Lint 19P/0W/0F, video gate PASS 0F/0W. Cover unchanged (`cover.png`, `cover-vertical.png`). This supersedes run 52579500532 (old `am_liam` voice, no camera pass); attempt 1 of the new run failed only on chunk 6 (`Chrome did not start`), rerun-failed-jobs succeeded.

## 0. Case file

- **Rule (one sentence):** Whatever reason you write on a note from home comes true — the school believes it and so does your body. It only works with a parent's signature, and it stays true until the hand that signed it writes a new one.
- **Concrete trade ("If X, then Y"):** Write a reason on a note a parent has signed → the reason becomes true in your body and the school believes it; nothing but the signer's own new note can undo it.
- **Self-insert question (pinned comment):** "Be honest — what would you write on your note from home? 👇"
- **Close relationship:** Tess (12, Year Seven, narrator), Mum (Anita, night nurse, signs ten blank notes every Sunday and leaves them on the fridge), baby sister Wren (10 months, one tooth, laughs at the ceiling light — the cough lands on her).
- **The rule's own mechanics (the out):** a pre-signed blank authorises whatever reason is written on it ("Sign it, and any reason becomes a note from home"), but a note only changes its mind when the hand that signed it writes the new one. Tess wrote Wren's bad cough on one of Mum's signed blanks to skip a maths test; only Mum can write Wren better, in the school office's after-hours NOTES FROM HOME box ("The office box. Before the caretaker locks the gate."). Mum writes Wren's cough finished — and adds "And Tess will sit her maths test on Monday." Monday? The test was Friday. "Then you'd better revise."
- **Rule words echoed at the twist:** signed / hand that signed it / note from home comes true — button: "So Mum writes the reasons now. / I'm only allowed to write the date."
- **Rule 13 clue (one beat, never explained):** an old yellowed note at the bottom of the fridge stack, not Mum's handwriting: `"Please excuse ______ for Rule 13."` The name is scribbled out; Tess: "I've never asked." (lines 30–32, ~59.8–63.0 s). Logged in `research\rule13-clues.md`. Nothing else about Rule 13.
- **Novelty:** `CLEAR` — 2026-12-29 — `home-note-true` (batch-03, school lane); 4 queries, 1 flagged row in the first screen (a letter from the future, different mechanic), bare-rule re-run `NO_MATCH_FOUND` (0 flagged in 10 rows).

**Premise test:** [x] rule repeatable in one breath · [x] viewer can compute their own result (who signed it) · [x] the rule contains its own out (the signer can write a new note)

## 1. Title / cover / comment

- **Title:** `In This Town, Every Note From Home Comes True` (45 chars, inside mobile). Statement, no "Rule 03", not a question.
- **Cover text:** `I WROTE HER COUGH` (4 words, differs from the title)
- **Cover concept:** Tess at the school office hatch, panic face, clutching the note with the red-ink signature; behind her, Mum holding red-faced Wren mid-cough; note reads `bad cough` with a stamped SIGNED line. Bone-white ALL-CAPS `I WROTE HER COUGH` (COUGH in warning red), `RULE 13 TOWN` lockup, `RULE 03` plaque. Build after render from a full-res office-hatch frame (`tools\make_cover.py`, `cover.png` 1280x720 + `cover-vertical.png` 1080x1920); check at 120 px.
- **Pinned comment:** `Be honest — what would you write on your note from home? 👇`
- **Tags:** 15 phrases, 229 chars (see `package.json`).
- **Description:** rule + mechanic + hook + question + `RULE FILES · CASE 03` + hashtags (see `package.json` / `upload-pack.md`).

## 2. Beat sheet (times from `data\lines.json`, 167.22 s)

| Time | Beat | Lines | On screen: shot → prop → face → camera |
|---|---|---|---|
| 0:00–0:17 | Rule + mechanics | 1–8 | Frame 0 visible (no fade): a classroom register; a slip of paper headed `NOTE FROM HOME`, a red-ink signature line `SIGNED: ______`; a kid sneezes on cue; `bad cold` / `dodgy knee` labels; the signed blank on a fridge under a magnet. |
| 0:17–0:47 | Three examples | 9–22 | Danny (jaw locked open at the first bell, dentist waiting room every Tuesday, teeth perfect). Head teacher's 1987 note pinned to her office door — June snow on the playground, caretaker shoving in shorts. Callum's note `his mum's in hospital` → ambulance at the canteen, his mum fine, Callum still sits the test. |
| 0:47–1:11 | "But me?" + stake | 23–36 | Tess at the fridge, Sunday stack of ten blank notes with Mum's signature; `Just fill in the reason, love.` The old yellowed note at the bottom (`Please excuse ______ for Rule 13.`, name scribbled out) — one beat, never explained. Wren in the high chair laughing at the ceiling light. "I'm just a kid who doesn't revise." |
| 1:11–1:25 | My notes so far | 37–43 | Cross-country: `Tess has a bad knee` → Tess on a plastic chair in the hall, class running in the rain, knee aching. November: `sore throat` → croaking for a week, Mum noticing. |
| 1:25–1:39 | The Friday test | 44–50 | Maths test; Tess at the fridge with a pen; writes `Please excuse Tess from the maths test at ten thirty.` and `Wren has a bad cough and kept Tess awake all night.`; office hatch, rubber stamp, secretary smiles. |
| 1:39–1:55 | Phone buzz / all is lost | 51–58 | 10:32 on the phone; voice note from Mum, a small rough cough behind her voice, going on and on; "Wren hasn't stopped since ten." "It sounds like it's coming from the bottom of a note." Tess goes cold. |
| 1:55–2:15 | Rule clash at home | 59–70 | Tess home by 12:10; Wren coughing into Mum's shoulder; stethoscope — "It's a note cough." "What did you write?" Mum shuts her eyes: "I signed it. You wrote the reason." "Can I write that she's better?" "It has to be the hand that signed it." |
| 2:15–2:30 | Night at the school gate | 71–78 | Mum writes on her knee, Wren on her hip, coughing at every line; Tess reads upside down: "Wren has finished coughing. She will sleep tonight." / "And Tess will sit her maths test on Monday." Note through the brass `NOTES FROM HOME` slot. |
| 2:30–2:37 | Payoff | 79–84 | Ping. Wren stops mid-cough; looks at the ceiling light, laughs. "Monday? The test was Friday." "Then you'd better revise." |
| 2:37–2:47 | Button | 85–87 | Tess revising; "I got a C." Wren well. Rule echo. "So Mum writes the reasons now. / I'm only allowed to write the date." Final wide: fridge, a fresh signed stack, Tess filling in only the date. No CTA, no question. |

## 3. Line-level checklist

- [x] Short beats (avg 6.7 words/sentence, 7 lines ≤3 words: "That's the rule." "But me?" "I went cold." "I told her. Every word." "Then write it!" "Ping. Wren stopped.").
- [x] "You/your" in the rule ("you write", "your body").
- [x] 3 named examples before "Me?" (Danny, the head teacher's 1987 note, Callum) — first turn at line 23/87 (25%).
- [x] Direct speech (Mum, the secretary, Tess) for the rule-clash and payoff.
- [x] In-world text props planned: `NOTE FROM HOME` slip with `SIGNED` line, `dentist appointment` slip, 1987 note `Please excuse the whole school. Snow day.`, `CALLUM — his mum's in hospital`, old yellowed note `Please excuse ______ for Rule 13.`, `bad cough` note, brass `NOTES FROM HOME` hatch, phone clock `10:32`.
- [x] Twist uses the rule's own words ("signature", "the hand that signed it", "writes another one"); removing the rule breaks the ending.
- [x] Last line ≤12 words ("I'm only allowed to write the date."), echoes the opening, no CTA/ending question.
- [x] Rule 13: one clue beat (the yellowed note), never explained, not in title/cover/pinned comment/description question.

## 4. Production notes

- **Locked look (Cases 01–02 `am_liam` ×1.335; Case 03 onward `boy_next` = `am_liam` ×1.335 → ffmpeg `rubberband=pitch=1.40:tempo=1.0`):** captions bottom-centre `CAP.y = 1530`, `subs: false`, `upper: false`; `outro` 0.45 s, `lead` 0.05 s, `gap` 0.24 s; no opening fade (frame 0 luma > 40); natural colour, no glow rings; 1080x1920, 24 fps.
- **Audio (Rule 13 mix v3, from this case; owner rule 2026-12-29):** `tools\mix.py` = `..\..\tools\mix_v3.py` = the engine example `tools\mix.py`. Voice-keyed duck from `data\lines.json`: bed 100% in gaps, 35% while a line speaks (−65% = −9.1 dB), 30 ms pre-roll ramp down / 150 ms release; one `musicDips` event at line index 22 (`But me?`: depth 0.6, dur 2.4, lead −0.05) multiplying on top. v3 adds what v2 missed: the bed is normalised to RMS (`BED_DB = -25.0` dBFS RMS at 100%), the `tension` bed carries octave/third harmonics plus an A-minor pad in the 175–520 Hz band (the old 55–131 Hz drone held 92% of the energy and was inaudible on a phone speaker), and the six sub-only cues (heartbeat, thud, stamp, gulp, boing, alarm) get a harmonic layer. Rebuilt 2026-12-31 with the `boy_next` narration: `data\mix.wav` 167.22 s, 161 cues, measured −14.5 LUFS, TP −1.0 dBTP pre-AAC (final MP4 −14.6 LUFS / TP −0.8 dBTP; decoded MP4 audio vs `data\mix.wav` corr 0.99984, 0-sample lag, RMS −14.85 vs −14.83 dBFS, 2026-12-31). Details: `..\..\tools\README.md`. Cases 01/02 stay on the old mix and are not touched.
- **Measured voice:** 2026-12-29 local Kokoro `am_liam` ×1.335 via the in-this-town bridge (`voice.py` → `words.py`, whisper.cpp turbo `-fa`): 167.22 s, 87 lines, 707 words → 255.2 WPM over the spoken span. **2026-12-31 owner voice lock:** the same narration was passed through ffmpeg `rubberband=pitch=1.40:tempo=1.0` → `boy_next` (young-male narrator), duration bit-for-bit unchanged, so `data\lines.json`, `data\words.json`, `data\cues.json` timings stay valid. `data\narration.wav` now holds `boy_next`; the old take is backed up at `data\_vo_amliam\narration.wav` (not tracked in git — do not commit it).
- **Music dip:** line 22 (`But me?`, 46.81–47.39 s), window 46.76–49.16 s.
- **Camera pass (2026-12-31, owner direction):** in `src\shots.js` the `shoot()` helper forces non-macro shots to `fov >= 36` and `minD >= 1.0` (non-macro default `minD` 3.85), amplifies authored dolly travel ×1.25 when `dlt >= 0.45 m` else pushes inward 0.72 m, and adds a ±0.20 m alternating lateral arc (`camSign`) so angle changes inside the shot. `LOOKS.paper` / `LOOKS.wall` plus the S38 phone, S53 hatch plate and two night inserts carry `macro: true` and keep their tight authored framing. S58 was pulled back/right and Wren turned to face camera (she was ~172° away, showing the back of her head behind Mum's arm); S59/S60 also face Wren out; S62 puts Wren on Mum's camera-side hip, raised and forward so her laugh clears Mum's arm. This pass lives only in this episode's `src\shots.js` (not yet in the engine example).
- **Render:** GitHub Actions only (`render-case03`, branch `case-03-home-note-true`), software GL `res=0.6`, 24 fps, 14 chunks + concat + `data\mix.wav` AAC 192k. Final run **52951103268 attempt 2** (commit `e1ea4a5`; attempt 1 failed only on chunk 6 `Chrome did not start`, rerun-failed-jobs succeeded, 14/14 chunks + join); QA frames `review\final\*.jpg`, sheets `review\final-sheet1..4.jpg`. Local frames are QA only.

## 5. Gates

1. [x] Novelty `CLEAR` recorded in `novelty.json` (2026-12-29; 4 queries incl. bare-rule re-run; re-check before publishing if after 2027-01-12).
2. [x] `rule13.py gate <episode> --stage script` → PASS (0F/0W, 2026-12-29; `gate-script.json`), lint 19P/0W/0F, pack 0E/0W.
3. [x] Production: `src\shots.js` rewritten for this story, `status.json` `shots: done`; cover built from a rendered frame (S39).
4. [x] Video gate `gate --stage video --video <mp4>` → PASS 0F/0W (`gate-video.json`); contact sheets and cover reviewed.
5. [ ] Owner GO → upload with `upload-pack.md` → log in `SEASON-01.md` and `analytics\videos.csv`.

## Rule 13 check

- [x] Nothing about Rule 13 is explained (clue only: yellowed note `Please excuse ______ for Rule 13.` with the name scribbled out, lines 30–32; "I've never asked.").

## FINAL v4 (2027-01-01)

- Idle doll body motion removed (`src/core/blocky.js`): natural per-doll blink + authored acting only.
- Camera kit v2 check: GitHub Actions run 53096089430 PASS, 64 shots, 0 issues (`CHECK OK`, commit 763b5af).
- Render: workflow `render-case03` run 53097668682 attempt 1, commit 763b5af, 14/14 chunks + join.
- `renders/case-03-home-note-true.mp4`: 167.21 s (2:47), 4013 frames, 1080x1920 24 fps H.264 High + AAC LC 48 kHz stereo, 5.49 Mbps, 114.8 MB; -14.6 LUFS, TP -1.1 dBTP; first-frame luma 148; captions bottom band 64/65 frames (0/65 mid); audio corr vs `data/mix.wav` 0.99980; mix v4 (161 cues, music duck 30% / SFX duck 55% under speech).
- Video gate: PASS 0F/0W (`gate-video.json`, 2027-01-01). Final sheets 1-4 re-inspected.
- Not uploaded - awaiting owner GO.
