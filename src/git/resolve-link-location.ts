import * as path from "path";
import { KnownError } from "../known-error";
import {
  existingFolder,
  linkPathOf,
  realPathOf,
  toRepoPath,
} from "./repo-path";
import { findRepoRoot, Git } from "./run-git";

/** Resolves the repository and remote-relative path without a VS Code window. */
export async function resolveLinkLocation(
  git: Git,
  openedPath: string,
  isFolder: boolean,
  workspaceRoot?: string
): Promise<{ repoRoot: string; repoPath: string }> {
  const startDir = await existingFolder(
    isFolder ? openedPath : path.dirname(openedPath),
    workspaceRoot
  );
  if (!startDir) {
    throw new KnownError("This file or folder isn't in a git repo.");
  }
  const repoRoot = await findRepoRoot(git, startDir);
  const linkPath = await linkPathOf(openedPath);
  const repoPath = toRepoPath(
    repoRoot,
    await realPathOf(openedPath, linkPath),
    linkPath,
    openedPath
  );
  return { repoRoot, repoPath };
}
