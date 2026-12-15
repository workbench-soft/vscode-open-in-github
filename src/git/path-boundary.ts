import * as path from "path";
import { KnownError } from "../known-error";

/**
 * Gives the path from the repo root with forward slashes, from the first of
 * `paths` that sits inside the repo. Callers pass the symlink target first,
 * so the path exists on the remote, unless the target sits outside the repo
 * or on another Windows drive. Rejects when no candidate is inside.
 */
export function toRepoPath(repoRoot: string, ...paths: string[]): string {
  return toRepoPathWith(path, repoRoot, ...paths);
}

type PathStyle = Pick<typeof path, "relative" | "sep" | "isAbsolute">;

/** Uses the same boundary selection for native and explicit path styles. */
export function toRepoPathWith(
  style: PathStyle,
  repoRoot: string,
  ...paths: string[]
): string {
  const relatives = paths.map((p) => style.relative(repoRoot, p));
  const inside = relatives.find((r) => !isOutside(r, style));
  if (inside === undefined) {
    throw new KnownError("This file or folder isn't in a git repo.");
  }
  return inside.split(style.sep).join("/");
}

/** A literal name beginning with two dots is not a parent directory. */
export function isOutside(relative: string, style: PathStyle = path): boolean {
  return (
    relative === ".." ||
    relative.startsWith(`..${style.sep}`) ||
    style.isAbsolute(relative)
  );
}
