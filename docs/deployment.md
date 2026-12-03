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

`/bai-giang/` is the primary lecture, copied byte-for-byte from `THCS_AI_PEDAGOGY_TRAINING/10_WEB_SLIDES/index.html` and `assets/`. The extractor under `build/` is not public. It contains 132 content slides and 140 viewer screens, with chapter entry screens 3, 26, 49, 74, 97, 120. The homepage, course iframe, chapter cards and resource catalog use this deck. The ZIP `resources/slides/Bai_giang_Web_THCS_2026.zip` contains the same runtime and local fonts; unzip and open `index.html`. The Web-only ZIP contains the viewer and fonts. Current, editable PowerPoint and PDF exports are also available separately per chapter and as a combined download bundle.

Regenerate the integration and ZIP with:

```sh
python3 scripts/promote_web_slides.py
# Or choose another source explicitly:
python3 scripts/promote_web_slides.py --source /absolute/path/to/10_WEB_SLIDES
```

Without the sibling authoring directory, regeneration uses the checked-in `docs/bai-giang` runtime. `upgrade_ui.upgrade()` calls this integration last, so rebuilding the site does not restore the old course viewer. Running the integration twice produces identical published output.

Older course pages, the V5 resource catalog, PDFs, slide previews and releases are preserved. The old course viewer is available only from the version archive at `versions/khoa-hoc-truoc-20261203.html`; it uses an isolated V5 catalog. It is not presented as the current lecture or loaded on the current course page. Subject examples, exams and survey services retain their existing paths.

Validate with `python3 scripts/check_primary_course.py`, JS syntax checks, and browser checks for the homepage, embedded/standalone presentation, all six chapter links, search/keyboard controls, mobile layout and current resource filters. Publish through the existing `main` → `/docs` Pages build, and require its commit to match the pushed commit before declaring success.


## Synchronized PowerPoint/PDF downloads · 3 December 2026

The current downloadable files are under `resources/slides/web-20261203/`. Each includes its existing Web chapter divider followed by its content: 23/23/25/23/23/21 pages, 138 in total. The full Web viewer remains 140 screens because it also has a whole-course cover and agenda. Old V5/TRAINING files and releases stay outside the current download UI.

`scripts/export_web_course.mjs` uses the local Web page as its document layout source, including effective text wrapping, hidden duplicate bullets, contrast, shape positions and icons. It creates editable PowerPoint text and shapes with Artifact Tool, preserves the original instructor notes cached in `scripts/course_presenter_notes.json`, and validates each saved PPTX with the first-party finalizer. The PDFs are converted from those same saved PPTX files with LibreOffice, with embedded fonts. Decorative chapter backgrounds are images; body text and diagrams remain native editable PowerPoint elements.

Build privately under `.build/course-exports` with the bundled runtime Node/Python and installed LibreOffice. Set `EXPORT_REVISION` to a new directory name; optional `EXPORT_CHAPTER=CD01` restricts a run. `REUSE_LAYOUT=1` may be used only when the Web content/style and private layout cache have not changed. Rebuild the cache after any slide-renderer or content change.

```sh
node --max-old-space-size=8192 scripts/export_web_course.mjs
python3 scripts/publish_course_exports.py .build/course-exports/final/<revision>
# Render and inspect the PDF pages before publishing their copies.
python3 scripts/publish_course_exports.py .build/course-exports/final/<revision> --publish
python3 scripts/promote_web_slides.py
python3 scripts/check_primary_course.py
python3 scripts/check_course_downloads.py
```

The publisher verifies every native PPTX text fragment against the rendered Web source, per-page PDF content with Poppler, page counts, file hashes and editable text. PDF comparison normalizes prose bullet dashes lost by font extraction while preserving numeric minus/range signs; native PPTX text comparison stays exact after whitespace normalization. Private PNGs and validation receipts are not public website files. All 138 PDF pages were rendered, with 55,261 extracted word boxes inside their page bounds.

`manifest.json` binds the 12 files to the SHA-256 of the canonical Web deck, renderer and slide CSS. `promote_web_slides.py` refuses stale exports or changed file bytes. It adds current links to module cards, resource entries and the embedded viewer. The parent viewer follows the child frame's hash, so downloads track the chapter actually being viewed. The standalone viewer uses `downloads-data.js` and an accessible download dialog, with current-chapter highlighting. The portable Web viewer uses public online download URLs when opened as a local file.

The combined ZIP includes all six pairs, four Noto Sans TTF faces and their license; install the fonts before editing on machines that do not already have Noto Sans. PDF readers use the embedded fonts. No survey data or server settings are changed.
