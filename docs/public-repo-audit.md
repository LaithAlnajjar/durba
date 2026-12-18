# Public Repository Readiness Audit

Audited on 2026-12-18 against commit `75534a4` (229 commits across all branches in git history).

## 1. Secrets, credentials, history & personal data

| Check | Result | Findings |
| --- | --- | --- |
| Tracked files for secrets/API keys/private keys/tokens | **PASS** | No real credentials found. Only local dev/CI placeholders (`lt_dev_password`, `lt_ci_password`, `change-me-to-at-least-32-random-characters`, `ci-only-secret-...`, `only-for-tests-...`, `correct horse battery`). |
| Full git history (`git log --all -p`) for secrets & `AUTH_SECRET` | **PASS** | Zero real secrets, tokens, private keys, or `.env` values ever committed across all 229 commits. |
| Sensitive filenames & dotfiles in history | **PASS** | Only `.env.example`, `.editorconfig`, `.gitignore`, `.nvmrc`, `.swcrc`, and `.github/workflows/ci.yml`. No `.env`, `.dump`, `.sqlite`, `.pem`, `.claude/`, or backup files in history. |
| Large blobs (`> 200 KB`) in history | **PASS** | Only historical revisions of `pnpm-lock.yaml` (~265 KB). |
| Local filesystem paths (`/home/...`, `/Users/...`) | **PASS** | None in tracked files or git history (only example strings inside algorithm guides like `/home/docs/file`). |
| Personal email / PII in tracked files | **PASS** | None in tracked source/content files (only placeholder `example.com` and LeetCode problem text `test+spam@gmail.com`). |
| Personal email in git commit metadata | **NOTE** | All 229 commits use `laithalnajjar2004@gmail.com` (`Laith Alnajjar` / `LaithAlnajjar`). Standard if already public on GitHub; review before flipping public if you prefer a GitHub noreply address. |
| External/private workspace URLs | **NOTE** | `docs/brand/identity.md:37` links to `https://claude.ai/artifact/LKupm7i8j93qQntoxt32Cb`. Verify whether that link should remain public. |
| `.gitignore` coverage | **NOTE** | Properly ignores `.env`, `.env.*` (except `.env.example`), `backups/`, `node_modules/`, `.next/`, `.turbo/`, `dist/`, `coverage/`, `.DS_Store`. Consider adding `.claude/` (or other local AI/IDE folders) if used locally. |

**Git history scrubbing:** Not required for secrets — no sensitive files or real credentials were ever committed.

## 2. Licences & third-party attribution

| Asset / Dependency | Licence | Status | Notes |
| --- | --- | --- | --- |
| Project code & original content (`LICENSE`) | MIT | **PASS** | `Copyright (c) 2026 Laith Alnajjar`, standard MIT text. |
| `packages/content/problems/` (`problems.json`, `hints.json`, `articles/`) | MIT (`neetcode-gh/leetcode`) | **PASS** | Full MIT notice preserved in `THIRD_PARTY_NOTICES.md`. Verified articles contain only `python`, `java`, `typescript` fences, zero images, and no copied LeetCode problem statements. |
| `packages/content/problems/lists.json` | Factual metadata (`neetcode.io/practice`) | **FIXED** | Titles/slugs/list memberships only; explicitly documented in `THIRD_PARTY_NOTICES.md` alongside original `durba.ts` and `own/` write-ups. |
| Bundled fonts (`Barlow Condensed`, `Atkinson Hyperlegible Next`, `Overpass Mono`, `Cairo`) | SIL OFL 1.1 (`@fontsource/*`) | **FIXED** | Compatible with MIT app bundling; OFL-1.1 requires copyright + licence notice. Added explicit notices to `THIRD_PARTY_NOTICES.md`. |
| `packages/content/evidence/` (`reports.ts`, `companies.ts`, `other-problems.ts`) | Original summaries + public links | **NOTE** | Paraphrased in Durba's own words with source URLs (no verbatim quotes or user handles). All 119 entries in `reports.ts` currently have `reviewed: false` — see manual checklist. |
| All installed npm dependencies (`node_modules/.pnpm`) | Permissive + 1 optional LGPL | **PASS** | Audited all transitive packages: MIT (1,599), Apache-2.0 (56), ISC (53), BSD-2/3 (29), BlueOak-1.0.0 (9), 0BSD (7), MPL-2.0 (5, `lightningcss`), OFL-1.1 (4 fonts), CC-BY-4.0 (2, `caniuse-lite`), plus `@img/sharp-libvips-linux-x64` (LGPL-3.0-or-later, optional dynamically linked Next.js dependency, not redistributed in source). Zero GPL/AGPL/SSPL/non-commercial dependencies. |

## 3. Documentation & asset fixes applied directly

- **Icons regenerated** from `apps/web/src/app/icon.svg` (arched window, `#0f282e` background, `#f2c46d` lit lower panes, `#f4f8f7` frame/sill):
  - `apps/web/public/icon-512.png` (512×512 RGBA, matching `icon.svg` rounded background).
  - `apps/web/public/icon-maskable.png` (512×512 opaque RGB `#0f282e`, mark centered inside the W3C 80% safe circle).
  - `apps/web/src/app/apple-icon.png` (180×180 opaque RGB `#0f282e`, balanced padding for iOS squircle masking).
- **`THIRD_PARTY_NOTICES.md`:** Added SIL OFL 1.1 copyright & licence attributions for all four bundled `@fontsource` fonts, clarified `lists.json` vs original `durba.ts`/`own/` files, and noted KaTeX (MIT), Lucide (ISC), and optional `@img/sharp-libvips-*` (LGPL-3.0-or-later).
- **`README.md`:** Verified all commands, ports (`3100`/`4100`/`5442`), `pg_restore` backup command, script flags, visualizer slug (`has-duplicate`), and doc links. Added `python3` requirement for `pnpm test` and updated the Licence line to reflect bundled fonts in `THIRD_PARTY_NOTICES.md`.

## 4. Manual checklist before making the repository public

- [ ] **Brand / trademark review (from `docs/brand/identity.md`):** Check [Durba (e-learning company in Muscat, Oman)](https://www.f6s.com/company/durba), trademark conflicts in target launch countries, social/Google Play handles, and domain registration (`durba.app`, `durba.io`).
- [ ] **Review `packages/content/evidence/reports.ts`:** All 119 interview reports currently have `reviewed: false`. Confirm each entry against its source link (or verify you are comfortable publishing unreviewed summaries and LeetCode Discuss links).
- [ ] **Check external link in `docs/brand/identity.md`:** Decide whether to keep or remove the Claude artifact link (`https://claude.ai/artifact/LKupm7i8j93qQntoxt32Cb`) on line 37.
- [ ] **Check commit author email:** Confirm you are comfortable publishing `laithalnajjar2004@gmail.com` in git commit metadata (all 229 commits).
- [ ] **Clean up remote/unmerged branches & repo settings:** Review the remote branches on `origin` (including any experimental or health branches if pushed) before flipping visibility, and rename the GitHub repository from `life-tracker` to `durba` if desired.
- [ ] **Optional `.gitignore` hygiene:** Add `.claude/` (and any local tool scratch folders) to `.gitignore`.
- [ ] **Search indexing (when deploying publicly):** `apps/web/src/app/layout.tsx` currently sets `robots: { index: false, follow: false }` — flip this once ready for public search engines.
