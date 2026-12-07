# The open-in-remote-repo fork: main or master links and Explorer commands

## What it does for the person

None written down yet.

## User flows

None written down yet.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

None written down yet.

## Changes

### 2025-10-01 The open-in-remote-repo fork: main or master links and Explorer commands

Built from 2025-10-01 to 2025-10-14. A later history reset folded these commits into one, and the local backup mirror of `vscode-open-in-github` keeps the originals under `refs/backup/master`.

#### The problem

The fork needed a name of its own, and the picker asked too often.

#### What changes for people

- **Open a link** the link goes to main or master, and no picker shows.
- **Explorer** a right click opens or copies the URL of a file or folder.
- **Symlinked file** the link points at main.

#### Files

- **`package.json`** edited.
- **`src/common.ts`** edited.
- **`src/test/common.test.ts`** edited.
- **`src/file.ts`** edited.
- **`src/extension.ts`** edited.
- **`.gitignore`** edited.
- **`src/test/file.test.ts`** edited.

#### Commits, oldest first

1. feat: link to main or master without a picker (991be7b, 2025-10-01)
2. feat: open or copy a file or folder URL from the Explorer (8f59875, 2025-10-01)
3. chore: publish as oleg-chibikov.open-in-remote-repo (926d0c3, 2025-10-01)
4. fix: link a symlinked file to main, drop ?plain=1 without lines (656ff0c, 2025-10-14)

#### Docs it updated

- `README.md`

### 2026-12-07 Explorer folder links

- **Contract** opening or copying a folder from Explorer uses the tree page on GitHub and GitLab, including the repository root. File links keep their blob page and selected lines. Bitbucket hosts keep their existing directory-capable views.
- **Acceptance** a nested folder with spaces and a repository root produce tree URLs without line anchors. A file in that folder still produces a blob URL. Exercise both URL builders and the real Explorer copy command.
