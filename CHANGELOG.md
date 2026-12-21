# Changelog

All notable changes to `@particle-academy/fancy-passkeys-ui` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Pre-1.0.** Breaking changes land in MINOR releases until 1.0.0. The version
> number is not yet a compatibility promise, so read this file before upgrading
> a minor.

## [Unreleased]

## [0.3.0] - 2026-12-21

### Changed

- **BREAKING: needs `@particle-academy/react-fancy` 6.33.0 or newer** (peer range `>=6.33.0 <7.0.0`, was `>=4.9.0`), the release that added the intent colours used below. **To do:** `npm install @particle-academy/react-fancy@^6.33.0` before or with this upgrade. No prop changed.
- **Every colour follows the theme.** The surfaces passed fixed hues to react-fancy (`red`, `amber`, `blue`, `emerald`), which a theme cannot restyle. They now pass intents: errors and revoke are `danger`, the revoke confirmation is `warning` (`danger` for the last passkey), sign-in, enroll and save are `info`, and supported features are `success`. **No default colour looks different:** each intent paints the hue it replaces until a theme sets `--fancy-p-*`.
- Use Vitest, jsdom and a local React createRoot/act test harness; remove testing-library development dependencies without changing assertions or test counts.

### Security

- Patch the cross-spawn development dependency tree for GHSA-ghv9-86vm-4v8m on Windows; the published package is unchanged.

- Patch the Vite development dependency tree for GHSA-p4f5-76q4-ffq7; dev-server only; the published package is unchanged.

## [0.2.2] - 2026-11-19

### Added

- **`@simplewebauthn/browser` 14 is supported.** The peer range widens from
  `^13.0.0` to `>=13.3.0 <15`; the suite and typecheck pass on 13.3.0 and
  14.0.0, and CI now tests the 13.3.0 floor as well as the locked 14. v14's
  browser changes are additive (`sendSignal()`, `browserSupportsPasskeys()`,
  `getBrowserCapabilities()`) plus a Node 22 floor this package already had.
  **Consumer action:** none. Widening only adds versions; if you are on 13.0
  to 13.2, move to 13.3 or later. Pairs with `@particle-academy/fancy-passkeys`
  accepting `@simplewebauthn/server` 14.

### Changed

- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.

- Test environment: jsdom moved to 30 (devDependency only), dropping the deprecated `whatwg-encoding`. Consumer action: none.
- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` is now the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. The contributor notes it held moved to `CONTRIBUTING.md`, and `CLAUDE.md` is now a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224

### Fixed

- **`PasskeyManager` no longer drops a passkey it just enrolled** when
  `onEnroll` writes it into the bound state, which is exactly what the README's
  example does (`setState((prev) => ({ ...prev, passkeys: [...] }))`). Once
  `onEnroll` resolved, the manager emitted `status: "idle"` on top of the state
  it had last rendered, which did not have the passkey yet, and a host whose
  `onChange` is `setState` took that as the whole next state. The server listed
  the passkey and the surface did not (found by the `passkeys` lab benchmark).
  Every emission made after awaiting a host callback (`onEnroll`, `onRename`,
  `onRevoke`, and the error state when one throws) is now built from the state
  the host has committed, after its queued updates render. It is still the FULL
  next state. **Consumer action:** none; the README pattern now works as shown.

### Security

- Update Vitest to 4.1.12 for security fixes; dev toolchain only, nothing to do.

- `source-map-js` is pinned forward to `^1.2.2` via `overrides`. Versions up to
  1.2.1 allow an event-loop denial of service through indexed source-map section
  offsets, and it arrives here transitively through the build toolchain.
  **Nothing for a consumer to do, and no runtime change**: an npm package does
  not ship a lockfile, so this governs builds OF this repo, not anything
  installed FROM it. Recorded rather than left silent because the override it
  sits beside — `shell-quote` `^1.9.0`, added for an earlier advisory — was
  carried with no note of why, and had drifted back inside the vulnerable range
  before anyone looked.
- **Dev toolchain only — no runtime change, nothing for consumers to do.** The
  lockfile now resolves `vite` 8.3.5 (was 8.2.2), whose bundled
  `launch-editor` fixes GHSA-587h-7wmj-h5pm (HIGH, `fs.existsSync()` check
  bypassable on Windows), GHSA-698v-4r3x-3vcv (`escapeCmdArgs()` omits `%`
  escaping on Windows) and GHSA-r825-w8mm-5pxw (editor CLI flag
  misinterpretation). `vite` is only reached through the test/dev toolchain
  and the published package does not ship our lockfile, so the exposure was
  this repo's own dev server.

## 0.2.1 — 2026-08-12

### Security

- **Fixed a polynomial ReDoS in `createFetchTransport`'s `baseUrl` handling**
  (CodeQL `js/polynomial-redos`).

  The trailing-slash trim used `/\/+$/`, which anchors a greedy run at the end
  of the string. On a long run of slashes that is *not* followed by
  end-of-string, the engine restarts the run at every position — quadratic.
  Measured at 30,000 slashes: ~590ms through the regex, 0ms without one. It
  scales, so a longer string is seconds.

  **What to do:** nothing. Behaviour is identical for every input — the
  trimming is now a scan instead of a match, and a test asserts both the parity
  and the linear timing.

  The realistic exposure was small, since `baseUrl` is normally a
  developer-supplied constant. It is fixed anyway: "no attacker can reach this
  today" is a property of the call sites, which change, not of the function,
  which is where the flaw lives.

## 0.2.0 — 2026-08-07

### Changed

- **BREAKING — Node 22 is now declared as the floor.** `engines.node` is `>=22`, where this package previously declared **nothing at all**.

  Declaring nothing was not the same as supporting old Node: a consumer on 18 installed cleanly and found out at runtime.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

- **BREAKING — React 18 is no longer supported.** `peerDependencies.react` / `react-dom` are now `^19.0.0`.

  **What you must do:** on React 19, nothing. On React 18, stay on the previous release, or upgrade your app to 19 first.

  React 18 support was a claim nothing tested — every build and test in this package ran against 19, so the 18 half of the old range was never executed. An untested compatibility claim is worse than an absent one, because it reads as support.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

## 0.1.0 — 2026-08-01

**First published release.** Passkey sign-in and passkey management, plus a React-free `/client` subpath for the browser ceremony. Its MCP bridge is **management-only by design** — no tool completes a ceremony, because a gesture plus biometric is something only the human has.

### Added

- Initial implementation. **Not published** — no npm release and no tag exists
  for this yet.
- `./client` — a **React-free** subpath carrying the browser half of both
  ceremonies: `registerPasskey`, `authenticateWithPasskey`,
  `isPasskeySupported`, `isPlatformAuthenticatorAvailable`,
  `isConditionalUiAvailable`, and `normalizeCeremonyError`. Works against
  either backend, from any frontend, with no React in the tree.
- `PasskeyTransport` — a one-method (`post(path, body?)`) seam, so an app with
  its own fetch wrapper, auth headers or retry policy implements it in four
  lines instead of configuring ours.
- `createFetchTransport()` — the batteries-included transport: `POST`, JSON,
  `credentials: "same-origin"`, and Laravel's CSRF header (explicit token, or
  the `XSRF-TOKEN` cookie when none is given).
- `PasskeyCeremonyError` and `PasskeyServerError` — every rejection from
  `./client` is typed. A backend's own `PasskeyErrorCode` survives on
  `serverCode` instead of being flattened to `ceremony_failed`.
  Note that the first-party backends redact `unknown_credential`,
  `user_handle_mismatch` and `counter_regressed` to `verification_failed`
  before they reach the wire, so do not branch on those three — see the
  README's Human+ section.
- `authenticateWithPasskey` accepts an `AbortSignal`, wired to
  `WebAuthnAbortService.cancelCeremony()` so tearing down a conditional-UI
  request actually closes the browser prompt rather than walking away from it.
  An abort settles as `cancelled`, never as a failure.
- `PasskeyManager` rename is staged through `renamingId` + `draftName`, with
  `save-rename` / `cancel-rename` handles alongside the revoke ones.
- `tailwindcss` added to `external` in `tsup.config.ts` so all five peers are
  externalised, and `packaging.test.ts` asserts it.
- `PasskeySignIn` — a controlled sign-in surface. Discoverable (usernameless)
  by default; `mode="email"` for the username-first flow.
- `PasskeyManager` — a controlled list of a user's passkeys with rename and
  revoke.
- `PasskeyStatus` — a purely visual support/availability indicator.
- Both interactive surfaces satisfy the Human+ component contract: controlled
  `value` + `onChange` emitting the full next state, stable
  `data-fancy-passkey-*` handles keyed by credential ID, JSON-serializable
  props, `onActivity` events, and `pendingMode` on revoke.

### Security

- **No agent can complete a ceremony, by construction.** The surfaces expose
  state and intent; `navigator.credentials.get()` needs a user gesture and a
  biometric, and neither is something a bridge can supply. The MCP bridge
  (`registerPasskeyBridge`, shipped in `@particle-academy/agent-integrations`
  ≥ 0.34.0) has no ceremony-completing tool — that absence is the design, not an
  omission, and a test there asserts the tool names against a closed list so it
  cannot be "finished" into existence.
- Revoking a passkey is `pendingMode`-capable, and the last remaining passkey
  is flagged as a lockout in the confirmation payload rather than being
  silently revoked.
- Ceremony errors are normalised so a cancelled prompt (`NotAllowedError`)
  reads as "cancelled", not "failed" — a login surface that reports abandonment
  as an error trains users to distrust it.
- A regressed signature counter (`clonedAt`) is rendered as an announced alert
  on the credential's own row, not as a line of metadata. It means the private
  key may exist on more than one device, which is a security event.

### Notes

- **Tailwind needs an `@source` line for react-fancy's dist, and the README now
  says so.** Tailwind v4 does not scan `node_modules`; without it the surfaces
  mount and behave perfectly and render completely unstyled — which is exactly
  what the first browser render of this package produced. This package's own
  classes ship in its stylesheet and need no `@source`.
- **No `listPasskeys()` in `./client`.** The wire contract defines four
  endpoints and all four are ceremony endpoints. Listing, renaming and revoking
  are ordinary CRUD over the app's own model, so `PasskeyManager` is fully
  controlled and the host wires it — rather than this package inventing a fifth
  endpoint neither backend serves.
- `npm test` runs `tsup` first (`pretest`). The packaging test asserts against
  the **built** `dist/client.js`, and a packaging test that skips when the build
  is missing is a packaging test that never runs in the one situation it exists
  for.
