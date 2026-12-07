import * as assert from "assert";
import { execFileSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { commands, env, extensions, Uri } from "vscode";

suite("production extension in VS Code", () => {
  test("activates its commands and copies the exact Explorer link", async function () {
    this.timeout(15000);
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "remote-link-smoke-"));
    const git = (...args: string[]) =>
      execFileSync("git", args, { cwd: folder, stdio: "pipe" });
    try {
      git("init", "-b", "main");
      fs.writeFileSync(
        path.join(folder, "a b.ts"),
        "export const answer = 42;\n"
      );
      fs.mkdirSync(path.join(folder, "nested dir"));
      fs.writeFileSync(
        path.join(folder, "nested dir", "child.ts"),
        "export {};"
      );
      git("add", ".");
      git(
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=fixture@example.com",
        "commit",
        "-m",
        "Fixture"
      );
      git(
        "remote",
        "add",
        "origin",
        "https://github.com/example/ux-fixture.git"
      );
      git("update-ref", "refs/remotes/origin/main", "HEAD");
      const extension = extensions.getExtension(
        "workbench-soft.open-in-remote-repo"
      );
      assert.ok(
        extension,
        "The production extension must load in the test host"
      );
      await extension.activate();
      const registered = await commands.getCommands(true);
      assert.equal(
        registered.filter((id) => id.startsWith("openInGithub.")).length,
        8
      );
      await commands.executeCommand(
        "openInGithub.copyInGitHubExplorer",
        Uri.file(path.join(folder, "a b.ts"))
      );
      assert.equal(
        await env.clipboard.readText(),
        "https://github.com/example/ux-fixture/blob/main/a%20b.ts"
      );
      const assertFolder = async (relative: string, suffix: string) => {
        await commands.executeCommand(
          "openInGithub.copyInGitHubExplorer",
          Uri.file(path.join(folder, relative))
        );
        assert.equal(
          await env.clipboard.readText(),
          `https://github.com/example/ux-fixture/tree/main${suffix}`
        );
      };
      await assertFolder("nested dir", "/nested%20dir");
      await assertFolder("", "");
    } finally {
      fs.rmSync(folder, { recursive: true, force: true });
    }
  });
});
