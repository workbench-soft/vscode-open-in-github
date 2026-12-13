/**
 * Turns a `git remote` URL into a web URL: SSH, git and FTP forms become
 * https, and the `.git` suffix, the trailing slash and any user name or
 * token go. A URL with no web form, such as a local path, gives undefined.
 */
export function toWebUrl(remoteUrl: string): string | undefined {
  const url = toWebForm(remoteUrl.trim());
  if (!url || !isWebLink(url)) return undefined;
  return hideCredentials(stripGitSuffix(url)).replace(/\/$/, "");
}

/**
 * Drops the user name and token after any `scheme://`, so a remote such as
 * `hg::https://user:token@host/repo` can show in a message or a link.
 */
export function hideCredentials(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      if (!parsed.username && !parsed.password) return url;
      parsed.username = "";
      parsed.password = "";
      return parsed.href.replace(/\/$/, "");
    }
  } catch {
    // Non-web remote forms still use the fallback below.
  }
  return url.replace(/(:\/\/)[^/\s]*@/g, "$1");
}

/** Drops `.git` at the end only, so a host such as `code.git.corp` stays. */
function stripGitSuffix(url: string): string {
  return url.replace(/\.git(?=\/?$)/, "");
}

function toWebForm(url: string): string | undefined {
  if (/^https?:/.test(url)) return url;
  // `ssh://[user@]host[:port]/owner/repo.git`, also as `git+ssh://`
  const ssh = url.match(
    /^(?:git\+)?ssh(?:\+git)?:\/\/(?:[^@/]*@)?(\[[0-9a-fA-F:.]+\]|[^:/]+)(?::\d+)?\/(.+)$/
  );
  if (ssh) return `https://${ssh[1]}/${ssh[2]}`;
  // `[user@]host:owner/repo.git`. The path after the colon may start with a
  // digit, as in `1Password/sdk`, so no port is read there. With no user, the
  // host needs a dot or a bracketed IPv6 address, which leaves out a
  // Windows drive and an alias like `gh:`.
  const scp = url.match(
    /^(?:([^@/]+)@)?(\[[0-9a-fA-F:.]+\]|[^:/\\]+):(?!\/\/)\/?(.+)$/
  );
  if (scp && (scp[1] || scp[2].includes(".") || scp[2].startsWith("["))) {
    return `https://${scp[2]}/${scp[3]}`;
  }
  if (/^ftps?:/.test(url)) return url.replace(/^ftp/, "http");
  if (url.startsWith("git:")) return url.replace(/^git/, "https");
  return undefined;
}

/**
 * True for an http or https link. A `remoteURLMapping` value from a cloned
 * repo's settings could give `file:` or `vscode:`, which the OS would run.
 */
export function isWebLink(url: string): boolean {
  if (!/^https?:\/\/[^/\\?#\s]/i.test(url)) return false;
  try {
    return Boolean(new URL(url).hostname);
  } catch {
    return false;
  }
}
