import * as assert from "assert";
import { KnownError } from "../known-error";
import { createGitRunner, runGit } from "./git-runner";

suite("git process boundary", () => {
  test("passes the arguments and working directory and trims output", async () => {
    const git = createGitRunner((args, cwd, done) => {
      assert.deepEqual(args, ["config", "remote.origin; touch pwned.url"]);
      assert.equal(cwd, "/repo");
      done(null, "  remote URL\n", "");
    });
    assert.equal(
      await git(["config", "remote.origin; touch pwned.url"], "/repo"),
      "remote URL"
    );
  });

  test("says git is missing without changing the process PATH", async () => {
    const error = Object.assign(new Error("missing"), { code: "ENOENT" });
    const git = createGitRunner((_args, _cwd, done) => done(error, "", ""));
    await assert.rejects(
      git(["--version"], "/repo"),
      (err) =>
        err instanceof KnownError &&
        err.text === "VS Code can't find git. Install git, or add it to the PATH."
    );
  });

  test("maps a killed process to the existing timeout message", async () => {
    const error = Object.assign(new Error("timeout"), { killed: true });
    const git = createGitRunner((_args, _cwd, done) => done(error, "", ""));
    await assert.rejects(
      git(["config"], "/repo"),
      (err) =>
        err instanceof KnownError &&
        err.text === "git {0} took more than {1} seconds."
    );
  });

  test("keeps git's stderr when it has a message", async () => {
    const error = new Error("exit 1");
    const git = createGitRunner((_args, _cwd, done) =>
      done(error, "", " fatal: missing remote\n")
    );
    await assert.rejects(
      git(["config"], "/repo"),
      (err) => err === "fatal: missing remote"
    );
  });

  test("keeps the original process error when stderr is empty", async () => {
    const error = new Error("exit 1");
    const git = createGitRunner((_args, _cwd, done) => done(error, "", " "));
    await assert.rejects(git(["config"], "/repo"), (err) => err === error);
  });

  test("the native adapter runs git", async () => {
    assert.match(await runGit(["--version"], process.cwd()), /^git version /);
  });
});
