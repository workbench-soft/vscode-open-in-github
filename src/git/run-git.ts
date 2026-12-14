import { KnownError } from "../known-error";
import { type Git, runGit } from "./git-runner";

export { runGit };
export type { Git };

/**
 * The repo root above `dir`. Outside a repo, git's English `fatal:` line
 * gives way to a translated message. Other failures, such as dubious
 * ownership, keep git's text, since it names the fix.
 */
export function findRepoRoot(git: Git, dir: string): Promise<string> {
  return git(["rev-parse", "--show-toplevel"], dir).catch((err) =>
    Promise.reject(
      /not a git repository/.test(String(err))
        ? new KnownError("This file or folder isn't in a git repo.")
        : err
    )
  );
}

/**
 * The URL of `remote` as the repo config stores it. A remote with a second
 * push URL added by `git remote set-url --add` keeps the first, which git
 * fetches from.
 */
export function readRemoteUrl(git: Git, repoRoot: string, remote: string) {
  return git(["config", "--get-all", `remote.${remote}.url`], repoRoot).then(
    (urls) => urls.split(/\r?\n/)[0],
    (err: unknown) => {
      // Git config exits with code 1 and no diagnostic when the key is absent.
      // Preserve timeouts, missing executables and actual Git diagnostics.
      if (!(err instanceof Error && "code" in err && err.code === 1)) {
        throw err;
      }
      throw new KnownError(
        'No remote "{0}" in this repo. Set openInGitHub.defaultRemote to a name from git remote.',
        [remote]
      );
    }
  );
}

/**
 * The URL git fetches `remote` from, with `url.<base>.insteadOf` aliases
 * applied. ls-remote works on git older than 2.7 and makes no network call.
 */
export function readFetchUrl(git: Git, repoRoot: string, remote: string) {
  return git(["ls-remote", "--get-url", "--", remote], repoRoot);
}
