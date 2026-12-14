import * as assert from "assert";
import { KnownError } from "../known-error";
import { createGitRunner } from "./git-runner";
import { findRepoRoot, readFetchUrl, readRemoteUrl } from "./run-git";

suite("findRepoRoot", () => {
  test("says the file is outside a git repo", async () => {
    const git = () =>
      Promise.reject(
        "fatal: not a git repository (or any of the parent directories): .git"
      );
    await assert.rejects(
      findRepoRoot(git, "/tmp"),
      (err) =>
        err instanceof KnownError &&
        err.text === "This file or folder isn't in a git repo."
    );
  });

  test("keeps git's own text for other failures", async () => {
    const dubious = "fatal: detected dubious ownership in repository at '/r'";
    const git = () => Promise.reject(dubious);
    await assert.rejects(findRepoRoot(git, "/r"), (err) => err === dubious);
  });
});

suite("readRemoteUrl", () => {
  test("hands the remote name to git as one argument", async () => {
    const calls: string[][] = [];
    const git = async (args: string[]) => {
      calls.push(args);
      return "git@github.com:a/b.git";
    };
    await readRemoteUrl(git, "/repo", "origin; touch pwned");
    await readFetchUrl(git, "/repo", "origin; touch pwned");
    assert.deepEqual(calls, [
      ["config", "--get-all", "remote.origin; touch pwned.url"],
      ["ls-remote", "--get-url", "--", "origin; touch pwned"],
    ]);
  });

  test("keeps the first of several URLs, the one git fetches", async () => {
    const git = async () =>
      "https://github.com/a/first.git\nhttps://gitlab.com/b/mirror.git";
    assert.equal(
      await readRemoteUrl(git, "/repo", "origin"),
      "https://github.com/a/first.git"
    );
  });

  test("names the setting when the remote is missing", async () => {
    const error = Object.assign(new Error("exit 1"), { code: 1 });
    const git = createGitRunner((_args, _cwd, done) => done(error, "", ""));
    await assert.rejects(
      readRemoteUrl(git, "/repo", "upstream"),
      (err: Error) => err.message.startsWith('No remote "upstream"')
    );
  });

  test("preserves the Git timeout and missing executable messages", async () => {
    const cases = [
      {
        error: Object.assign(new Error("timeout"), { killed: true }),
        text: "git {0} took more than {1} seconds.",
      },
      {
        error: Object.assign(new Error("missing"), { code: "ENOENT" }),
        text: "VS Code can't find git. Install git, or add it to the PATH.",
      },
    ];
    for (const { error, text } of cases) {
      const git = createGitRunner((_args, _cwd, done) => done(error, "", ""));
      await assert.rejects(
        readRemoteUrl(git, "/repo", "origin"),
        (err) => err instanceof KnownError && err.text === text
      );
    }
  });

  test("preserves config diagnostics even with exit code 1", async () => {
    const error = Object.assign(new Error("exit 1"), { code: 1 });
    const diagnostic = "fatal: unable to read config file";
    const git = createGitRunner((_args, _cwd, done) =>
      done(error, "", diagnostic)
    );
    await assert.rejects(
      readRemoteUrl(git, "/repo", "origin"),
      (err) => err === diagnostic
    );
  });
});
