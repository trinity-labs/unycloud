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

- Keep id=username, name=unycloud_signin_username, type=text,
  autocomplete=username and the label bound to id=username. The form has
  no id/name, uses POST /api/login and keeps autocomplete=on. The sign-in
  password keeps autocomplete=current-password. Keep these values stable.
- On 2026-12-28 the user reported missing Username suggestions on desktop
  and Android. Choosing a saved account from Password filled both fields.
- Chrome for Testing 161.0.8219.4 on Linux reproduced this on v0.46.1 with
  two synthetic accounts. The server prediction for unycloud_login_identifier
  was CREDIT_CARD_NAME_FIRST. The password manager found both accounts but
  gave Username renderer id 0. Password retained its field id.
- Changing just the username input name in the browser gave NO_SERVER_DATA
  for that field. The password manager matched the visible Username element.
  Clicking it first opened both saved choices and selecting one filled both
  fields. The HTML_TYPE_EMAIL log entry appeared in both cases.
- On an isolated instance, switching saved accounts from Username filled
  both fields and sign-in succeeded on initial load, after logout and after
  reload. No real account was used.
- Status: awaiting confirmation on the reporting devices. Predictions can
  change again. If this recurs, compare fresh Autofill and Password Manager
  diagnostics before any further trial. Never rotate names on releases.
- Run scripts/login-form.browser-test.cjs with a login URL for hit testing,
  focus and typing. Verify the native menu, selection, sign-in, reload and
  logout separately with a test profile. The older trials below are history.

#### Server Prediction Recurrence (2026-11-18)

- User logs now report CREDIT_CARD_NAME_FIRST for unycloud_username too.
  The user's live DOM confirms type=text, autocomplete=username and
  action=/api/login. The log's HTML_TYPE_EMAIL does not match those live
  attributes; its cause is not established.
- Evidence supplied by the user: Chrome 157.0.8103.79, Windows 10, French
  locale; form signature 5334574593755305429, username field signature
  667748715, password field signature 2051817934. The log says Retrieved
  Cached Autofill Query Request and reports server=[CREDIT_CARD_NAME_FIRST]
  for unycloud_username. Its overall field type is EMAIL_ADDRESS, with
  html=HTML_TYPE_EMAIL; do not conflate the overall type with server prediction.
  Password reports server=[NO_SERVER_DATA] and HTML_TYPE_UNRECOGNIZED.
  These Autofill logs alone do not establish password-manager parsing failure.
- A separate live DOM check supplied by the user confirms type=text,
  name=unycloud_username, autocomplete=username, action=/api/login.
  The deployed DOM matched in Codex checks. No evidence establishes that the
  PDF change reverted login attributes, that an extension altered them, or
  that clearing browser caches would repair the server classification.
- Controlled trial: change only name to unycloud_login_identifier. Preserve
  id=username, label, autocomplete, password, form and authentication payload.
  This supersedes the earlier name requirement below. Keep this name stable;
  do not rotate it on releases. The login guard checks the new name.
- This is a mitigation trial, not a confirmed native-autofill fix. Browser DOM,
  focus and typing checks cannot prove saved-account suggestions. User Chrome
  validation remains required before marking this recurrence resolved.
- Delivered in v0.44.2, commit df73ef5488f6c11584139117dc9b1cb148f96676.
  Verified remote master, deployed executable version, health=OK and the new
  name in the public page's DOM. Chromium checks at 390px and 1280px verified
  focus, typing, type=text, autocomplete=username and current-password.
  These were automated viewport checks, not the user's Windows profile or a
  physical phone, and did not test saved credentials or submit a login.
- Validation: 2 login structure tests, 61 frontend tests, CSP audit, build,
  Go tests, go vet and targeted Go race tests passed. Lint had no errors and
  six existing formatting warnings outside Login.vue. Production pnpm audit
  reported no known vulnerabilities. govulncheck was unavailable in the
  watcher environment; do not claim a successful Go vulnerability scan.
- Next acceptance check: reload the deployed page, click Username BEFORE
  Password, confirm saved-account suggestions, selection filling both fields
  and successful login. Record browser/device/version and explicit user result;
  test reload/logout and installed PWA separately where applicable. If still
  failing, capture fresh field/form signatures and predictions for the new
  name plus password-manager parsing evidence before another mitigation.

#### Server Prediction Follow-up (2026-11-14)

- User-provided Chromium diagnostics identify the visible text field with
  autocomplete=username as CREDIT_CARD_NAME_FIRST. Parsing then reports no
  username element (renderer id 0), although saved credentials are found.
- Chromium excludes server-predicted non-credential fields even from parsing
  based on autocomplete. This is distinct from a focus or CSS failure.
- Controlled mitigation: change only the input name to unycloud_username to
  change its signature; keep id=username, the associated label, type=text,
  autocomplete=username, Vue binding and API payload unchanged. Do not rotate
  this name on each deployment. Keep the form without id/name.
- User confirmed the fix after deployment of v0.30.1 (f7b342a8) on
  2026-11-14. Separate desktop/mobile results and a post-fix diagnostic were
  not supplied. This historical name was superseded by the 2026-11-18 trial.
- This supersedes the input-name requirement below, not the confirmed removal
  of the form identity. Do not restore name=username: the recorded server
  prediction associated that signature with a credit-card field.

#### Controlled Browser Trials

- Change one factor per trial; preserve Password and authentication behavior.
  Do not stack another trial before the user reports the preceding result.
- Baseline `2e15121f`: user reports no saved-account suggestions on Username
  on desktop or mobile; Password suggestions and sign-in work.
- Trial A: remove only the form's `id="login-form"` and `name="login"`,
  introduced in `11a3c4ae`. Keep input identities, autocomplete, POST method,
  action and submit handler unchanged. Deployed commit: `9adacea7`.
  Native-browser result: SUCCESS, confirmed by the user on 2026-11-07 after
  testing Username first. The confirmation did not specify device/browser
  versions or separate desktop/mobile results; do not claim both were tested.
- Preserve the confirmed form without `id` or `name`; the INPUT used
  `id="username"`, `name="username"` and `autocomplete="username"` at that time.
  Use the current contract above for its name today.
  `scripts/login-form.test.mjs` guards this distinction during every build.
  Removing the pair was successful; this does not isolate which attribute or
  browser heuristic was responsible. Do not revert to text/email experiments.
- For each trial, record the deployed commit, browser/device, whether Username
  suggestions appear before touching Password, whether selecting an account
  fills both fields, and whether sign-in succeeds. Never record credentials.
- Once a successful variant is confirmed, explicitly record it here with the
  failing baseline, exact change, user-confirmed results and regression checks.
  A build or markup test alone is not a successful native-autofill result.

- Follow-up on 2026-11-07: the user confirms typing and sign-in work, but native
  suggestions still appear only on Password on desktop and mobile. The earlier
  text-type/focus change did not resolve the reported issue.
- At the user's request, Username is reduced to a native text input with stable
  id/name, username autocomplete, its associated label, styling and Vue value/
  placeholder bindings. Extra keyboard, correction and redundant ARIA attributes
  are removed. Password is unchanged. Keep this field minimal; do not claim
  native autofill is fixed until verified with saved credentials.
- Recurring user report: clicking the username field does not offer saved
  credentials, whereas clicking the password field does. The username field is
  also reported as not clickable. Distinguish failure to receive focus from
  failure to open the browser's password-manager suggestions during diagnosis.
- Historical status before Trial A: candidate fix, not browser-validated.
  The username field incorrectly used `type="email"` for arbitrary usernames;
  it now uses `type="text"` and no longer takes focus automatically on load.
  This is not proof of the cause of a pointer/focus failure. The screenshot demonstrates suggestions on the password
  field, not successful username interaction. Do not mark this fixed based on
  autocomplete attributes, a successful build or password-field autofill alone.
- Historically `frontend/src/views/Login.vue` declared `id="username"`,
  `name="username"` and `autocomplete="username"`. Check the deployed DOM and
  assets, overlays, pointer events, focus handlers and field replacement before
  attributing the regression to missing attributes or browser caching.
- Preserve native form semantics: stable username/password fields in the same
  form, username autocomplete and current-password autocomplete for sign-in.
  Do not introduce readonly-on-load tricks, hidden duplicate login fields,
  focus redirection to the password field or proxy-injected autofill scripts.
- Required regression check after login markup, CSS, theme or dependency changes:
  with credentials saved for the test origin in Chrome, click/tap Username first
  without touching Password. Verify focus, typing, saved-account suggestions,
  selection filling both fields and successful submission. Repeat after reload
  and logout, in light/dark themes, desktop/mobile and installed PWA where used.
- Add automated coverage for username hit testing, focus, editability and form
  attributes when fixing this issue. Native password-manager suggestions also
  require a real browser profile with saved credentials; record that manual
  result separately and explicitly report when it has not been tested.
- Before closing the regression, verify that the deployed binary serves the
  tested frontend. Keep test credentials and private deployment details out of
  this public document.
- `scripts/login-form.test.mjs` checks the parsed Vue template for the native
  editable username field and shared form. The build runs this guard after
  dependency installation. It does not test hit testing or native suggestions.
- Candidate deployed on 2026-11-06 after a successful full build, lint, 31
  frontend tests, 2 login structure tests, Go tests and security scans (no called
  vulnerabilities). The restarted process matches the built binary; login
  responds with HTTP 200. Real-profile Chrome suggestion validation remains open.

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
