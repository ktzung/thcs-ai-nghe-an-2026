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
