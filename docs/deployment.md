# Deployment

Platform: GitHub Pages, repository `ktzung/thcs-ai-nghe-an-2026`; branch `main`, published directory `/docs`. The recorded survey and Olympia service is a separate ChatGPT Site. Static files have no runtime API secret.


## Question-bank application practical assignment D · 6 December 2026

Public route: `/de-thi/ngan-hang-cau-hoi.html`; the practical assignment landing features it alongside the existing 13-subject A/B/C briefs. The new assignment requires a working teacher application: 30 reviewed questions (20 MCQ, 10 essay), a topic/level/type matrix, multiple exam codes, configurable headings/motto, real PDF/DOCX student/teacher outputs and a print-dialog flow. It includes five context-aware prompts, a six-step process, twelve acceptance scenarios and a separate 100-point rubric.

The complete sample app is now at `/ngan-hang-cau-hoi/`: 180 authored questions across six profiles, editable banks and additional profiles, approval/archive filters, matrix generation, seeded shuffling with answer remapping, configurable letterheads, immutable saved papers, real PDF/DOCX/ZIP output, browser printing and JSON backup/validated merge. Each profile has 20 MCQ + 10 essays across two topics and three levels. Preschool material targets teacher professional scenarios, not written exams for children.

Custom data remains in localStorage on the current browser; this is not a shared confidential exam service. It catches persistence failure and retains malformed originals for recovery before overwrite. Student output uses public-field allowlists; teacher files carry explanations and weighted rubrics. PDF embeds local Be Vietnam Pro; DOCX contains editable OOXML with Times New Roman. Print opens the device dialog; physical paper output requires an available printer. The online-only policy permits only app-generated output controls inside this route, not downloads of existing learning resources. Native survey/statistics authentication and data are untouched.

App sources: `docs/ngan-hang-cau-hoi/{index.html,style.css,app.js,core.js,bank.json}`. Exporter source/build: `scripts/question-bank-app/{export-entry.js,build-exports.mjs}`. Published self-contained `export-lib.js` bundles docx, pdf-lib, fontkit and fflate; runtime licenses live beside it. Rebuild with `node scripts/question-bank-app/build-exports.mjs` using the module paths documented in that script; run `node scripts/question-bank-app/check.mjs`. Generated QA files stay under ignored `.build/question-bank-app/`.

Source brief: `scripts/de-thi/question-bank-assignment.html`. Build/integrate with `node scripts/build_question_bank_assignment.mjs`, then `python3 scripts/enforce_online_only.py`. `build_de_thi.mjs` calls the integrator so regeneration retains the new assignment. Run `node scripts/check_question_bank_assignment.mjs` for generator/content checks. Browser QA covers context substitution/copy/reload, header changes, two codes, missing-bank and wrong-total errors, answer review and responsive layout. No production learner data is submitted.


## Survey V3 entry-point contract

The [survey landing](https://ktzung.github.io/thcs-ai-nghe-an-2026/khao-sat.html) keeps the existing native survey origin and QR code. The public form is not hosted by GitHub Pages; publish its matching native Site version before updating this entry point.

- Entry V3: 53 questions in four sections (16 context/infrastructure, 20 competency self-ratings, eight AI/safety, nine needs/product questions), followed by review and consent; 50 questions are required. The learner provides name, unit, training class and school level without signing into ChatGPT. Pairing code, completion conditions and contact email are optional.
- End V3: /cuoi-khoa, 58 questions, reusing the 20 V3 self-ratings plus reflection. Learners use the same assigned code and training class when a paired comparison is intended.
- Historic pairing: /phieu-cu/cuoi-khoa serves the retained V2 instrument for learners whose entry response used V1/V2. Keep old definitions and results; V3 uses distinct F item IDs and must not be converted to the legacy CD scores.
- Privacy: instructor management and exports remain behind /quan-ly; no learner records or credentials are stored in this repository. Drafts stay in the active form tab until submission. A receipt is issued only after the native service confirms storage.
- Online-only: do not reintroduce learner download, print, offline-file or export controls. Keep the native-origin links and assets/qr-khao-sat.png unchanged so previously shared links and QR codes continue to open the upgraded form.

Native survey publication: Site version **6**, questionnaire **3.0**, source commit **92cc8941fecade278fac08c97eaef7c2756cfb5e**; the Sites deployment returned **succeeded** at the existing public origin. The original DB binding and instructor access were retained; deployment packaging excluded local development variables, fixtures and build evidence.

Landing validation passed **46 checks** at 390/768/1280/1440 px: the four section counts, native entry/post/legacy/admin destinations, keyboard skip target, online-only controls and responsive width. No JavaScript errors, downloads or non-GET requests occurred. The QR PNG/SVG, Studio catalog, course question bank and canonical slide data matched the previous committed bytes.

Verify the exact resulting Pages commit and live file hashes at publication; deploying Pages alone does not update the native service.

## Full 200-question assessment · 6 December 2026

Current entry: `/kiem-tra-cuoi-khoa/`. Its recorded-exam button opens the native `/kiem-tra-200` route. Each recorded paper contains **all 200 MCQs**, module quotas 34/34/33/33/33/33, two points each, maximum 400. The server saves each choice and position and rejects submission at 0 or 199 answers. Same-browser resume uses a separate signed seven-day guest session; no ChatGPT sign-in is required. Completed attempts freeze their 200-question review.

The static practice defaults to 200 questions; optional shorter/per-module rounds remain formative and browser-local, scored out of 100. Its storage key is versioned separately, retaining old drafts. Source V4 120-question snapshot and Olympia core remain unchanged. Bank `c4020986174d20e1` has 200 correct-answer explanations, 600 distractor explanations and 367 rendered lesson references.

GitHub Pages: commit `f3c00c0fba3dd5aa47c4211d2f63fbb37384f361`, [run 47584233606](https://github.com/ktzung/thcs-ai-nghe-an-2026/actions/runs/47584233606) succeeded; matching Pages build **built** at `2026-12-05T23:47:36Z`. Live smoke matched **10/10 files** by SHA-256/HTTP 200. The browser displayed default question 1/200 and the exact recorded `/kiem-tra-200` launcher inside the iframe; the public native intake opened without ChatGPT login. No production attempt was started.

Native full-200 publication: **Site version 14**, source **3d322ac1bc0d712988781e2292fcaab7f0e8a042**; deployment `appgdep_6b14a22375408191b299396ba9cec8af` returned **succeeded**. Runtime secret revision 1 and the original DB binding were retained. The helper-built archive excluded development secrets and test data.

Instructor `/#admin` has separate **200-question** and **Olympia** tabs, preserving existing sign-in and instructor code. The 200-question tab supports cohort/search/date/status filters, active/completed counts, mean submitted score, six-module statistics, full attempt detail and streamed CSV. Shared lock/retake settings apply to both, with attempt counts separate. Native migration `0005_reflective_the_order.sql` adds only `course_attempts` and indexes; no old table or migration is modified. Survey V3 management remains at its existing `/quan-ly` destination.

Validation: 894 browser assertions for practice and 1,065 local API/SQLite checks, including two complete 200-answer papers, 400/400 and 0/400, 199-answer rejection, ownership, resume, lock/limits and private statistics/CSV. Existing game scoring/content/controls passed locally. Manual UI checks used only local synthetic data, including a prepared 199-answer fixture and final UI submission/review/export. No production learner result was created. Canonical Web Slide parity: all 15 runtime files unchanged; Office/PDF download controls remain hidden.

Bank source reproduction: `python3 scripts/expand_course_bank.py` before `build_course_assessment.py`; then run `enforce_online_only.py` last. [Content review](../scripts/assessment/bank-200-review.md) and [implementation plan](../plans/2026-12-06-full-200/plan.md).

## Previous 120-question release (historical)

**Published and verified.** GitHub Pages built commit `e74f58f51e32747ef7b09c72f53953f4692d281a` successfully at `2026-12-05T17:52:45Z` (6 December, 00:52:45 UTC+7). The matching Pages receipt and 26-path live SHA-256 comparison are recorded below. The recorded assessment service independently deployed Site version 13 / game version 4.

| Entry | Contract |
| --- | --- |
| [Studio](https://ktzung.github.io/thcs-ai-nghe-an-2026/studio/) | 161 resources / 14 groups / 21 product types; levels `mn=8`, `th=14`, `thcs=124`, `thpt=15`. Preserve the latest 124-resource set including STEM and add the 37 all-level resources. Seven tabs per product, with a 12–22-question assessment pool and 8 questions per round. |
| [Course knowledge check](https://ktzung.github.io/thcs-ai-nghe-an-2026/kiem-tra-cuoi-khoa/) | Source bank: 120 questions, 20 per module, comprising 119 MCQs and one keyword. The static practice UI uses the 119 MCQs; its default round balances 36 questions at six per module and scores out of 100. Drafts, answers and review stay browser-local; practice is not a submitted class result. |
| [Recorded Olympia](https://nghe-an-hoc-lieu-so-2026.hieu-ta-chi-7423.chatgpt.site/#olympia) | Separate native service: 20 questions in four rounds, maximum 400 points. Deployed game version 4 freezes the 47-question v3 bank for historic attempts; keep version-specific grading, records, access rules and attempt limits. |
| [Practical assignments](https://ktzung.github.io/thcs-ai-nghe-an-2026/de-thi/) | Preserve the subject product briefs. The homepage hero and shared navigation now target the knowledge-check route; practical assignments remain separately linked. |
| [Primary Web slides](https://ktzung.github.io/thcs-ai-nghe-an-2026/bai-giang/) | Preserve all 132 canonical content slides / 140 viewer screens, 72 lesson mappings, 13 document readers and the current 25 SVG models. |

Authenticated instructor destinations: [Olympia/statistics admin](https://nghe-an-hoc-lieu-so-2026.hieu-ta-chi-7423.chatgpt.site/#admin) and [survey management](https://khao-sat-ai-thcs-nghe-an-2026.hieu-ta-chi-7423.chatgpt.site/quan-ly). Keep credentials, PINs and tokens out of documentation and public files. Deploying Pages alone does not update the native Site.

## Current rebuild order

Run from the repository root with Python 3.12+. Serialize the generators because they share portal navigation and integration files:

```sh
python3.12 scripts/build_studio.py
python3.12 scripts/expand_course_bank.py
python3.12 scripts/build_course_assessment.py
python3.12 scripts/enforce_online_only.py
```

The order is **Studio → course assessment → online-only finalizer**. The finalizer must be the last generation step even when a builder invokes it internally. With source inputs fixed, repeated generation has been checked for stable output; compare the generated-file hashes when changing a builder. Runtime QA or thumbnail rendering may update private `.build` evidence and should not be confused with a change to published source. Do not restore old offline-pack commands from the historical sections as current release steps.

The current learner interface provides online viewing and interaction without resource download, print or export controls. Prompt copy, browser-local drafts and authenticated instructor statistics/exports retain their existing functions. Preserve old packages/history privately or in their established archives, without advertising withdrawn resource copies in current navigation. This interface policy does not claim that a browser prevents copying visible content.

The bank sources are `scripts/assessment/course-questions.json`, `reference-map.json` and the historic comparison snapshot `course-questions-v3.json`. The historic question files are repository source and are not a confidential bank; do not copy them into the Pages assets. Actual learner results reside in the native Site’s private database, outside this repository. The two 4C corrections, `w31` and `s32`, belong to the new bank; historic attempts continue to receive v3 wording and answers. Root integration converts relative slide references for the target service. In source `canonicalReferences`, `slideNumber` is chapter-local; `reference-map.json.globalSlide` and the rendered Web Slide labels use the global viewer screen.

## Verified checks

Serve the candidate locally, then use the distinct base paths expected by the suites:

```sh
python3 -m http.server 8765 --directory docs
```

In another terminal:

```sh
BASE_URL=http://127.0.0.1:8765/studio/ node scripts/qa_studio.mjs
BASE_URL=http://127.0.0.1:8765/ node scripts/qa_all_levels.mjs
BASE_URL=http://127.0.0.1:8765/ node scripts/qa_course_assessment.mjs
```

Set `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` to the local Playwright module and browser when required. Add `--thumbs` to Studio QA only when intentionally regenerating its preview images.

| Evidence | Result |
| --- | --- |
| `.build/studio/qa-report.json` | PASS, 6,296 checks across 161 resources; zero unexpected downloads. |
| `.build/studio/all-levels-report.json` | PASS, 1,358 checks; zero page errors, failed local assets or downloads. |
| `.build/assessment/qa-course-report.json` | PASS, 570 checks over 119 practice MCQs sourced from 120 authored questions; zero errors or non-GET requests. Recorded-service navigation was intercepted, with no production result submission. |
| Native content and scoring review | PASS: 120 questions, 357 wrong-option feedback entries, 287 references, 400-point rules and V1–V3 grading/data preservation. |

The combined browser count is **8,224 PASS**. Code review is **READY**. These receipts cover implementation and regression behavior, not classroom effectiveness. Public deployment is established separately by the receipts below.

Browser smoke also opened the live Studio preschool example with seven tabs, its eight-question assessment and reset/new-round controls; the knowledge check displayed a question, explanatory feedback and Web Slide references. The native version-4 intake opened without a production attempt.

The final production browser smoke clicked both the prominent homepage card and the menu knowledge-check entry: each opened a visible question with four options; starting a new round displayed question 1/36.

## Release receipts

| Gate | Evidence |
| --- | --- |
| Final scope and secret scan | PASS across 666 changed files, including 91 untracked files; staged bytes matched the scanned files. No credentials, learner results, private build outputs or new native server code were staged. `git diff --cached --check` passed. |
| Source and fast-forward push | Implementation [`5aebd82`](https://github.com/ktzung/thcs-ai-nghe-an-2026/commit/5aebd820ddc800bb7f6439b5155c54bde54e76d1); release tip `e74f58f51e32747ef7b09c72f53953f4692d281a`, pushed to `main` without rewriting history. |
| GitHub Pages | [Actions run 47550309355](https://github.com/ktzung/thcs-ai-nghe-an-2026/actions/runs/47550309355) succeeded; [Pages build 1435144681](https://api.github.com/repos/ktzung/thcs-ai-nghe-an-2026/pages/builds/1435144681) is `built` at the exact release SHA, updated `2026-12-05T17:52:45Z`. |
| Live files | At `2026-12-05T17:53:07Z`, all 26 checked paths returned HTTP 200 and matched committed SHA-256 bytes: homepage, knowledge-check HTML/bank/JS/CSS, Studio catalog and engines/assessment/workbench, STEM and preschool examples/preview, visual model assets, primary slides and the online-only guard. Live catalog: 161 resources / 14 groups / 21 types. |
| Recorded assessment service | Site version 13: `DEPLOY SUCCEEDED`, source prefix `bb9acd64`; production footer `olympia-4`, 20 questions / 400 points. Anonymous admin-data and game-admin probes remained denied (401 / 403); public policy returned 200. Existing records and settings were retained; no production test result was submitted. |
| Final entry-point correction | [`e74f58f`](https://github.com/ktzung/thcs-ai-nghe-an-2026/commit/e74f58f51e32747ef7b09c72f53953f4692d281a) routes the prominent homepage card to visible knowledge questions, preserves the separate practical link and aligns navigation `href`/`data-online`. Enhanced course QA passed 570 checks. |
| Final copy corrections | [`e998b58`](https://github.com/ktzung/thcs-ai-nghe-an-2026/commit/e998b58) corrects four spacing issues in labels/templates. Two rebuilds produced stable output; bank version `4479b87263f18bb8`, JavaScript and CSS were unchanged. |

For future releases, repeat the scope/secret scan and matching-commit Pages check, then verify live files without creating production attempts. Keep QA receipts private, historic comparison snapshots outside Pages assets and native records/settings intact.

Rollback uses a new revert commit, not history rewriting. Keep the latest STEM/all-level union, old learning URLs and version-specific question banks when diagnosing a release; do not replace them wholesale with older source snapshots.

## Historical deployment notes · superseded where stated above

The following sections preserve previous build and release history. Older downloads, print/export instructions, resource counts and offline checks apply to those historical releases only. The current rebuild order, online-only sharing contract and release receipts above take precedence.

Platform: GitHub Pages, repository `ktzung/thcs-ai-nghe-an-2026`.

URL: https://ktzung.github.io/thcs-ai-nghe-an-2026/

Pages uses the `main` branch, `/docs` directory, legacy branch build. There is no frontend build step and no runtime secret. Commit verified static files and push to `origin/main`; inspect `gh api repos/ktzung/thcs-ai-nghe-an-2026/pages/builds/latest` until the build succeeds, then verify the new paths.

Subject studio hub: https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/

The builder also calls `build_teacher_workspaces.py`; subject-specific daily-work content is in `subject_workflows.py`. It adds six filled recipes per subject with static HTML/MD examples, guides and prompts. Browser behavior is in `workflows.js`/`workflows.css`. KaTeX JS/CSS is vendored with its MIT license and fonts with their OFL 1.1 notice and is not fetched from a CDN at runtime.

Regenerate static subject pages and their offline package:

```sh
python3 scripts/build_subject_studio.py
python3 scripts/integrate_subject_studio.py
```

The page content source is `scripts/subject_content.py`; the builder generates HTML, diagrams, downloadable prompts and teaching kits. `docs/mon-hoc/assets/studio.js` and `studio.css` are maintained directly. The buildless pages need no dependencies.

Preview: serve `docs` locally. Run `scripts/qa_subject_studios.mjs` with Node and Playwright; its optional `BASE_URL` selects a preview or production base ending in `/`. `BROWSER_EXECUTABLE` can override the local browser path.

Rollback: revert the relevant published commit and push a new commit. Do not rewrite branch history or delete earlier learning resources/releases. The survey data service is a separate ChatGPT Site; it is unaffected by static subject pages.


### Task-first interface · 28 November 2026

The homepage is a compact starting screen. Full slide viewing is at `khoa-hoc.html`; `hoc-lieu.html` separates resource search, live examples and downloads. Existing homepage fragments route to their corresponding destinations. Shared navigation and styling are in `docs/assets/ui.js` and `ui.css`.

All thirteen subject pages have teacher and lab areas. The teacher area keeps six jobs and three panes; `workflows.js` supports legacy `#viec-<id>` links and shareable `#viec-<id>/<pane>/<document>/<page>` states. Back/Forward, draft editing, guide progress and preview position are retained. `office-viewer.js` adds an in-page large viewer and moves auxiliary formats into “Tải thêm”.

`scripts/build_subject_studio.py` calls `upgrade_ui.py` after the original content and Office integration, before packaging. The existing two-command rebuild above remains supported. To apply interface changes to existing content without regenerating Office files:

```sh
python3 scripts/upgrade_ui.py
python3 -c "import sys; sys.path.insert(0, 'scripts'); from build_subject_studio import package; package()"
python3 scripts/integrate_subject_studio.py
```

`docs/versions/ui-v2/index.html` and its original `site.js` preserve the previous homepage and are also the source for the existing course/resource sections. `Bo_san_pham_13_mon_v3_Office.zip` is the exact pre-upgrade Office package. The current `Bo_san_pham_13_mon.zip` includes the new interface plus all editable files, PDFs, previews and lab assets. Existing releases and earlier V1/V2 packages stay intact.

Validation: `qa_task_ui.mjs` exercises the task navigation, three panes, Office previews, draft/route restoration, legacy URLs, shared headers and 5 responsive widths. `qa_subject_studios.mjs` covers the original lab calculations and interactions; `qa_teacher_workspaces.mjs` covers all 78 prompts, guides, authored quizzes and storyboards. `qa_ui_integrity.py` checks local links and package contents; when `.build/ui-v3/baseline.json` exists it also verifies pre-upgrade path and file preservation. Set `BASE_URL`, `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` as needed for the browser checks.


### AI Creative Teaching Lab for Literature · 28 November 2026

`docs/mon-hoc/ngu-van/sang-tao/` adds 60 resources across ten categories, six each, with twelve flagship examples. The static gallery separates authored showcase data, source records, prompt specifications, rendering families and application state. Existing six-job studios, Office/PDF/MD/TXT URLs, QR slides and the survey service retain their contracts.

The gallery offers library, resource, studio, saved collection and guide screens. A resource has seven sections and opens on its authored product. Drafts and versions use the `nv-creative-v1-*` local-storage namespace. There is no server-side AI call or API key. Shared chrome and local fonts come from `docs/assets/`; module-only styles and behavior stay under `sang-tao/assets/`.

The prompt engine is shared by the browser and the generated TXT files. A changed work, author or source must remove context inherited from the authored example, including pedagogy, constraints, evidence checks and provenance. A custom source-reference field accompanies copied/exported prompts. The authored showcase remains the example; it does not pretend to be new AI output after editing prompt inputs.

Teacher and student HTML/JSON are separate exports. Student payloads omit instructor-only analysis as well as fields hidden visually. Self-check games intentionally keep answers and feedback for offline use; these files are not secure examination delivery.

Rebuild sequence:

```sh
python3 scripts/build_literature_lab.py
node scripts/build_literature_prompts.mjs
node scripts/render_literature_artifacts.mjs
python3 scripts/build_literature_lab.py
python3 scripts/build_literature_package.py
python3 -c "import sys; sys.path.insert(0, 'scripts'); from build_subject_studio import package; package()"
node scripts/audit_literature_prompts.mjs
node scripts/qa_literature_lab.mjs
python3 scripts/qa_literature_pdf.py
REQUIRE_PDF=1 node scripts/qa_literature_completion.mjs
python3 scripts/qa_ui_integrity.py
```

`render_literature_artifacts.mjs` creates actual artifact WebP previews and teacher/student PDFs from the shipped HTML. Native printing must expand the authored content and preserve mode-specific references and learner responses; renderer controls do not define the printed content boundary. Set `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` when the runtime is not discoverable. Set the browser QA `BASE_URL` to the exact local or published module under test.

`scripts/integrate_literature_lab.py` maintains generated entry links from the Ngữ văn page, homepage, subject hub, resource catalog and downloads. The current Ngữ văn ZIP includes the creative lab plus the original Ngữ văn studio and its editable files. Rebuild the 13-subject package after integration so its advertised download includes the lab too. Preserve `Ngu_van_sang_tao_v1.zip` and `Bo_san_pham_13_mon_v4_UI.zip` as the pre-update packages; keep older releases and earlier Office files intact. The existing UI/subject builders call the integration hook so regeneration does not erase the entry.

Run evidence lives in `.build/literature/`; `docs/mon-hoc/ngu-van/sang-tao/KIEM_DINH.md` records the validated scope and limits. Do not derive a 90/100 or 94/100 quality claim from schema completeness or checklist counts. The local release candidate passed 2,001 completion checks: 120 artifact mounts, 120 PDF checks and 360 download checks; both extracted ZIPs ran their tested core workflows with no network requests or page errors. The separate 137-check interface run passed at five widths. PDF text inspection covered 120 files / 338 pages with no detected blank pages or missing IDs. The UI integrity run checked 22 pages / 990 links and retained 1,491 old paths plus 1,306 unchanged protected files. These results do not mean every PDF page was visually reviewed or that teaching effectiveness was measured. The final PDF pass verifies complete matching option banks and teacher explanations, all lexical entries/story branches, and usable plan first pages. All 42 pages of the 14 PDFs affected by these print corrections were rendered and visually inspected. Freeze packaged documentation, rebuild both ZIPs and compare repeated-run SHA256 before publication; the matching-commit GitHub Pages receipt remains a separate gate.

Both current ZIP packers use fixed entry metadata and sorted files through `scripts/deterministic_zip.py`. Identical source-file bytes produce identical ZIP bytes; the release check compares two package runs by SHA256. This does not promise a byte-identical end-to-end render: Chromium-generated PDFs can carry their own metadata before packaging.


### Practical exam interface · 28 November 2026

The module at `/de-thi/` retains its index and thirteen subject URLs, three product groups per subject, the 100-point weighting (30/25/20/15/10), pass threshold 50 and criterion floors 15/30 and 12.5/25. Its new interface uses the existing local course font, navy/teal palette and thirteen authored subject illustrations. The subject catalogue adds accent-insensitive search and category filters. Subject pages add a persistent product choice, optional lesson-context fields, collapsible prompts, progress and a Markdown self-check export. These are browser-local functions; this module does not receive submissions, call an AI service or award grades.

Requirements now distinguish mandatory repairs from numerical deductions, and request three documented review decisions rather than three forced edits. Answer keys are separated from learner documents, except explicitly formative self-practice pages. The Toán/Ngữ văn/Tiếng Anh/Tin học suggestions remove unsupported book-unit labels or universal scheduling claims. The physical-education brief no longer asks an agent to infer recovery time from two heart-rate readings or receive named health lists. These are authored practice briefs; the instructor still verifies curriculum/source fit and assessment plans.

Rebuild:

```sh
node scripts/build_de_thi.mjs
python3 scripts/package_de_thi.py
node scripts/qa_de_thi.mjs
```

`PLAYWRIGHT_MODULE`, `BROWSER_EXECUTABLE` and `BASE_URL` can select the local test runtime/browser/host. The dossier packer generates thirteen reproducible blank ZIPs with exactly four top-level items; no checkboxes are precompleted. The old module is preserved at `/de-thi/tai-ve/De_thi_phien_ban_1.zip`. Do not overwrite that archive during regeneration. It is a module snapshot, not the complete course website.

Local verification: 260 browser assertions across fourteen pages at 375/768/1024/1440px, 43 unique local links, search/empty/reset states, group and draft persistence, TXT equality, partial/completed self-check exports, blocked clipboard selection, keyboard skip link, no-JavaScript content and malformed storage. No page errors or horizontal overflow were detected. A representative ten-page Toán print was text-checked for all three prompts and visually inspected; this does not assert that every subject's printed pages were visually reviewed. Run evidence is under `.build/de-thi/`. Publishing requires a matching-commit GitHub Pages build and a live smoke check.


### Primary Web slides · 3 December 2026

`/bai-giang/` is the primary lecture, copied byte-for-byte from `THCS_AI_PEDAGOGY_TRAINING/10_WEB_SLIDES/index.html` and `assets/`. The extractor under `build/` is not public. It contains 132 content slides and 140 viewer screens, with chapter entry screens 3, 26, 49, 74, 97, 120. The homepage, course iframe, chapter cards and resource catalog use this deck. The ZIP `resources/slides/Bai_giang_Web_THCS_2026.zip` contains the same runtime and local fonts; unzip and open `index.html`. The Web-only ZIP contains the viewer and fonts. Current editable PowerPoint/PDF exports are retained locally for the instructor and are not published.

Regenerate the integration and ZIP with:

```sh
python3 scripts/promote_web_slides.py
# Or choose another source explicitly:
python3 scripts/promote_web_slides.py --source /absolute/path/to/10_WEB_SLIDES
```

Without the sibling authoring directory, regeneration uses the checked-in `docs/bai-giang` runtime. `upgrade_ui.upgrade()` calls this integration last, so rebuilding the site does not restore the old course viewer. Running the integration twice produces identical published output.

Older course pages, the V5 resource catalog, PDFs, slide previews and releases are preserved. The old course viewer is available only from the version archive at `versions/khoa-hoc-truoc-20261203.html`; it uses an isolated V5 catalog. It is not presented as the current lecture or loaded on the current course page. Subject examples, exams and survey services retain their existing paths.

Validate with `python3 scripts/check_primary_course.py`, JS syntax checks, and browser checks for the homepage, embedded/standalone presentation, all six chapter links, search/keyboard controls, mobile layout and current resource filters. Publish through the existing `main` → `/docs` Pages build, and require its commit to match the pushed commit before declaring success.


### Local synchronized PowerPoint/PDF copies · 3 December 2026

The six native exports remain in the instructor's local `02_PRESENTATIONS/Ban_dong_bo_Web_20261203` folder outside this repository's Pages source. Page counts including chapter dividers are 23/23/25/23/23/21. The authoring and parity-check scripts remain available for local maintenance; public publication through `publish_course_exports.py --publish` is disabled. Never restore the former `resources/slides/web-20261203/` folder or download controls without a new instructor instruction.

### Web-only course sharing · 03 December 2026

Instructor correction supersedes the native export publication instructions above. The current course exposes only Web Slide links and its Web-only ZIP. Current synchronized PPTX/PDF exports and their bundle/manifest were removed from `/docs`; local instructor copies are retained outside the Pages source. `publish_course_exports.py --publish` refuses public export. Do not reintroduce Office/PDF controls or bundle links when rebuilding. Older archive files and Git history are not erased; hiding/withdrawing current files does not revoke previously downloaded copies. Run `check_course_downloads.py` to verify this contract and `check_primary_course.py` to verify the current Web course.

### Visual Web learning space · 03 December 2026

`/truc-quan/` adds 21 authored SVG models across 13 subject groups and four suggested school stages (3 Mầm non, 6 Tiểu học, 6 THCS, 6 THPT). Each has an interactive model, input/output, a short classroom sequence, reference outcome, self-comparison and an editable prompt. Calculations run locally; prompts do not call an AI service. Notes/criteria are browser-local, not instructor statistics or automatic marking. Sources for water, runoff, circuits and historical dates appear inside the applicable examples. Hypothetical data and model limits are explicit.

Content is in `scripts/visual_content.py`; models/UI are maintained under `docs/truc-quan/assets/`. Build with `python3 scripts/build_visual_library.py`, which integrates homepage/library/13 subject entries and creates `resources/visual-web/Khong_gian_truc_quan_Web.zip` with local fonts and license. Existing course/survey/auth/exam data is untouched. Existing large subject ZIPs are retained; the new visual space has its own offline package. Single-model HTML exports embed the model, controls and current values in one file. External source/subject links need network; models and prompt generation do not.

Checks: `node scripts/qa_visual_models.mjs` exercises 24 numerical scenarios and all 21 self-contained exports. `python3 scripts/qa_visual_web.py` uses an isolated agent-browser session to exercise 21 deep links at desktop/mobile widths, filters, tabs, browser-local notes, custom-prompt provenance, actual downloads and the extracted offline ZIP with networking disabled. Its paths/session can be adapted for another machine. Private screenshots/reports remain under `.build/visual-web`; they are not public learning assets. Re-run current Web-only course checks after integration.

### Online-only learning resources · 04 December 2026

The instructor withdrew offline downloads for learning resources that already have Web versions. `scripts/enforce_online_only.py` removes the four current public packs (Web Slide, 21 visual models, 13-subject studio, Literature creative space) after preserving identical local copies in the instructor workspace. It sanitizes static controls/catalog links and installs `assets/online-only.js` to hide dynamically rendered resource-copy controls. The policy covers offline navigation, HTML/ZIP copies, and Office/PDF/Markdown copies of subject/slide resources; original web viewers and teacher/student interaction stay available. Source-reference links, native-only guides, prompt copy, personal JSON/TXT/CSV work exports and instructor statistics are outside this resource-copy restriction. This is the website's sharing interface, not a claim that browser content cannot be copied.

Run the policy finalizer last after any rebuild; the main generation scripts call it from their CLI entry points. Old archived packages remain preserved and are absent from current navigation. Current Web Slide core files remain byte-identical to their canonical source. The previous offline download checks describe the earlier release and no longer define the current sharing contract.
