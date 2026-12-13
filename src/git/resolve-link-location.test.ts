import * as assert from "assert";
import { promises as fs } from "fs";
import * as path from "path";
import { KnownError } from "../known-error";
import { resolveLinkLocation } from "./resolve-link-location";
import { Git } from "./run-git";

suite("resolveLinkLocation", () => {
  test("finds the nearest existing parent of a deleted file", async () => {
    const root = await fs.realpath(__dirname);
    const git: Git = async (args, cwd) => {
      assert.deepStrictEqual(args, ["rev-parse", "--show-toplevel"]);
      assert.equal(cwd, root);
      return root;
    };
    const opened = path.join(root, "deleted-folder", "file.ts");
    const location = await resolveLinkLocation(git, opened, false, root);
    assert.deepStrictEqual(location, {
      repoRoot: root,
      repoPath: "deleted-folder/file.ts",
    });
  });

  test("starts inside an Explorer folder", async () => {
    const root = await fs.realpath(path.dirname(__dirname));
    const folder = await fs.realpath(__dirname);
    const git: Git = async (args, cwd) => {
      assert.deepStrictEqual(args, ["rev-parse", "--show-toplevel"]);
      assert.equal(cwd, folder);
      return root;
    };
    const location = await resolveLinkLocation(git, folder, true, root);
    assert.deepStrictEqual(location, {
      repoRoot: root,
      repoPath: path.basename(folder),
    });
  });

  test("never calls git outside the workspace boundary", async () => {
    const root = await fs.realpath(__dirname);
    const top = path.join(root, "deleted-repo");
    const git: Git = async () => {
      assert.fail("Git must not run outside the workspace");
    };
    await assert.rejects(
      resolveLinkLocation(git, path.join(top, "file.ts"), false, top),
      KnownError
    );
  });
});
