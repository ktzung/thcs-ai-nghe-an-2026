---
title: Literature creative teaching lab
status: completed
created: 2026-11-28
scope: static literature module and compatible portal integration
---

# Literature creative teaching lab · 28/11/2026

## Context

NguVan.md requests a gallery, prompt studio and pedagogical lab with sixty finished resources rather than a text-only prompt list. The course remains buildless on GitHub Pages, with existing subject studios and editable learning resources preserved.

## Decisions and trade-offs

- Keep resource/source/prompt data separate from rendering families. Share the twelve-part prompt structure while retaining task-specific pedagogy, output and checks.
- Authored examples stay fixed when teachers change prompt inputs. A portable prompt for a new source must not retain the sample's characters, evidence, constraints or source links.
- Export teacher/student payloads separately; hiding text in the UI is insufficient. Offline self-check game feedback stays available and is not marketed as exam security.
- Generate real previews and PDFs from the artifacts. Printing must include the complete authored content and relevant learner responses, not merely the active slide or open disclosure.
- Maintain discoverable, generator-safe portal entries and accurate offline packages; archive prior ZIPs instead of silently replacing the only copy.
- Report tests and their limits. Completeness, arithmetic and browser checks do not constitute a numerical quality certificate or evidence of learning impact.

## Verification and publication

The integrated local candidate passed 2,001 completion checks, 120 artifact mounts, 360 download checks and two offline ZIP workflows with no network requests or page errors. The separate UI run passed 137 checks; PDF text inspection at this run covered 120 files / 338 pages. Release preservation evidence records 2,115 old paths, 1,239 protected files and two exact archived ZIPs.

Visual review then found that three matching/repair print types showed native select placeholders without their option banks. The final print correction adds full matching option banks, teacher-only explanations, all lexical entries/story branches and plan content on the first page. The 120 distributed PDFs now pass content checks across 338 pages; all 42 pages of the 14 affected files were visually inspected. Both final ZIPs passed byte-identical repeated-build checks. GitHub Pages published commit `4d621d2d60195e82decb936e7ee9bbd88e503bf5`; all 17 public file hashes match the frozen local release, including both current ZIPs and exact prior archives. Source-level full-print debugging has separate evidence in `.build/literature/debug-report.json`, including 51 rendered pages, rather than a claim of visual review for every distributed PDF page. All five plan phases are reconciled as completed against these regression and publication receipts.

Public entry: https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/ngu-van/sang-tao/ . Pages source remains `main:/docs`; publication build completed at `2026-11-28T05:39:53Z`. Packaged documentation was frozen before the final ZIPs; this receipt and plan sync do not change those distributed bytes.
