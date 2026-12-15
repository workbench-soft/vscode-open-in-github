import * as assert from "assert";
import { execFileSync } from "child_process";
import * as fs from "fs";
import * as path from "path";
import { commands, env, extensions, Selection, Uri, window } from "vscode";
import { createHostFixture } from "./test-profile";

suite("production extension in VS Code", () => {
  test("copies Explorer and editor links through the real commands", async function () {
    this.timeout(15000);
    const fixture = createHostFixture(process.env.REMOTE_LINK_TEST_ROOT);
    const folder = fixture.folder;
    const git = (...args: string[]) =>
      execFileSync("git", args, { cwd: folder, stdio: "pipe" });
    try {
      git("init", "-b", "main");
      fs.writeFileSync(
        path.join(folder, "a b.ts"),
        "export const answer = 42;\nexport const next = 43;\n"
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
      const editor = await window.showTextDocument(
        Uri.file(path.join(folder, "a b.ts"))
      );
      try {
        editor.selection = new Selection(0, 0, 2, 0);
        const expected = [
          ["File", "blob/main/a%20b.ts#L1-L2"],
          ["Blame", "blame/main/a%20b.ts#L1-L2"],
          ["History", "commits/main/a%20b.ts"],
        ];
        for (const [view, suffix] of expected) {
          await commands.executeCommand("openInGithub.copyInGitHub" + view);
          assert.equal(
            await env.clipboard.readText(),
            "https://github.com/example/ux-fixture/" + suffix
          );
        }
      } finally {
        await commands.executeCommand("workbench.action.closeActiveEditor");
      }
    } finally {
      await fixture.cleanup();
    }
  });
});
