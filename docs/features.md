# Features

## Open a file, blame or history link

- **What** opens the file, its blame or its history on the remote host, with the selected lines.
- **Where** the command palette, under `Remote Repo:`, and the editor right click menu for the file link. From the palette it also works on an image or PDF preview.
- **Limits** the link uses the `openInGitHub.defaultRemote` remote, `origin` by default. History links carry no line anchor. Bitbucket file and blame anchors escape special characters in the filename.
- **Paths** repository roots with trailing whitespace work on filesystems that permit those names. If no candidate is inside the repository, the command reports the existing outside-repository error instead of generating a link.
- **Recovery** if VS Code cannot open the browser, choose **Try again** or **Copy link**. If clipboard access also fails, a selectable link stays available for manual copying.
- **Trusted domains** VS Code asks before it opens a host outside its trusted domains, such as GitLab or a company server. **Configure Trusted Domains** in that dialog stops the question for the host.

Spec: [link-commands](../specs/link-commands.md).

## Copy a link

- **What** puts the same links on the clipboard and shows a notice with the URL.
- **Where** the `Remote Repo: Copy` commands and the editor right click menu.
- **Limits** the copy goes through VS Code, so a remote window fills the local clipboard.

Spec: [link-commands](../specs/link-commands.md).

## Links from the Explorer

- **What** opens or copies the link of a file or a folder.
- **Where** the Explorer right click menu.
- **Limits** the link has no line anchor. GitHub and GitLab open folders in their tree view, including the repository root. A symlink target inside the repo is preferred, including folders whose names start with two dots.

Spec: [open-in-remote-repo](../specs/open-in-remote-repo.md).

## Main or master first

- **What** links point at a branch that already holds the file: `openInGitHub.defaultBranch`, the remote HEAD, `main`, then `master`.
- **Where** every command. The setting is in the VS Code settings.
- **Limits** a file missing from those branches links to the current branch, or to the commit on a detached HEAD.

Spec: [open-in-remote-repo](../specs/open-in-remote-repo.md).

## Hosts and mapped URLs

- **What** GitHub and GitHub servers, GitLab, Bitbucket and Bitbucket Server. `openInGitHub.remoteURLMapping` swaps a remote URL for another.
- **IPv6** SSH remotes with bracketed IPv6 hosts use the same address for HTTPS links.
- **Where** `openInGitHub.repositoryType` picks the host. `auto` reads it from the remote URL.
- **Limits** on `auto`, only the exact hosts `bitbucket.org` and `gitlab.com` select their own link formats. Other hosts, including lookalike subdomains, get GitHub links. Bitbucket Server reads the project and repo from the end of the remote, after `/scm` in an https clone URL.
- **Privacy** HTTP and HTTPS user information stays out of opened and copied links, including mapped addresses.
- **Safety** Open takes http and https links only. A mapped URL with another scheme, such as `file:` or `vscode:`, shows an error and stays closed.

Spec: [remote-hosts](../specs/remote-hosts.md).

## Languages

- **What it does** the command names, the settings and the messages follow the VS Code display language: English, Russian, German, French, Spanish, Chinese, Japanese, Korean or Norwegian.
- **Where** the command palette, the context menus, the settings page and the pop-up messages.
- **Limits** any other display language gets English. Norwegian shows only with a community language pack, since VS Code ships none.

Spec: [languages](../specs/languages.md).
