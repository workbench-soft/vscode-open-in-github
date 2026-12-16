# Changelog

## Unreleased

- Publish the verified build after assembly. Checks reports diagnostics independently. See [REL02](https://github.com/workbench-soft/workspace/blob/main/specs/release-check-independence.md).

- **Tests** run the installed VSIX suite on isolated Windows and macOS hosts in addition to Linux, keeping each platform's result visible.

- **Release tests** install the actual versioned VSIX into an isolated VS Code profile and verify that its packaged commands pass before caching it for publication.

- **Repository paths** Open and Copy report an error instead of generating a link when every candidate is outside the repository.

- **Repository paths** Open and Copy retain trailing whitespace in a repository root instead of looking for a different directory.

- **Tests** run the production extension in a disposable VS Code host through `mise run e2e`, checking Explorer and editor file, blame and history links.

- **Translations** guard all nine supported languages against missing locale files, blank translations and lost message placeholders in CI.

- **Remote errors** keep Git timeouts, missing executable messages and config diagnostics instead of reporting every failed remote lookup as a missing remote.

- **Architecture** separate lexical repository path selection from filesystem probing and test the shared boundary rule for POSIX and Windows paths.

- **Architecture** separate the Git process adapter from repository queries and test process errors without changing the test runner's PATH.

- **Windows paths** exercise cross-drive and literal two-dot folder boundaries on every CI host, while retaining the native Windows test.

- **Remote URLs** Open links for SSH Git remotes on bracketed IPv6 addresses.

- **Architecture** separate repository and file location resolution from the VS Code command, with unit tests for deleted files, Explorer folders and workspace boundaries.

- **Remote URLs** malformed web remotes fall back to the expanded Git remote or show the existing no-web-page error instead of generating an invalid link.

- Redact remote URL credentials from command error messages.

- **Releases** a version whose tag exists without its GitHub release now gets the release and the Marketplace update on the next Release run. A tag counts as shipped only once its release exists.

- **Explorer** GitHub and GitLab folder links open the directory tree rather than the file view.

- **Bitbucket** file and blame links with special characters in their filenames keep the correct selected line anchor.

- **Remote hosts** automatic detection no longer mistakes custom hosts containing `gitlab.com` or lookalike Bitbucket names for the public services.

- **Paths** symlinks and deleted files inside folders whose names start with two dots now retain the correct repository path.

- **Private links** mapped web addresses no longer include user names or passwords in opened or copied links.

- **Current release checks** delayed callbacks cannot cancel a healthy retry or publish while current Checks are pending; release writes and publication recovery now have shell regression coverage.

- **Browser recovery** a failed Open offers Try again and Copy link. If the clipboard is unavailable, a selectable link remains available for manual copying; only a confirmed write reports success.

- **Faster checks** the unit test compilation checks source types once before the production bundle, removing two repeated compiler runs from CI while standalone packaging keeps its type check.

- **No release for docs** the publish job runs the shared `affected` step of `workbench-soft/ci` with `since: release`, so a push that changed only Markdown or `docs/` since the last tag publishes no release and no Marketplace version. Proof with `affected.ts --since release`: code commit `e0f286c` gives `run=true`, docs commit `2530d30` gives `run=false`.
- **Marketplace** each release also lands on the VS Code Marketplace as `workbench-soft.open-in-remote-repo`.

- **Own icon** a branch that leaves as an arrow to the remote, on a violet to pink tile, in place of the GitHub Octodex picture.

- **Previews** Open and Copy work from the command palette on an image or PDF preview.

- **Right branch** a local branch named `origin/main` no longer hides the remote `main`.

- **Deleted files** a file whose folder was deleted on disk, or opened through a symlink or junction, gets the right link.

- **More remotes** `git://` and `ftp://` remotes drop `.git` on every host, so Bitbucket Server and GitLab links open.

- **Faster** each click waits for one round of git calls in place of two, and the download shrinks from 100 KB to 34 KB.

- **Clear errors** a file outside a git repo, and a PC without git, get a plain message in your language in place of `fatal: not a git repository` or `spawn git ENOENT`.

- **Languages** the git timeout, a missing remote and a Bitbucket Server remote with no project show their error in the VS Code display language.

- **Smaller package** the unused screenshot of the old remote and branch picker is gone.

- **Right branch** a link goes to the branch when a tag shares its name, to the fetch remote when it also pushes to a mirror, and opens for a file deleted on disk but still open in the editor.

- **Safer links** only http and https links open in the browser, and the "no web page" error leaves the token out of the remote URL.

- **Smaller package** the .vsix leaves out TODO.md, docs, lint configs, the git hook and unused screenshots. A test checks each bundle translates every message the code shows.

- **Older runs stop on GitHub** a newer push to `main` cancels the Checks and the release build of the older commit through `concurrency`, with the local-ci page off too.

- **Lint before the push** a pre-push hook runs `mise run lint`, so a lint or format error stays on the PC instead of failing Checks on `main`.

- **Docs** the README, the architecture page and the release spec describe the build beside Checks and the cancel on a failed Checks run.

- **CI** Release builds beside Checks again and publishes once they pass, through `release-gate.sh`. A failed Checks run cancels the build. No job waits on a runner for the other workflow.

- **CI** Release starts on `workflow_run` once Checks pass on `main`, one at a time. It no longer holds a PC runner while it waits, which starved Checks and timed releases out.

- **CI** `gh release create` makes the tag with the release, so a failed publish leaves no stray tag. The Release comments say what each step does, the guard script is the `repo-ci` one with its run bit, and the docs lose the agent rules pasted in by the CI rollout.
- **CI** Format the workflow YAML so the checks pass.
- **Parallel release builds** releases build beside checks after a push. Only publication waits for matching checks; open PRs hold no build.

- **CI** Release waits while a PR of an agent session is open, so the last merge of a batch releases them all.
- **Docs** each heading of `docs/features.md` links its spec, and each feature that had no spec got one.
- **Markdown** markdownlint-cli2 lints the docs in `mise run lint` and CI.

- Specs: one file per feature under `specs/`, with each dated spec moved in as an entry under `## Changes`.
- **Architecture decisions** `docs/architecture.md` gets a Decisions section. Each big choice names its reason, its cost and the rivals it beat.

- **Lint and format** oxlint lints the code, and oxfmt formats it in place of Prettier. `mise run lint` runs both.

- **Languages** the commands, settings and messages follow the VS Code display language: Russian, German, French, Spanish, Chinese, Japanese, Korean and Norwegian, along with English.
- **Install** the README gives Ctrl+P for Quick Open, with ⌘+P for a Mac.
- **Credits** the README names Stanislav Sysoev, who wrote the original Open in GitHub.
- **CI** runs on a GitHub runner on each push and PR, since the repo is public.
- **Default branch** the repo now uses `main` in place of `master`. CI runs on pushes to `main`.
- **Releases** each push to `main` whose Checks pass gets a GitHub release with the `.vsix`, built on `ubuntu-latest`.
