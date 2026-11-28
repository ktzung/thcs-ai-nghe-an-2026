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

`docs/mon-hoc/ngu-van/sang-tao/` is a self-contained literature-teaching lab: 60 resources across ten categories (six each), each with seven tabs, 120 standalone artifact pages (teacher and student editions), 120 editable JSON payloads, 300 prompt text files and 60 generated SVG covers. The single-page gallery offers five screens (library, resource, studio, collection, guide) on hash routes, keeps drafts in `localStorage` under `nv-creative-v1-*`, and never calls an external AI service. Shared chrome comes from `docs/assets/ui.js`, `ui.css` and the local fonts; `assets/literature.css` holds the lab-only tokens and components, and `assets/prompt-engine.js` is the single source of truth for the 12-part master prompt contract used by both the studio and the text files.

Rebuild and audit:

```sh
python3 scripts/build_literature_lab.py        # catalog data, gallery data files, covers, 240 artifacts
node scripts/build_literature_prompts.mjs      # 300 TXT rendered by the shipped prompt engine
python3 scripts/build_literature_package.py    # docs/resources/subject-studio/Ngu_van_sang_tao.zip
node scripts/audit_literature_prompts.mjs      # 12 ordered sections, variable contract, TXT parity, no demo-data leakage
node scripts/qa_literature_lab.mjs             # browser QA against a static server on 127.0.0.1:8769
```

Evidence for each run lands in `.build/literature/` (`qa-report.json`, `prompt-audit.json`, `package-report.json`, `build-manifest.json` and screenshots), and `docs/mon-hoc/ngu-van/sang-tao/KIEM_DINH.md` records the checks, the 100-point self-rubric and the known limits. When a teacher replaces the literary work in the studio, the engine drops the sample facts, the sample assessment criteria and the sample visual note, so a prompt prepared for another text cannot carry details from the shipped demo.

The lab ships as its own ZIP and is deliberately excluded from `Bo_san_pham_13_mon.zip`; the 13-subject package, its checksum and every already-published page are unchanged, because this deployment must not edit existing pages. Consequence: no published page links into `sang-tao` yet, so access is by direct URL or through the ZIP until one link is added to `docs/mon-hoc/ngu-van/index.html` by the `build_subject_studio.py` flow. `scripts/qa_ui_integrity.py` keeps guarding the older paths.
