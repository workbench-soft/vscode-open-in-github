<img src="assets/icon.png" width="96" alt="">

# Open in Remote Repo

A VS Code extension that opens the current file or folder on GitHub, GitLab or Bitbucket, or copies its link.

It forks [Open in GitHub](https://github.com/d4rkr00t/vscode-open-in-github), written by Stanislav Sysoev.

## Install

1. Open VS Code Quick Open (Ctrl+P, or ⌘+P on a Mac).
2. Paste the command below.
3. Press Enter.

```text
ext install workbench-soft.open-in-remote-repo
```

Remove the original Open in GitHub before you install. The two extensions share their command ids.

## Use it

Open the command palette (Ctrl+Shift+P, or ⌘+Shift+P on a Mac) in a file and pick a command:

- **Remote Repo: Open File URL** opens the file, with the selected lines marked.
- **Remote Repo: Open Blame URL** opens the blame page.
- **Remote Repo: Open History URL** opens the history page.
- **Copy File URL, Copy Blame URL, Copy History URL** put the same links on the clipboard, each under the `Remote Repo:` prefix.

A right click in the editor opens or copies the file URL. A right click on a file or folder in the Explorer does the same for that item. GitHub and GitLab folder links open the tree view, including the repository root.

VS Code asks before it opens a host outside its trusted domains, such as GitLab or a company server. Pick **Configure Trusted Domains** in that dialog to stop the question for that host.

## What it does

- **Branch** links go to the remote's default branch, then main or master. The current branch takes over only while the file is missing from all of them.
- **Hosts** GitHub, in-house GitHub servers, GitLab, Bitbucket and Bitbucket Server.
- **Default branch** a setting picks the branch to try first.
- **Selections** a selection over several lines links to the whole range.

## Settings

Put these in the workspace settings:

```js
{
  ...
  // The branch to try first. Empty tries the remote default, then main, then master
  "openInGitHub.defaultBranch": "",
  "openInGitHub.defaultRemote": "origin",

  // Swaps one remote URL for another in the generated link
  "openInGitHub.remoteURLMapping": {
    "https://mirror.github.com": "https://github.com",
  }
  ...
}
```

SSH remotes with bracketed IPv6 hosts open the corresponding HTTPS address.
User names and passwords in HTTP or HTTPS remote URLs and mapping values stay out of opened and copied links.

`openInGitHub.repositoryType` picks the host: `auto` (the default), `github`, `bitbucket`, `bitbucket-server` or `gitlab`.

## Develop

[mise](https://mise.jdx.dev) pins Node 22 and runs the checks.

| Task                              | Command                               |
| --------------------------------- | ------------------------------------- |
| Install the packages              | `mise x -- npm ci`                    |
| Lint before each push             | `git config core.hooksPath .githooks` |
| Lint, typecheck, tests and bundle | `mise run check`                      |
| Bundle into `out/extension.js`    | `mise x -- npm run compile`           |
| Tests inside a VS Code window     | `mise run e2e`                        |
| Package into `dist/` as a `.vsix` | `mise run build`                      |

A clone made before 2026-11-14 may still hold `.git/hooks/pre-commit` from the old `pre-commit` package, which now blocks each commit. Delete that file, or set `core.hooksPath` as above.

Press F5 in VS Code to start a window with the extension loaded. `docs/architecture.md` maps the code.

The Checks workflow (`.github/workflows/checks.yml`) runs on `ubuntu-latest` for pushes to main and manual dispatches. Pull requests trigger the workflow too, but its checks job runs only when the repository variable `CHECKS_ON_BRANCHES` is `true`.

The job runs `mise run e2e`. It preserves the existing check task, then packages and installs the exact versioned VSIX in a disposable VS Code profile. The host verifies the loaded package path and version before running the existing Explorer and editor command suite. Linux uses Xvfb. Install the packages first with `mise x -- npm ci`; Linux needs Xvfb and the VS Code runtime libraries. On other platforms use a test desktop, since the host checks write the native clipboard. Run `mise run test:vsix` after packaging to test only that artifact, or `mise x -- npm test` for the original source-host tests.

The separate **Native extension hosts** workflow runs the same `mise run e2e` suite on hosted Windows and macOS. Both jobs run independently on main and manual dispatches; PR jobs use the same `CHECKS_ON_BRANCHES` opt-in. This adds platform verification without changing the Linux publication gate.

## Release

Each push to main whose Checks pass gets a [GitHub release](https://github.com/workbench-soft/vscode-open-in-github/releases) with the `.vsix` attached.

- **Build** `.github/workflows/release.yml` packages the `.vsix` on `ubuntu-latest` beside Checks, on the same push. The exact release-version VSIX must pass the installed-host test before it enters the publication cache.
- **Gate** a failed Checks run cancels the build. Once Checks pass, the release publishes. `.github/scripts/release-gate.sh` ties the two runs together.

- **Tag** the date in Sydney and the release of the day, such as `v2026.10.30.1`.
- **Extension version** vsce takes semver only, so that `.vsix` reads `2026.1030.1`. The version in git stays as it is.
- **Install** download the `.vsix` and run `code --install-extension open-in-remote-repo-2026.1030.1.vsix`.
- **Marketplace** the same `.vsix` goes to the [Marketplace](https://marketplace.visualstudio.com/items?itemName=workbench-soft.open-in-remote-repo) right after, through Trusted Publishing, so no token sits in the repo.

## Credits

[Stanislav Sysoev](https://github.com/d4rkr00t) wrote [Open in GitHub](https://github.com/d4rkr00t/vscode-open-in-github), and this extension started as a fork of it. Its MIT licence and copyright stay in `LICENSE`.

The logo comes from [https://octodex.github.com/](https://octodex.github.com/).
