# Top-5 note — tiny-spreadsheet-01-run-20261201

## Competition
- "Build a tiny spreadsheet, 1 December 2026", pot $150, 50 paid places, fee $0.
- Deadline 4 Dec 2026 06:00 WITA (2026-12-03T22:00:00Z). Opened 2 Dec 06:00 WITA.
- 3,563 submissions already (API detail, 2 Dec ~09:15 WITA). Quota for us: 0 made, 6/6 left today, can submit now YES.
- Scoring: 10 instances per set, each instance 1,000 points ONLY if every formula cell matches the
  key exactly (one cell off = 0 for that instance). Score = 1,000 x mean, max 1,000,000.
  Repo cap 8,192 bytes total. Runtime 60 s for the whole set, run twice, deterministic.
  Reward needs a score STRICTLY above the house baseline plain-eval 1.0.0 on the scored set.
  Final set drawn from drand round 34510812 (after entries close) — nobody knows it yet.

## Leaderboard / top 5 — what is readable
- NO public scores: RULES.md says each instance's points show to the entrant and the organisers
  alone. The API lists submissions (hunter + createdAt) with no scores. No top-5 entry can be
  read, so there is no leaderboard to copy. The readable "top 5" are the reference points the
  kit itself names:
  1. **plain-eval 1.0.0 (house baseline)** — the bar. MEASURED by me with grade-local on the
     practice set: **300,000** (i001, i002, i003 perfect = 3 x 100,000; i004–i010 all 0).
     It has the grammar and functions right but NO errors, NO coercions, NO cycles.
  2. **sheet.mjs (kit's evaluator, the key generator)** — 1,000,000 by definition, but NOT an
     entry: it is the harness's own file (22,350 bytes, ~3x the repo cap) and copying it would
     fail the transcript/authorship gate. It is the reference I read to learn the exact semantics.
  3. **HyperFormula** — named in RULES as a stronger public tool: 777,771 bytes minified
     (GPL-3.0), ~100x the cap, cannot be installed (no network, JS/TS source only). Unusable.
  4. **LibreOffice Calc** — named in RULES: a complete native app (MPL-2.0), cannot run here.
  5. **starter/main.ts** — a valid entry that answers 0 for every formula cell: 0 points.
- Practice-set families (from practice/reference/manifest.json, public by design):
  i001–i003 "plain" (no edge families — plain-eval gets these); i004 circular; i005 circular+errors;
  i006 circular+coercion; i007 circular+coercion+errors; i008 coercion+errors; i009 errors+coercion;
  i010 circular. The final set is drawn by the same generator, so the same families decide it.

## Target
- **1,000,000 on the practice set** (all 10 instances exact) — strictly above plain-eval's 300,000.
- The exact change that beats the baseline: a from-scratch full-SPEC evaluator implementing
  everything plain-eval misses — error values (#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!)
  with first-error spreading; toNum/toText/toBool coercions (incl. 15-digit number text, text→number
  with %, TRUE/FALSE); type-ordered (number < text < boolean) case-folded comparisons with blank
  coercion; #CIRC! via a static reference graph + cycle detection (edges through every reference
  and range, even in unevaluated branches); DATE/YEAR/MONTH/DAY serial bounds (61–2958465);
  VLOOKUP/INDEX/MATCH error cases (#VALUE!/#REF!/#N/A, column bounds); LEFT/RIGHT n<0 → #VALUE!;
  AVERAGE empty → #DIV/0!; SUM non-finite → #NUM!; COUNT counting booleans and coercible text;
  IF condition coercion; ranges as values → #VALUE!; bare words and unknown functions → #NAME?.
- Size: main.ts must fit ~7,400 bytes (repo cap 8,192 minus README ~650 + owner.json ~80 + paths);
  LICENSE is the starter's byte-for-byte so it counts 0. Runtime well inside 60 s (baseline: 0.2 s).
