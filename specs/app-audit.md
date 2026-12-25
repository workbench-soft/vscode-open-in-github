# Audit fixes: safer links, more remotes, a browser that opens in remote windows

## One-pager

- **Problem** Remote links must represent repository files and handle remotes,
  path edge cases and failures consistently. An all-outside candidate list
  currently yields an invalid fallback path.
- **Fix** Keep the existing link and error contracts; reject a path that is
  outside the repository instead of constructing its link.
- **How** Use the shared lexical boundary selector and existing localized
  error, with cross-platform regression coverage.
- **Risks** A real Windows extension-host check remains separate from
  portable path tests.
- **State** AUDIT-PATH-01 is done and released in v2026.12.17.1.

## What it does for the person

None written down yet.

## User flows

None written down yet.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

None written down yet.

## Changes

### 2026-10-30 Audit fixes: safer links, more remotes, a browser that opens in remote windows

Planned on 2026-10-30 from an app audit of the whole repo. Each fix is its own commit.

#### The problem

- **Open** the `open` package passes the link through PowerShell on Windows, so `users.$id.tsx` opens as `users..tsx`. In SSH and container windows it opens no browser on the person's machine.
- **Remotes** a token in a GitLab remote lands in the link, and some remotes give a wrong host or no link at all.
- **Partial clones** each click downloads the file up to 4 times, and offline it waits 23 seconds.
- **Lines** a selection that ends at the start of a line links one line too many.

#### What changes for people

- **Open** links open through VS Code, on the person's machine, in local and remote windows. VS Code asks before it opens a host outside its trusted domains, such as GitLab.
- **Tokens** user names and tokens in https remotes stay out of the link.
- **Remotes** owners that start with a digit, Bitbucket Server `/scm/` remotes and aliases such as `gh:owner/repo` give the right link. An `insteadOf` mirror stays out of the link.
- **Paths** file names with `#`, `?`, `%`, `$` or a space are escaped.
- **Errors** a remote with no web form, and an unsaved file, show a message in place of silence.
- **Speed** the branch check reads only trees, so a partial clone fetches nothing, and git stops after 10 seconds.

#### Files

- **`src/links/`** remote parsing, host detection, path escaping, Bitbucket Server.
- **`src/git/`** branch check, git timeout, remote URL, repo path on another drive.
- **`src/commands/`** opening through VS Code, the selected lines, the error messages.
- **`package.json`** the `open` package goes, the setting text is rewritten.
- **`tsconfig.json`** strict type checks.
- **`.github/workflows/checks.yml`** runs `mise run check` on each push to main.

#### Left for later

The `## app-audit` section of `TODO.md` lists the findings left and the reason.

### 2026-11-14 Audit fixes: translated errors, previews, branch and path edge cases

Planned on 2026-11-14 from a second app audit of the whole repo. Each fix is its own commit.

- **Errors** git timeouts, a missing remote, a file outside a repo and a PC without git show a translated message. `src/known-error.ts` carries the English key from `git/` and `links/`.
- **Previews** the palette commands read the active tab when no text editor is open.
- **Branch** the branch check names `refs/remotes/<remote>/<branch>` in full, and runs beside the remote HEAD lookup.
- **Paths** a deleted folder or a symlinked workspace still gives the right repo path.
- **Remotes** `.git` goes from `git://` and `ftp://` remotes on every host.
- **Package** a 256 px icon, the dead `pre-commit` and `lint-staged` packages gone, minor tool updates.
- **CI** each Release job gets only the token rights it uses.

Files: `src/`, `l10n/`, `package.json`, `package-lock.json`, `assets/`, `.github/workflows/release.yml`, the docs and `TODO.md`.

### 2026-12-07 Literal two-dot path names

- **Acceptance** a symlink target inside a folder such as `..assets` is preferred to the link path. A deleted path inside that folder climbs to an existing ancestor without leaving the workspace.
- **Boundary** only the parent segment `..`, a relative path beginning with that segment and separator, or an absolute relative result (another Windows drive) is outside the repo.
- **Tests** use a literal two-dot directory and retain the outside-workspace and cross-drive cases.

### 2026-12-07 Escaped Bitbucket line anchors

- **Acceptance** file and blame links escape the selected filename in both
  the URL path and the line-range anchor, including spaces, #, ?, % and $.
  The range separator stays unchanged and history remains anchor-free.
- **Tests** both views cover the same reserved-character filename.

### 2026-12-13 Windows path boundary coverage

- **Acceptance** cross-drive targets keep the opened path and literal
  two-dot-prefixed folders remain inside the repository under Windows path
  semantics.
- **Tests** exercise the production path selection with Node's explicit
  Windows path API on every CI host; retain the native Windows test.
  This does not replace a real Windows extension-host check.

### 2026-12-16 Repository path containment

The path selector currently falls back to its final candidate when every candidate
is outside the repository. A test explicitly preserves that fallback. This
can produce a link containing a parent path instead of a repository file.

The fix retains the first in-repository candidate, including the root and
literal two-dot names. If no candidate is inside, it reports the existing
localized outside-repository error instead of building a link. No new UI
or dependency is needed.

- [x] AUDIT-PATH-01: Reject all-outside and empty candidate lists, retain
      valid fallback and root behavior. Acceptance: POSIX and Windows path tests
      cover the new error and existing in-repository cases.
      Evidence: selector and regression tests merged in PR #64 (`f9e3cf2`).
      [PR #65](https://github.com/workbench-soft/vscode-open-in-github/pull/65) repaired
      the formatting of the tests. At `34fa4f6` both path tests passed in
      [Checks](https://github.com/workbench-soft/vscode-open-in-github/actions/runs/49821495936),
      and [Release](https://github.com/workbench-soft/vscode-open-in-github/actions/runs/49821495736)
      published [v2026.12.17.1](https://github.com/workbench-soft/vscode-open-in-github/releases/tag/v2026.12.17.1)
      on GitHub and in the Marketplace. State: done.
