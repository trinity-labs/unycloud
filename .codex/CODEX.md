# CODEX.md

UnyCloud is a maintained, security-focused fork of File Browser.

## Project Contract

- Keep the deployment branding image outside the transformed login form,
  anchored inside the viewport safe area. Negative percentage offsets hide
  the logo on laptop-height screens. Preserve login inputs when changing layout.

- Initial loading and the empty application shell use #3e3aab in both themes,
  with white loading dots. Keep loaded page backgrounds independent.
  Version the loading stylesheet URL and serve it no-store to avoid stale
  startup colors after updates. Preserve the dark PWA manifest background.

- The login card uses a soft two-layer shadow: violet-tinted in light mode,
  neutral black in dark mode. Preserve its geometry and autofill markup.
- The login cloud logo uses unycloud-logo-wordmark.png with the two-tone
  UnyCloud name embedded in the image, not HTML. Preserve login field markup.
- Login uses the local purple-mountains-sky.png background in both themes,
  with a #3e3aab tint fading from opaque at the top to 66% at the bottom.
  A subtle tiled monochrome dither reduces gradient banding on large displays.
  Background-only edits must preserve form styles and
  the validated username/password autofill markup.
- The app manages its own translations. Both HTML entrypoints declare
  translate="no" and google notranslate; keep dynamic lang/dir updates intact.
  Server HTML uses Accept-Language rather than hard-coded English. Wait for
  the initial locale messages before mounting to avoid an English flash.
- Keep theme-color #3e3aab on every route and theme: the top status bar must
  remain primary. Changing page theme-color to the surface was tested on the
  user's phone and changed only the TOP bar, leaving the BOTTOM bar violet.
  Do not repeat this as a navigation-bar fix. Android's three-button navigation
  is native, not a CSS dock; independent transparency has not been achieved.
  Preserve viewport-fit=cover and the dark PWA launch background #0f1117.
  Native system-bar rendering requires device validation, not desktop emulation.
  Use #000000 for theme_color in both install manifests, in every theme,
  per the user's 2026-11-26 request for a black bottom navigation bar.
  Keep violet page metadata and the existing launch backgrounds unchanged.
  Existing WebAPKs may retain old metadata; validate on the installed device.

- Repository: `trinity-labs/unycloud`.
- Lineage: `filebrowser/filebrowser`, Apache-2.0.
- Keep the Go module path `github.com/filebrowser/filebrowser/v2` unless a
  deliberate module migration is planned.
- Preserve total File Browser compatibility by default: CLI, flags, config
  files, database format, HTTP API, `FB_*` environment variables, user/share
  models, and legacy executable path support.
- Security fixes may tighten risky behavior, but avoid config migrations and
  document any unavoidable behavior change.

## Security Rules

- Keep interest-cohort out of Permissions-Policy in both application headers
  and reverse-proxy examples. Verify public response headers after proxy reloads.

- CSP must never rely on `unsafe-inline`, `unsafe-eval`, hashes, or nonce
  workarounds.
- Application code must not contain inline `<script>`, inline `<style>`,
  `style=""`, Vue `:style`, `v-bind:style`, or `v-show`.
- Avoid dependencies that inject runtime scripts/styles. Replace them with local
  CSP-safe components or static CSS.
- No `innerHTML` except narrowly reviewed sanitized content. Markdown preview
  must use DOMPurify with `style` attributes and `style` tags forbidden.
- Keep dynamic CSS changes in the audited CSSOM helper only, with sanitized or
  clamped values.
- Treat all filenames, paths, archive entries, headers, share tokens, command
  text, and hook input as attacker-controlled.
- Do not trust forwarded client IP headers inside the app. Use the socket peer
  address unless a trusted-proxy model is explicitly implemented and tested.
- Keep command execution and hooks disabled by default; if touched, add tests
  for shell metacharacters, path scope, timeout behavior, and permission checks.
- Keep request bodies bounded on auth/admin/share mutation endpoints.
- Login hardening includes server-issued HttpOnly cookies, same-origin write
  checks, browser password-manager attributes, and stable security event logs.
- Keep `/api/security/status`, `/api/security/events`, and
  `/api/security/fail2ban` admin-only.
- Prefer deny-by-default behavior for new preview/embed surfaces.

## CVE And Dependency Hygiene

- Use the pinned Go toolchain from `go.mod` (`go1.27.5` since 2026-12-28).
- Run `govulncheck` and production `pnpm audit` before release.
- Keep Dependabot config active for Go modules and frontend packages.
- When updating dependencies, verify that the replacement does not weaken CSP or
  introduce runtime style/script injection.
- Do not suppress vulnerability reports without code-path analysis.

## Current Advancement

### Code And System File Workflows (2026-11-14)

- Code editing uses local highlight.js with Monokai, an accessible native
  textarea and a synchronized, sanitized highlighting layer. Only span/class
  markup is allowed. Syntax parsing is capped at 100,000 characters; larger
  text remains editable without coloration. Do not execute previewed code.
- Unknown formats can open in the reader. Only complete, valid UTF-8 text up
  to 10 MiB is editable. Binary, invalid encoding and larger files have a
  read-only hex preview of at most 4 KiB. Preserve UTF-8 BOM and CRLF on save.
- Preview and editor use the application header and shared system-file actions.
  Native sharing is feature-detected, limited to 32 MiB, and triggered by a
  second explicit click after fetching the file so user activation is retained.
  There is no promise of a particular installed editor or automatic round trip.
- Edited files can be imported through the native file chooser and replace the
  original only after explicit confirmation. Keep read/modify permissions,
  reject unsaved editor changes, and retain backend PUT authorization. Download
  remains available when the browser cannot share files. Do not invent OS
  permission prompts or launch arbitrary local programs.
- Verify mobile/desktop code rendering, save, binary read-only behavior, native
  sharing via mocks, import cancellation and confirmed binary replacement.
  Real Android/iOS/Windows share targets still require device validation.

### Local PDF Preview (2026-11-14)

- Show the reactive zoom percentage between the zoom buttons in a fixed-width
  readout, including mobile; the value is relative to fit-width.
- Keep all nine PDF toolbar controls on one adaptive grid row, including
  320px CSS viewports. Do not gate the grid behind a minimum-width query:
  browser zoom and preview framing can reduce the effective viewport width.
  Verify using an actual PDF in the app, not only an isolated toolbar fixture.
  Reduce toolbar glyphs only below 350px (16px instead of 20px), retaining
  40px-high buttons. Grid button tracks must shrink without fixed minima.
  The preview header must not reserve space or an invisible home link for a
  hidden branding logo. Balance the mobile title between Close and theme/menu.
  Run scripts/pdf-header.browser-test.cjs with playwright-core, PDF_TEST_URL
  pointing to a local test PDF, and optional BRANDING_CSS to check the real
  deployment cascade. Cover 320-1024px, both themes, 16/20/24px root fonts,
  live resizing, zoom, rotation and menu interaction before publishing.
  Also check the listing header after closing the PDF: the desktop search
  field must shrink at the mobile breakpoint instead of pushing actions off
  screen. Header transitions must not animate width or margins on resize.

- PDFs open at fit-width (100%) on mobile (width <=736px or coarse pointer),
  and 75% on desktop. Apply this only on document load, not on resize, so user
  zoom is preserved. Page placeholders are
  lazy-rendered near the viewport with a four-canvas desktop cache target. A fast
  reported connection permits one viewport of prefetch; slow/save-data/unknown
  connections use visible pages only. Network hints are optional, not proof of
  actual bandwidth. Mobile also uses continuous lazy rendering,
  with a two-canvas cache target. Always retain all visible pages even when low
  zoom exceeds this target; evict distant pages. Verify page jumps,
  zoom, mixed page sizes and eviction on mobile as well as desktop.
- Preserve page navigation, current-page tracking, cancellation, scroll anchor
  during zoom, and serialized page cleanup in continuous mode. Do not fetch all
  page metadata or rasterize the full document at startup.

- Zoom renders into a detached canvas and swaps only the latest completed render.
  Preserve scroll position for zoom; reset it only when changing pages. Never
  clean up a shared PDF page while a newer render may still be using it.
- Keep the PDF scroll gutter stable to avoid resize/render feedback loops.
  Mobile preview uses the dynamic viewport height and a shrinkable compact title.

- The authenticated file preview uses Mozilla PDF.js 6.5.438 instead of a native
  iframe/mobile fallback. The component is lazy-loaded and renders one page at
  a time, with page selection, fit-width zoom, rotation and password handling.
- Worker, CMaps, standard fonts, image decoder fallbacks and license are served
  locally with the application. No external document viewer or CDN is used.
- Existing same-origin raw-file endpoints and their authorization remain in
  use. Downloads on error respect the user's download permission. Source URLs
  must match the application origin; no PDF scripting or XFA viewer is enabled.
- Preserve the strict CSP: WebAssembly is disabled and font glyphs use PDF.js
  path rendering. Do not add script/style exceptions for the generic viewer.
- Canvas backing storage is limited to four million pixels and 4096 pixels per
  dimension. Cancel pending renders and destroy loading tasks on file changes
  or unmount. Standard resources are versioned together with the worker.
- Verified with Chromium desktop and mobile emulation using synthetic PDFs:
  rendered pixels, page changes, zoom, rotation, invalid document handling and
  encrypted document/password retry. Real Android/iOS hardware is not covered.

### Security Maintenance (2026-11-14)

- Go toolchain pins in the module, CI, release and build/security scripts now
  use 1.27.4. Updated direct Go modules and selected archive dependencies.
- Frontend maintenance stays on the existing major versions. TypeScript 7,
  VueUse 15 and Vitest 5 migrations are deliberately excluded from this pass.
- Updated PostCSS and compatible frontend packages. The scoped minimatch
  override upgrades affected versions 7 through 10 to 11.0.1 to address
  GHSA-g3hv-75wg-m249 in development tooling. Full npm audit is clean after
  installation; retain the override until upstream dependencies remove it.
- Reviewed Markdown sanitization, HTML templates, API request destinations,
  raw preview response isolation, toast rendering, CSSOM value constraints
  and service-worker cache boundaries. This targeted review is not an
  exhaustive penetration test or a real-device browser validation.
- Added CSS value regression tests. Preserve the login form and its dedicated
  autofill guards during dependency maintenance.

### Configurable Sidebar Footer

- Runtime environment variables `UNYCLOUD_DOCS_URL` and `UNYCLOUD_GIT_URL`
  override the documentation and source links. Unset variables keep the default
  UnyCloud destinations; explicitly empty values hide the respective link.
- `UNYCLOUD_DOCS_LABEL` and `UNYCLOUD_GIT_LABEL` override visible labels.
  Empty labels keep the defaults. Only absolute HTTP(S) URLs without embedded
  credentials are accepted; invalid URLs hide the link.
- Existing `disableExternal` branding still hides both links. If neither link
  is visible, the footer and its divider are omitted. Restart the service after
  changing its environment; no frontend rebuild is needed.
- Example Docker Compose environment:

  ```yaml
  environment:
    UNYCLOUD_DOCS_URL: "https://example.org/docs/"
    UNYCLOUD_DOCS_LABEL: "Documentation"
    UNYCLOUD_GIT_URL: "" # Hide the source link
  ```

### Popup Presentation (2026-11-08)

- Existing popup titles include decorative action icons in the primary color
  at 66% opacity. Shared title layout supports wrapping without shrinking icons.
- Import choices use borderless buttons and the theme background, while keeping
  visible keyboard focus. Keep these styles in the app, never in custom branding
  or selectors tied to generated Vue scope hashes.

### Native Number Controls (2026-11-07)

- The CSP-safe number input renders explicit minus/plus icons inside keyboard
  accessible buttons, with static theme-aware styles and disabled boundary states.
- Input IDs belong to the native input, not the wrapper, so settings labels focus
  the field. Keep direct numeric entry and the existing bounds/step behavior.
- Rendering tests guard the controls, input ID and minimum/maximum button states.

### Local Scheduled Theme (2026-11-07)

- Header theme control cycles light, dark, auto and saves the preference locally.
- Auto is the default when no valid local preference exists; saved light/dark
  choices remain unchanged.
- Auto uses device local time: light from 08:00 inclusive to 20:00 exclusive,
  dark otherwise. It does not follow the operating system theme.
- Refresh while open and on focus/visibility return keeps theme-color metadata
  aligned with the resolved theme. Manual choices bypass the schedule.
- Regression tests cover boundaries, cycling, persistence, metadata and cleanup.

### Watcher Git Synchronization (2026-11-06)

- When Git sync is enabled, pending tracked/untracked changes trigger a cycle
  even if the filesystem fingerprint was initialized after the edits. Local
  commits ahead of the upstream branch also trigger a retry of publication.
- An active watcher is not evidence of publication: verify the remote commit,
  working tree and deployment separately. Exclude private scratch workspaces
  locally before enabling automatic staging.

### Search Controls (2026-11-06)

- File-type filters use native keyboard-accessible buttons in a compact two-column
  grid, with theme-aware colors and 4px corners instead of large circular tiles.
- Pointer presses outside the search input and result content dismiss the search,
  including the empty fullscreen background. Internal controls remain usable;
  the existing close lifecycle aborts active requests and clears search state.
- The document listener is removed when the component unmounts. Static regression
  guards cover button/grid structure and listener cleanup; they do not replace
  visual or browser interaction testing.

### Username Autofill — Current Contract And Evidence

See the [regression history and reproduction steps](../docs/troubleshooting.md#chrome-offers-saved-accounts-only-in-password).
The mitigation shipped in v0.46.2 (`02e70559`). The native menu and selection
were verified on the deployed desktop page with two synthetic accounts.
Sign-in was verified locally. On 2026-12-28 the reporter confirmed that
Username suggestions worked again after deployment. The confirmation
covered the reported symptom without separate device or sign-in results.

#### Current sign-in form

- Keep one native editable input with `id="username"`,
  `name="unycloud_signin_username"`, `type="text"`, `autocomplete="username"`
  and a label bound to `username`. Keep Password in the same form with
  `autocomplete="current-password"`. The form has no id or name and uses
  `POST /api/login` with `autocomplete="on"`.
- Keep the inputs stable through layout, branding, theme, PDF and dependency
  changes. Do not rotate names per release, restore an earlier name, switch
  to email, force focus, use temporary readonly states or add duplicate
  fields or injected autofill scripts. Keep the existing API payload.

#### Evidence by date

- 2026-11-06 to 11-07. The input accepted typing after simplification and
  removal of forced focus. At `2e15121f` the saved-account menu still failed
  on Username. Removing the form id and name added in `11a3c4ae` restored it
  in `9adacea7` according to the reporter. This did not isolate which
  attribute mattered. The result did not persist.
- 2026-11-14. Chrome excluded the original input name `username` with
  `CREDIT_CARD_NAME_FIRST` and Username renderer ID 0 despite finding saved
  credentials. The reporter confirmed that v0.30.1 (`f7b342a8`) restored
  suggestions using `unycloud_username`. The two November confirmations
  did not include separate results per device.
- 2026-11-18. Chrome 157.0.8103.79 on Windows 10, French locale, reported
  the same prediction for `unycloud_username` (form `5334574593755305429`,
  field `667748715`, Password `2051817934`). That trace alone did not
  establish how the password manager parsed the form. v0.44.2 (`df73ef54`)
  tried `unycloud_login_identifier`. Deployment, markup, focus and typing
  passed, but native saved-account selection was unverified.
- 2026-12-17. The reporter still had no Username menu. The screenshot showed
  the current attributes. Earlier predictions belonged to a different
  name. Comparing `f7b342a8` with `b3fd0a5c` showed only the logo move
  (`ddbbddd9`) and name change in Login.vue. Both Login.vue and the
  structure test matched `df73ef54`. No evidence linked the regression to
  the logo, PDF, cache or an extension.
- 2026-12-28. The reporter reproduced the symptom on desktop and Android.
  Choosing an account from Password filled both fields. Chrome for Testing
  161.0.8219.4 on Linux reproduced the failure on v0.46.1 and the recovery
  on v0.46.2. These identifiers belong to the observed site and sessions.

| Measurement | v0.46.1 (`b3fd0a5c`) | v0.46.2 (`02e70559`) |
| --- | --- | --- |
| Form signature | `17925136853010075929` | `112823818727094443` |
| Username field signature | `2226513959` | `3521473757` |
| Username server prediction | `CREDIT_CARD_NAME_FIRST` | `NO_SERVER_DATA` |
| Matched credentials | 2 | 2 |
| Parsed Username renderer ID | 0 (missing) | 4 (visible field) |
| Parsed Password renderer ID | 2 | 2 |
| Username first | Focus only | Menu and successful two-field selection |

The browser-only comparison varied the input name alone. On the deployed
page, selection worked from either field without submitting a login. On the
isolated final build, switching accounts from Username, signing in (HTTP 200)
and signing out (HTTP 204) worked on first load, after logout and after reload.
The live input remained text in both versions. Autofill logged overall type
`EMAIL_ADDRESS` and `HTML_TYPE_EMAIL` in both runs. Their origin remains
unexplained. Distinguish those values from the server prediction above.

#### Regression checks

1. Confirm the deployed build and served assets. Run
   `node --test scripts/login-form.test.mjs` to check the Vue template.
   With playwright-core and Chromium available, run
   `node scripts/login-form.browser-test.cjs <login-url>` to check the
   rendered page. It waits for the loading screen to disappear before
   checking hit targets, focus and typing at 390 and 1280 pixels in both
   themes. Neither check exercises the saved-account menu.
2. Follow the saved-account procedure in the guide after changes affecting
   login. Repeat in light and dark themes, on desktop, on a physical phone
   and in the installed app where used. Record release, device, browser,
   Username-first menu, selection, sign-in, reload and logout separately.
3. On recurrence, correlate fresh redacted Autofill predictions and password
   manager parsing from the same load. Check overlays and field replacement
   if focus fails. Change one factor per trial and wait for the reporter's
   result before another mitigation. Never commit credentials, private
   deployment details or raw browser logs.

### Maintenance Publication (2026-10-30)

- Publish the pending PWA navigation, passive touch listener, Go toolchain and
  dependency maintenance changes without changing the application version.
- Go dependencies include `golang.org/x/net v0.62.0`; frontend dependencies and
  the lockfile are aligned. The Docker fetcher uses Alpine 3.24.3.
- Fresh validation passed: full build, CSP audit, lint, typecheck, 31 frontend
  tests, 4 service-worker tests, Go tests, vet and targeted race tests.
- Production package audit reports no known vulnerabilities. Go vulnerability
  scanning reports no called vulnerabilities; one module-level advisory remains
  outside imported packages.
- Generated artifacts and the unrelated nested workspace are excluded from Git.

### PWA Navigation And Touch Listeners

- Service worker interception is limited to bundled static assets. Navigations,
  authentication, API requests, and manifests use the browser network path.
- Cache misses return a valid error response; cache write failures do not reject
  successful asset requests. Asset matching respects the application scope.
- Touch listeners that do not cancel scrolling are passive; image pan/zoom keeps
  its existing gesture handling.
- Regression checks: `node --test scripts/service-worker.test.mjs` (4 tests),
  frontend tests (31), lint, typecheck, CSP audit, and Go tests passed.
- The 12 called standard-library vulnerabilities reported against the previous
  `go1.27.0` pin are resolved by the `go1.27.3` update below.

### Go 1.27.3 Toolchain Update (2026-10-27)

- Toolchain pins in CI, release configuration, Taskfile and build/security
  scripts are aligned with `go.mod` on `go1.27.3`.
- `golang.org/x/net` was raised to `v0.60.0` and `golang.org/x/crypto` to
  `v0.58.0`; the module graph was tidied.
- The update passed Go tests, vet, targeted race tests and the CSP audit.
- The recorded vulnerability scan found no vulnerabilities called by application
  code. The unimported `golang.org/x/crypto/openpgp` advisory `GO-2026-5932`
  had no upstream fix and was not reachable from this code base.
- The application binary was rebuilt with Go 1.27.3 and deployed successfully.

### v0.29.0 Dependency And Security Maintenance

- Frontend production dependencies were updated for maintenance and security:
  `csv-parse`, `dompurify`, `filesize`, `js-base64`, `marked`,
  `marked-katex-extension`, `pretty-bytes`, `qrcode.vue`, `vue`, `vue-i18n`,
  and `vue-router`.
- Frontend build/dev dependencies were updated: `@typescript-eslint/*`,
  `@vitejs/plugin-vue`, `autoprefixer`, `eslint`, `eslint-plugin-vue`,
  `postcss`, `prettier`, `vite`, and `vue-tsc`.
- Security overrides were aligned for vulnerable transitive packages:
  `brace-expansion`, `katex`, `postcss-selector-parser`, `source-map-js`,
  `dompurify`, and `postcss`.
- Go dependency check was run with `go get -u=patch ./... && go mod tidy`;
  no Go module diff was produced in this pass.
- `govulncheck ./...` reports no vulnerabilities called by application code.
- `pnpm audit --prod` reports no known production vulnerabilities.
- Full frontend/Go build and tests passed through the release automation path.
- Release automation created commit `cb72aab2` with tag `v0.29.0`.
- One development-only audit warning remains for `braces` through
  `@intlify/unplugin-vue-i18n > fast-glob > micromatch`; npm currently reports
  no patched version for that advisory.
- PWA install handling now leaves Chromium's native `beforeinstallprompt`
  event unmanaged to avoid the browser warning produced when `preventDefault()`
  is called without a later user-gesture `prompt()`.

## Required Local Checks

```sh
scripts/csp-audit.sh
scripts/build.sh
scripts/security-scan.sh
go vet ./...
go test -race ./http ./auth ./runner ./files ./fileutils ./users
cd frontend && pnpm run lint && pnpm run test
```

Optional private reverse proxy audit, with the private path kept outside Git:

```sh
UNYCLOUD_NGINX_CONFIG=/path/to/nginx.conf scripts/csp-audit.sh
```

Private branding rules: no CDN `@import`, no custom JS autofill shims, and no
deployment-specific files committed to the repository.

## Release Notes

- Watcher publication is tracked separately from the working-tree fingerprint.
  Already-pushed commits still require a release. Only successful GitHub sync
  records published.head; never mark publication complete after a manual push.
  Clean commits beyond the current version tag receive a patch version bump.

- Listing column headings share a 0.75rem font size. The modified heading
  uses a span, unlike item dates in time elements; cover both structures.

- File rows and mosaic items have a subtle brand-tinted hover background in both
  themes on hover-capable devices, with a 150ms entry delay and no exit delay.
  Use a non-interactive opacity overlay to preserve gradients. Apply it only to aria-selected="false":
  selected items retain their selection background. A single CSS keyload sheen
  runs for 1.2s after a 150ms hover delay only for selected items, without intercepting
  clicks or shifting layout. Disable animation with prefers-reduced-motion.
  Exclude column headings. Selected icon backgrounds stay transparent; only the
  item carries the selection background.

- Dark body/main use the base background without linear gradients or lateral
  radial light effects. Preserve the deployment branding cascade.

- Sidebar icons use a fixed 1.5rem box with a .95rem glyph, defined only in
  nav .action i, including the user icon. Do not set font-size in the generic
  dark action-icon rule. Keep the light
  color #cecece and dark color #878787b0; preserve the logout color override.
- Sidebar padding is .33rem 0 0, including the open mobile state. Preserve
  full-width actions and the synchronized desktop sidebar/content widths.

- Keep private deployment domains, sshfs paths, tokens, keys, and local service
  files out of the project history.
- `dist/` remains ignored. Build artifacts are generated from the release tag.
- Version source of truth is `UNYCLOUD_VERSION`; `scripts/build.sh` reads it
  unless `UNYCLOUD_VERSION` is passed explicitly.
- Auto-sync mirrors the docs policy:
  `watch-unycloud.sh once|start|stop|status` builds, audits CSP, and calls
  `scripts/sync-unycloud-git.sh` when `UNYCLOUD_GIT_SYNC_ENABLED=1`.
- `scripts/sync-unycloud-git.sh` must refuse commit/push unless a build was
  verified (`UNYCLOUD_GIT_REQUIRE_BUILD=1`, default). Prefer the watcher path.
- With `UNYCLOUD_GIT_AUTO_BUMP=1` (default), sync bumps `UNYCLOUD_VERSION`
  automatically from detected change kind before committing.
- Keep `unycloud-git-sync.env` local; commit only
  `unycloud-git-sync.env.example`.
- `v0.0.1` publishes binary archives; Docker/Compose examples build local images
  from `dist/unycloud`.
- Legacy installs can keep `/usr/local/bin/filebrowser` via
  `scripts/install-legacy-filebrowser.sh`.
