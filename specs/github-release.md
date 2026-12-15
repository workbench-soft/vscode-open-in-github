# Ship each build as a GitHub release

## One-pager

- Build a versioned VSIX beside main Checks; exercise the actual installed package in a disposable VS Code test window before caching it.
- Publish that same artifact to GitHub and the Marketplace only while current Checks pass.
- The release gate preserves retry, cancellation and publication ordering. A separate main workflow runs the same packaged-host suite on Windows and macOS; both results are recorded independently. Normal startup and remote extension hosts remain separate acceptance boundaries.

## What it does for the person

Each push to `main` whose Checks pass gets a GitHub release with the `.vsix` attached, so a person installs a build without packaging it.

## User flows

1. A PR merges into `main`.
2. Checks and the Release build start on the same push.
3. Checks pass, and the release `v2026.10.30.1` publishes with `open-in-remote-repo-2026.1030.1.vsix`.
4. A person downloads it and runs `code --install-extension` on the file.

## How it works: modules, files, data

- **Build** the `build` job of `.github/workflows/release.yml` packages the `.vsix` on `ubuntu-latest`, installs and exercises that exact version with `mise run test:vsix`, then hands it to publish through the Actions cache. Its last step asks `release-gate.sh checks` for the Checks result once.
- **Publish** both a successful build and the end of Checks reach the publisher. It selects a completed build only while current Checks pass, without waiting for unfinished work. Every external write reads current Checks again. One publish runs at a time.
- **Cancel** a failed Checks callback starts `release-gate.sh cancel`, which reads current Checks before each unfinished Release run. A healthy retry keeps running.

## Limits

- **Marketplace** the workflow publishes the same `.vsix` through OIDC Trusted Publishing after the GitHub release. A Marketplace failure leaves the GitHub release in place and remains a failed publication.
- **Version** vsce takes semver only, so the `.vsix` reads `2026.1030.1`.

## Changes

### 2026-12-16 Native packaged extension hosts (E2E-VSIX-NATIVE-01)

- **Plan** [Workspace fleet spec](https://github.com/workbench-soft/workspace/blob/8153511442996ffe1496828b82c6f2d5ad788042/specs/e2e-tests.md), published in #766. The verified Linux packaged-host slice remains unchanged; baseline `2b580bdf500e03314c297e7c6dc623d395cff47a` lacks Windows and macOS hosted runs.
- **Implementation** `.github/workflows/native-hosts.yml` runs `mise run e2e` on independent Windows and macOS GitHub-hosted runners, with the existing pinned setup, 20-minute job limit, read-only permissions and no persisted checkout credentials. PR jobs remain opt-in; newer pushes cancel stale runs.
- **Acceptance** both jobs must execute the common lint, unit, build and actual VSIX host journey, including installed-path/version and native clipboard assertions. The existing Linux Checks and release gate remain unchanged. No new publication prerequisite or product behavior.
- **Evidence** local YAML parsing and structural assertions passed; the 37-line workflow blob matches the tested bytes. Pinned Oxfmt 0.78.0 and Markdownlint 0.24.1 were attempted but unavailable offline. No JS/TS changes. Actual native jobs, ordinary installed startup and remote hosts remain unverified.

- **Windows repair** the initial native job 152728194464 in [49596594193](https://github.com/workbench-soft/vscode-open-in-github/actions/runs/49596594193) passed Markdownlint and Oxlint but rejected all 118 formatter inputs, while Linux Checks passed. The existing editor config already requires LF; only shell files had Git checkout attributes. The likely cause is Windows CRLF checkout. Set `* text=auto eol=lf` to preserve repository text bytes without rewriting the source or skipping checks. A fresh disposable Git clone with `core.autocrlf=true` reproduced CRLF in six text formats before the repair; afterward all seven text fixtures matched the original LF blobs and the binary fixture was unchanged. The exact attributes blob matches the tested file. Pinned Oxfmt and Markdownlint unavailable locally; the new Windows run must confirm this diagnosis. No new scope or gate change.

- **Host lifecycle repair** Windows job 152731516797 in [49597540175](https://github.com/workbench-soft/vscode-open-in-github/actions/runs/49597540175) passed pinned formatting and all 217 unit tests, installed VSIX 1.19.0, then failed the real command test at synchronous fixture deletion with EPERM. VS Code also attempted to update the installed extension. Keep Git fixtures within the launcher-owned disposable profile and remove them only after the host exits, with bounded asynchronous retries. Direct debugger fixtures still clean themselves. Disable extension auto-update and update checks in that profile before installing; assert the installed path/version both before and after the suite. Preserve all command and clipboard assertions and propagate cleanup errors. Three local lifecycle tests and seven stubbed launcher cases passed, including install/host failure, wrong identity, mid-run version change and both launcher modes. Strict isolated TypeScript 5.8.3 passed against minimal reviewed declarations; all six tested blobs match. No file exceeds 100 lines. Pinned Oxfmt 0.78.0, Oxlint 1.93.0 and Markdownlint 0.24.1 were attempted but unavailable. A diagnostic comparison on copies with 0.80.0 found no style differences; this is not pinned proof. Actual replacement Windows, macOS, Linux Checks and release remain to verify.

- **macOS host repair** job 152736303555 in [49598865710](https://github.com/workbench-soft/vscode-open-in-github/actions/runs/49598865710) passed pinned lint, format, 219 unit tests and VSIX packaging, but test-electron 2.5.2 attempted to spawn the missing `Contents/MacOS/Electron`. Both test launchers now pass an explicit downloaded executable; on macOS it is resolved from the bundle's `Info.plist` `CFBundleExecutable` using the system `plutil` executable, with a bounded call, basename validation and a regular executable file check. No guessed filename, system VS Code fallback, dependency change or skipped test. Four new resolver tests and three existing lifecycle tests passed, as did six stub launcher cases. Isolated strict TypeScript 5.8.3 passed against reviewed API declarations. All four source blobs match the tested bytes and stay below 100 lines. Pinned Oxfmt 0.78.0, Oxlint 1.93.0 and Markdownlint 0.24.1 were attempted separately but unavailable offline; a nearby Oxfmt comparison was diagnostic only. Actual repaired macOS execution and current main/release verification remain open.

### 2026-12-16 Installed VSIX acceptance (E2E-VSIX-01)

- **Plan** [Workspace fleet spec](https://github.com/workbench-soft/workspace/blob/ecb22ccb8e7403a90d0fcbad6b9f24e5f0aab2c3/specs/e2e-tests.md), published in #755 before implementation; source baseline `5f5d38f0098c8009f5d98b55c7dbaf32dfe9fc62`.
- **Implementation** `src/test-host/vsix.ts` selects the exact current version and rejects missing, empty or ambiguous package installs. `run-vsix.ts` installs the local artifact through the existing test-electron CLI in a new profile, then `vsix-suite.ts` asserts the loaded path and version before the original command tests. Failure or success removes the profile.
- **Gates** common E2E retains lint, types, unit tests and the production bundle, then packages and exercises the VSIX. The release build uses the same test before caching its versioned payload. Source-host `npm test`, OIDC and publication rules stay unchanged.
- **Evidence** two local filesystem fixture tests and three stubbed launcher cases passed (successful routing, install failure and wrong loaded path, with profile cleanup). Isolated TypeScript 5.8.3 strict compilation passed against reviewed API declarations, not the pinned full dependency graph. All four new file blobs match the locally tested bytes; each has fewer than 100 lines. Pinned format, lint, Mocha, actual VS Code, main and release execution remain unverified. No public feature change.
- **Limits** the installed files run in a development test window; normal installed startup, Windows, macOS, remote hosts and actual publication remain open. Windows command-shell expansion characters in test paths are rejected rather than allowing profile redirection.

### 2026-12-05 Current Checks govern delayed callbacks and both publishing channels

- **Problem** old callbacks could cancel healthy retries or publish while newer Checks were pending. A callback waiting for an unfinished producer could also end before any publisher had a chance to run.
- **Controller** publisher and cancellation helpers come from `github.workflow_sha`; the source checkout, immutable cache identity and Checks queries retain the original source SHA. Failed API attempts never contribute output, and API exhaustion stays a failure.
- **Scheduling** callbacks return immediately for unfinished builds. Every eligible successful producer schedules its own publisher, which either writes while current Checks pass or cleanly defers before any write. A completed clean deferral can be selected by the later callback.
- **Cancelled jobs** recovery requires first-attempt producer and publisher metadata, one matching publisher, no assigned runner and no executed steps. Missing or ambiguous evidence, failed builds and publishers that started remain blocked.
- **Channels** Marketplace publication requires a successful GitHub publication that actually started. It reads current Checks again immediately before `vsce publish`. A status change after the GitHub release remains a visible failure instead of a clean deferral. The existing OIDC policy, `.vsix`, cache and source-tag handling are preserved.
- **Duplicates and recovery** the existing source-tag decision runs before cache retrieval. This preserves the workflow's GitHub completion contract; a tag alone does not verify Marketplace delivery. A failed Marketplace publisher remains blocked by the selector, and this change does not add automatic repair of an existing partial publication.
- **Proof** the hosted regression workflow pins Node 24.22.2 and jq 1.8.2 and executes actual shell and Git fixtures on trusted PRs and main. Existing extension type, unit, bundle and real-host checks stay in place. `.vscodeignore` already excludes all regression files from the shipped extension.

### 2026-10-30 Ship each build as a GitHub release

#### The problem

- **Runner** Checks ran on the self-hosted runner on the Windows PC. The repo is public, so a fork's pull request could run its code on that PC.
- **No release** a passing build left no file behind. A person had to build the `.vsix` by hand.

#### What changes for people

- **Download** each push to `main` whose Checks pass gets a GitHub release `v2026.10.30.1` with the `.vsix` attached.
- **Install** `code --install-extension open-in-remote-repo-2026.1030.1.vsix` installs a downloaded build.
- **Marketplace** stays a manual step. A publish needs a token and a person.

#### Version

- **Tag** the date in Sydney, then the release of the day: `v2026.10.30.1`, from `.github/scripts/next-version.sh`.
- **Extension version** vsce takes semver only, so the build turns the tag into `2026.1030.1`. A month below 10 drops its leading zero, so 5 January reads `2026.105.1`. The commit in git keeps `1.19.0`.

#### Files

- **`.github/workflows/checks.yml`** runs on `ubuntu-latest`, with the mise tool cache on.
- **`.github/workflows/release.yml`** runs after Checks passes on `main`, packages the `.vsix` into `dist/` and creates the release.
- **`.github/scripts/`** `next-version.sh` and `release-notes.sh`, from the `repo-ci` skill.
- **`mise.toml`** a `build` task runs `vsce package -o dist/`.
- **`package.json`** `@vscode/vsce` joins the dev dependencies.
- **`.gitattributes`** keeps `*.sh` at LF line endings.

#### Commits, oldest first

1. Write this plan.
2. Move Checks to `ubuntu-latest` and add Release.
3. Update the README and the changelog.

#### Docs it updated

- The develop and release sections of `README.md`.
- `CHANGELOG.md` under Unreleased.

### 2026-11-09 Week review

- **Why** the parallel release change pushed the tag before the release, left comments above the wrong steps, a guard script with mode 100644 and agent rules in the docs.
- **Changes** `release.yml` follows the `repo-ci` template, with `gh release create --target`. The pasted "Release build timing" sections go.

### 2026-11-10 Docs follow the release gate

- **Why** Release now builds beside Checks through `release-gate.sh`. The README and the architecture page said only that a release follows green Checks, and the top of this spec was empty.
- **Changes** the top of this spec, the README Release section and the Releases decision describe the build, the gate and the cancel. A stray comment in the `on:` block of `release.yml` goes.
