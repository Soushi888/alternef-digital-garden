# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Alternef Digital Garden is a personal knowledge management system built on **Quartz v4**, a static site generator. Content is authored in Markdown (often from Obsidian) and compiled into a static website with custom TypeScript/Preact components. Deployed to GitHub Pages at `alternef.garden`.

## Commands

| Task                        | Command                                                             |
| --------------------------- | ------------------------------------------------------------------- |
| Dev server (hot-reload)     | `bun quartz build --serve` or `npm run dev`                         |
| Dev server for a Herdr pane | `nix develop -c bun run dev:live` (port 4380, prints `READY <url>`) |
| Production build            | `bun quartz build` or `npm run build`                               |
| Unit tests                  | `npm test`                                                          |
| All E2E tests               | `npm run test:e2e`                                                  |
| Single E2E test file        | `npx playwright test tests/e2e/<file>.spec.ts`                      |
| E2E specific browser        | `npm run test:e2e:chrome` / `test:e2e:firefox` / `test:e2e:safari`  |
| E2E accessibility           | `npm run test:e2e:accessibility`                                    |
| E2E performance             | `npm run test:e2e:performance`                                      |
| E2E debug mode              | `npm run test:e2e:debug`                                            |
| Type-check + format check   | `npm run check`                                                     |
| Auto-format                 | `npm run format`                                                    |
| Install Playwright browsers | `npm run test:e2e:install`                                          |

## Toolchain

`flake.nix` provides the dev shell (Bun, Node.js 22, Playwright browsers from nixpkgs).
Run commands with `nix develop -c <command>`; the `Quality` and `E2E Tests` workflows run every step in that shell through `.github/actions/setup-nix`.
`@playwright/test` is pinned to exactly the nixpkgs `playwright-driver` version (exposed as `$PLAYWRIGHT_DRIVER_VERSION` in the shell): bump both together, never one alone.
Inside the shell, `npm run test:e2e:install` is not needed.

## Architecture

### Content Layer (`content/`)

Markdown files with YAML frontmatter. Uses Obsidian-flavored Markdown (wikilinks `[[note]]`, callouts, etc.). Content is organized into 7 knowledge domains under `content/knowledge/`:

- `land-and-nature-stewardship/`
- `built-environment/`
- `tools-and-technology/`
- `culture-and-education/`
- `health-and-wellbeing/`
- `finance-and-economics/`
- `governance-and-community/`

Other top-level content directories: `blog/`, `portfolio/`, `alternef/`, `substack/`, `unpublished/`.

Drafts are excluded from builds via `draft: true` in frontmatter (handled by `RemoveDrafts` plugin).

### Quartz Framework (`quartz/`)

The core framework lives here. Key subdirectories:

- **`components/`** — Custom Preact components (TSX). Notable custom ones: `RecentChanges.tsx` (uses Effect library), `Graph.tsx` (D3 knowledge graph with domain-color mapping), `MainMenu.tsx`, `GitHubEditButton.tsx`.
- **`plugins/`** — Transformer, filter, and emitter plugins for the build pipeline.
- **`styles/`** — SCSS stylesheets.
- **`util/`** — Shared utilities (path handling, date functions, etc.).
- **`i18n/`** — Internationalization.
- **`cli/`** — CLI entry point (`bootstrap-cli.mjs`).

### Configuration

- **`quartz.config.ts`** — Site metadata, plugin pipeline (transformers → filters → emitters), theme colors, analytics (Plausible). Wikilink resolution uses "shortest" strategy.
- **`quartz.layout.ts`** — Page layout composition. Defines which components appear in each page zone (left sidebar, beforeBody, right sidebar, afterBody). Contains the knowledge-domain color map for the graph visualization. Homepage and `/recent-changes` get special `RecentChanges` component configurations.

### Key Technical Details

- **Runtime**: Node.js 20+ or 22+, Bun preferred for build commands.
- **Rendering**: Preact (not React) for components, rendered to static HTML via `preact-render-to-string`.
- **Functional patterns**: The `effect` library is used in some components (e.g., RecentChanges). `fp-ts` is also available.
- **Graph visualization**: D3.js with domain-specific color coding defined in `quartz.layout.ts`.
- **Markdown pipeline**: remark (parse) → rehype (transform) → HTML, with plugins for KaTeX, syntax highlighting (Shiki), GFM, and Obsidian-flavored features.
- **SPA mode is disabled** (`enableSPA: false`); popovers are enabled.

### Testing (`tests/`)

- **Unit tests**: `quartz/util/path.test.ts`, `quartz/depgraph.test.ts` — run with `tsx`.
- **E2E tests**: Playwright in `tests/e2e/` — multi-browser (Chrome, Firefox, Safari, Mobile, Tablet, Widescreen), plus accessibility (WCAG 2.1 AA) and performance (Core Web Vitals) projects.

### CI/CD (`.github/workflows/`)

- `deploy.yml` — GitHub Pages deployment on push to main.
- `ci.yaml` — Build and test pipeline.
- `e2e-tests.yml` — E2E test pipeline.
- `docker-build-push.yaml` — Docker image build.

## Code Style

- **Formatter**: Prettier — 100 char width, no semicolons, trailing commas, 2-space indent.
- **TypeScript**: Strict mode, ESNext target, JSX configured for Preact (`preact/jsx-runtime`).
- **Commit messages**: `feat:`, `fix:`, `chore:` prefixes (conventional commits pattern).

## Change Workflow

- **Code, tooling and CI**: open an issue, work in a worktree (`.worktrees/<type>-<slug>` on branch `<type>/<slug>` from `origin/main`), and open a PR that closes the issue. The PR must pass the `Quality` and `E2E Tests` workflows before it is marked ready. Soushi merges.
- **Notes and articles**: a branch and a PR, no issue needed. Content-only PRs (`content/**`) skip the `E2E Tests` workflow and need only `Quality` (about a minute); the daily scheduled E2E run still covers the whole site.
- **Minor changes** (a typo, a one-file doc fix): commit straight to `main`.
- **Before pushing**: `bunx tsc --noEmit`, `bunx prettier . --check` and `bun run test` must pass locally; the `Quality` workflow runs the same checks.

## Content Authoring

- Frontmatter fields: `title`, `date`, `tags`, `draft`, `description`, `aliases`.
- Internal links use wikilink syntax: `[[path/to/note]]` or `[[note|display text]]`.
- Dates sourced from frontmatter first, then filesystem.
- Files in `content/unpublished/` or with `draft: true` are not built.
- `content/unpublished/` is encrypted with git-crypt (`.gitattributes`): the remote holds ciphertext, a checkout unlocked with `git-crypt unlock <keyfile>` reads plaintext. A new worktree needs the key copied into its git dir before checkout (see the Worktree skill).
- Patterns ignored by Quartz: `private/`, `templates/`, `.obsidian/`.
- **No emdashes**: Never use emdash (`—`) or double hyphens (`--`) as punctuation in content. Use colons for definitions/lists (`**Term**: description`), commas or parentheses for asides, or restructure the sentence. This applies to all content written for external use (blog posts, notes, portfolio pages, descriptions).

## Skills

**MANDATORY: Load the relevant skill BEFORE doing any work on notes, blog posts, or Quartz code. Do not read files, write content, or make wikilinks without the skill loaded first. Skills contain critical rules (frontmatter conventions, link path formats, domain taxonomy) that cannot be reconstructed from memory.**

Three persistent skills provide domain knowledge across all interactions with this garden:

| Skill         | Purpose                                                                                 | When to Use                                                                |
| ------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `DgNotes`     | Knowledge note management — domain taxonomy, classification, frontmatter, linking rules | Creating/classifying knowledge notes, managing indexes, wikilink questions |
| `DgBlog`      | Blog post authoring — architecture, writing voice, EN→FR translation                    | Writing/editing blog posts, translating to French, style guidance          |
| `DgQuartzDev` | Quartz framework development — Preact components, plugins, SCSS, testing                | Creating components/plugins, styling, writing tests, build pipeline        |

### How Skills Complement `/dg:*` Commands

Skills provide the **knowledge layer** (taxonomy, style guide, architecture); commands provide the **procedure layer** (step-by-step actions).

| Command         | Complementary Skill      | Relationship                                                                                                  |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `/dg:create`    | `DgNotes`, `DgBlog`      | Skills inform domain classification, frontmatter, and writing voice during creation                           |
| `/dg:improve`   | `DgNotes`, `DgBlog`      | Skills provide quality rubric, style guide, and wikilink rules for improvements and linking (`--focus links`) |
| `/dg:organize`  | `DgNotes`                | Skill's domain taxonomy drives reorganization decisions                                                       |
| `/dg:build`     | `DgQuartzDev`            | Skill provides architecture knowledge for debugging build issues                                              |
| `/dg:sync`      | —                        | Deployment workflow, no specialized knowledge needed                                                          |
| `/dg:explore`   | `DgNotes`, `DgQuartzDev` | Skills provide domain taxonomy and graph structure context for analysis                                       |
| `/dg:translate` | `DgBlog`                 | Skill's TranslationWorkflow.md provides complete EN→FR rules and voice conventions                            |
| `/dg:publish`   | `DgNotes`                | Skill provides domain classification for placing unpublished content                                          |

Note: `--validate` is a flag available on `create`, `improve`, `organize`, `build`, and `sync` — not a standalone command.
