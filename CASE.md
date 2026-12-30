# Case 04 — In This Town, The Canteen Bills Your House

- **Slug:** `case-04-canteen-tab` · **Case:** 04 · **Episode title:** The Rule Files — Case 04
- **Lane:** The Rule Files (flagship, vertical 9:16, 2:10–2:50) · **Story lane:** school (second school episode after Case 03)
- **Novelty verdict:** `CLEAR` (2026-12-29) — see `novelty.json`, `..\..\research\novelty-batch-03.json`, `..\..\research\novelty-bare-rule-recheck.json`, `..\..\research\novelty-batch-03-web.md` (script-safe now; publish-safe to 2027-01-12, bare-rule re-run before publishing if later)
- **Script:** written (85 lines, 628 spoken words; voice `am_liam` ×1.335 = 151.41 s / 2:31 at 250.1 WPM; "But me?" at line 19, 33.88 s) · **Shots:** `pending` — `src\shots.js` is still the engine example; do not render until it is rewritten
- **Lint / package:** 19 pass, 0 warn, 0 fail; package 0 errors, 0 warnings · **Script gate:** PASS (0 fail, 0 warn, 2026-12-30)
- **Title:** `In This Town, The Canteen Bills Your House` (42 chars) · alt: `In This Town, Unpaid Lunch Comes Off Your House`
- **Status:** script-gated (2026-12-30). Voice + timings done (`data\narration.wav` 151.41 s, `data\lines.json`, `data\words.json` 628 words); carries the engine fixes from 2026-12-29: captions `CAP.y = 1530` (bottom-centre), `tools\mix.py` = Rule 13 **mix v3**, `subs: false`. Shots next, then GitHub Actions render + video gate + owner GO.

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
- **Cover concept:** Bea (11, dark bob with a clip, bottle-green school jumper) at the end of her street, panic face, school bag slipping off one shoulder; behind her the house with its front door missing — an open doorway into a dark hall with the stairs just visible, loose bricks under the kitchen window. Bone-white ALL-CAPS `THE DOOR IS GONE` (GONE in warning red), `RULE 13 TOWN` lockup, `CASE 04` plaque. Build after render from a full-res doorway frame (`tools\make_cover.py`, `cover.png` 1280x720 + `cover-vertical.png` 1080x1920); check at 120 px.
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

- **Locked look (same as Case 01 v2 / Case 02 v3 / Case 03 v3):** voice `am_liam` ×1.335; captions bottom-centre `CAP.y = 1530` (engine default), `subs: false`, `upper: false`; `outro` 0.45 s, `lead` 0.05 s, `gap` 0.24 s; no opening fade (frame 0 luma > 40); natural colour, no glow rings; 1080x1920, 24 fps CPU profile.
- **Audio (Rule 13 mix v3, engine default):** `tools\mix.py` = engine `example\tools\mix.py` = `..\..\tools\mix_v3.py`. Line-keyed duck from `data\lines.json`: bed 100% in gaps, 35% while a line speaks, 30 ms pre-roll / 150 ms release; one `musicDips` event at line index 18 (`But me?`, 33.88 s; depth 0.6, dur 2.4, lead −0.05) multiplying on top; bed RMS-normalised at `BED_DB = -25.0` dBFS RMS; harmonic tension bed; harmonic layer on the six sub-only cues. See `..\..\tools\README.md`.
- **Measured voice (2026-12-30, local Kokoro via the in-this-town bridge: `voice.py` → `words.py` with whisper.cpp turbo `-fa`):** 151.41 s, 85 lines, 628 words, 250.1 WPM over the spoken span (150.67 s); outputs `data\narration.wav` (24 kHz mono), `data\lines.json`, `data\words.json` (628 words; whisper heard 626), `data\words.txt`.
- **Music dip:** line 18 (`But me?`, 33.88–34.47 s), window 33.83–36.23 s.
- **Render (not started):** GitHub Actions only (14 chunks + join with `data\mix.wav`), software GL `res=0.6`, 24 fps. Local frames are QA only.

## 5. Gates

1. [x] Novelty `CLEAR` recorded in `novelty.json` (2026-12-29; 3 queries + bare-rule re-run; re-check before publishing if after 2027-01-12).
2. [x] `rule13.py gate case-04-canteen-tab --stage script` → PASS (0F/0W, 2026-12-30; `gate-script.json`), lint 19P/0W/0F, pack 0E/0W.
3. [ ] Production: rewrite `src\shots.js` for this story, set `status.json` `shots: done`; build cover from a rendered frame.
4. [ ] Video gate `gate --stage video --video <mp4>` + contact-sheet and cover review.
5. [ ] Owner GO → upload with `upload-pack.md` → log in `SEASON-01.md` and `analytics\videos.csv`.

## Rule 13 check

- [x] Nothing about Rule 13 is explained (clue only: one white square older than the school, `Rule 13` pencilled in the corner, nobody rubs that one off — lines 7–9, 11.05–16.43 s).
