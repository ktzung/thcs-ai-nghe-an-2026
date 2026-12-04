# Deployment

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


## Task-first interface · 28 November 2026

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


## AI Creative Teaching Lab for Literature · 28 November 2026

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


## Practical exam interface · 28 November 2026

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


## Primary Web slides · 3 December 2026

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


## Local synchronized PowerPoint/PDF copies · 3 December 2026

The six native exports remain in the instructor's local `02_PRESENTATIONS/Ban_dong_bo_Web_20261203` folder outside this repository's Pages source. Page counts including chapter dividers are 23/23/25/23/23/21. The authoring and parity-check scripts remain available for local maintenance; public publication through `publish_course_exports.py --publish` is disabled. Never restore the former `resources/slides/web-20261203/` folder or download controls without a new instructor instruction.

## Web-only course sharing · 03 December 2026

Instructor correction supersedes the native export publication instructions above. The current course exposes only Web Slide links and its Web-only ZIP. Current synchronized PPTX/PDF exports and their bundle/manifest were removed from `/docs`; local instructor copies are retained outside the Pages source. `publish_course_exports.py --publish` refuses public export. Do not reintroduce Office/PDF controls or bundle links when rebuilding. Older archive files and Git history are not erased; hiding/withdrawing current files does not revoke previously downloaded copies. Run `check_course_downloads.py` to verify this contract and `check_primary_course.py` to verify the current Web course.

## Visual Web learning space · 03 December 2026

`/truc-quan/` adds 21 authored SVG models across 13 subject groups and four suggested school stages (3 Mầm non, 6 Tiểu học, 6 THCS, 6 THPT). Each has an interactive model, input/output, a short classroom sequence, reference outcome, self-comparison and an editable prompt. Calculations run locally; prompts do not call an AI service. Notes/criteria are browser-local, not instructor statistics or automatic marking. Sources for water, runoff, circuits and historical dates appear inside the applicable examples. Hypothetical data and model limits are explicit.

Content is in `scripts/visual_content.py`; models/UI are maintained under `docs/truc-quan/assets/`. Build with `python3 scripts/build_visual_library.py`, which integrates homepage/library/13 subject entries and creates `resources/visual-web/Khong_gian_truc_quan_Web.zip` with local fonts and license. Existing course/survey/auth/exam data is untouched. Existing large subject ZIPs are retained; the new visual space has its own offline package. Single-model HTML exports embed the model, controls and current values in one file. External source/subject links need network; models and prompt generation do not.

Checks: `node scripts/qa_visual_models.mjs` exercises 24 numerical scenarios and all 21 self-contained exports. `python3 scripts/qa_visual_web.py` uses an isolated agent-browser session to exercise 21 deep links at desktop/mobile widths, filters, tabs, browser-local notes, custom-prompt provenance, actual downloads and the extracted offline ZIP with networking disabled. Its paths/session can be adapted for another machine. Private screenshots/reports remain under `.build/visual-web`; they are not public learning assets. Re-run current Web-only course checks after integration.

## Online-only learning resources · 04 December 2026

The instructor withdrew offline downloads for learning resources that already have Web versions. `scripts/enforce_online_only.py` removes the four current public packs (Web Slide, 21 visual models, 13-subject studio, Literature creative space) after preserving identical local copies in the instructor workspace. It sanitizes static controls/catalog links and installs `assets/online-only.js` to hide dynamically rendered resource-copy controls. The policy covers offline navigation, HTML/ZIP copies, and Office/PDF/Markdown copies of subject/slide resources; original web viewers and teacher/student interaction stay available. Source-reference links, native-only guides, prompt copy, personal JSON/TXT/CSV work exports and instructor statistics are outside this resource-copy restriction. This is the website's sharing interface, not a claim that browser content cannot be copied.

Run the policy finalizer last after any rebuild; the main generation scripts call it from their CLI entry points. Old archived packages remain preserved and are absent from current navigation. Current Web Slide core files remain byte-identical to their canonical source. The previous offline download checks describe the earlier release and no longer define the current sharing contract.
