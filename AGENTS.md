# oxlint-docs

Static documentation site for `@totto2727/oxlint` built with Effront, Vite+, and Alchemy (production domain: `oxlint.totto2727.dev`). Consumer setup belongs in [README.md](./README.md).

## Commands

Run from the repository root inside `nix develop` (local tasks do not evaluate an Alchemy deployment stack):

- `vp install --frozen-lockfile` — install locked dependencies (run `vp install` after manifest changes; never commit a Bun lockfile).
- `vp run dev` / `vp run preview` — serve locally at `127.0.0.1:1339` or serve `dist/` via workerd.
- `vp run build` — build local Worker and assets in `dist/`.
- `vp run fix` — format and apply supported lint fixes.
- `vp run ci` — run formatting, lint, type checks, unit tests, and build.
- `vp run test:browser` — build and run Chromium tests (`vp exec playwright install chromium` if absent).

## Content and cache rules

- Keep `Rules` (local TypeScript and Effect rules matching `presetRuleNames`) separate from `Presets`. Document incorporated MIT Effect rules by name and source without duplicating their details.
- Update English and Japanese rule docs, redirects for old/removed URLs (preserving query params for HTML and Flight), and tests together. Verify claims against actual rule source and exports.
- Render Markdown on the server without Git or network fetches. Preserve heading IDs, localized links, and shell state.
- Keep `src/response-cache.ts` for public content only (never add personalized content). Local workerd tests verify origin headers, not managed CDN hits.

## Toolchain and deployment

- Use Node.js 24, pnpm (`packageManager` pin, `pnpm-lock.yaml` only), and Vite+ with `minimumReleaseAge: 1440`, `minimumReleaseAgeStrict: true`, reviewed `allowBuilds`, and official `vite@*`/`vitest@*` overrides in `pnpm-workspace.yaml`.
- Keep strictest before `node-ts`, `@totto2727/oxlint` application preset, no semicolons, single quotes, width 120, and unwrapped Markdown.
- `alchemy.run.ts` owns `oxlint-docs` production state (`deploy:plan` / `deploy` use `ALCHEMY_STAGE=production` and require explicit authorization). Keep validation in CI only; never retain npm or FlakeHub publish workflows.
- Change this repository only; treat `package/effront/app/docs` and `package/oxlint/src` as read-only references. Keep scratch files under ignored `tmp/`. Use `AGENTS.md` only (do not create `CLAUDE.md`).
- Read [docs/reuse.md](./docs/reuse.md) before changing copied behavior.
