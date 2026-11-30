# TODO

## Code

- [ ] Fix the release flow: two Release runs on one Sydney day inside one Checks run can pick the same tag. [app-audit]

## Setup

- [ ] Publish the extension. The Marketplace has no `workbench-soft.open-in-remote-repo` yet, so users don't get the `openInGitHub.defaultRemote` fix. The new icon is in. The agent's Chrome form stayed blank, since the Chrome window rendered at 0 by 0, so the publisher and the token stay with you. (secret) 1. Open <https://marketplace.visualstudio.com/manage/createpublisher> in Chrome. Type Name `Workbench Soft`, ID `workbench-soft`, Company website `https://workbench-soft.com`, and press Create. 2. Make a personal access token with the Marketplace Manage scope at <https://dev.azure.com>. Store it in the Bitwarden project `workbench-soft` as `VSCE_PAT`, and tell an agent it is ready. 3. The agent bumps the version and runs `bws run -- mise x -- npm exec -- vsce publish`, the command in the README Release section. [publisher-workbench-soft]
- [ ] Turn on "Allow auto-merge" in the 40 private repos of `oleg-chibikov` and `workbench-soft` once the account or org moves to a paid GitHub plan; the Free plan ignores it for private repos. (payment) [auto-merge]

## Other

- [ ] Decide on `capabilities.untrustedWorkspaces`: it turns the commands off in Restricted Mode. [app-audit]
- [ ] Tighten the host match: `gitlab.com` and `bitbucket.org` match anywhere in the host, so `gitlab.company.com` gets GitLab links. It's a product call. [app-audit]
