import { execFile } from "child_process";
import { KnownError } from "../known-error";

/** Runs git with `args` in `cwd` and resolves with the trimmed output. */
export type Git = (args: string[], cwd: string) => Promise<string>;

const timeoutMs = 10_000;

type GitProcessError = Error & {
  code?: string | number | null;
  killed?: boolean;
};
type GitCompletion = (
  error: GitProcessError | null,
  stdout: string,
  stderr: string
) => void;
type GitProcess = (args: string[], cwd: string, done: GitCompletion) => void;

/** Maps process results without depending on the machine's git installation. */
export function createGitRunner(start: GitProcess): Git {
  return (args, cwd) =>
    new Promise((resolve, reject) => {
      start(args, cwd, (error, stdout, stderr) => {
        if (error?.killed) {
          reject(
            new KnownError("git {0} took more than {1} seconds.", [
              args[0],
              String(timeoutMs / 1000),
            ])
          );
        } else if (error?.code === "ENOENT") {
          reject(
            new KnownError(
              "VS Code can't find git. Install git, or add it to the PATH."
            )
          );
        } else if (error) {
          reject(stderr.trim() || error);
        } else {
          resolve(stdout.trim());
        }
      });
    });
}

/** Passes arguments without a shell, limits execution and disables prompts. */
export const runGit: Git = createGitRunner((args, cwd, done) => {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: "0" };
  execFile("git", args, { cwd, env, timeout: timeoutMs }, done);
});
