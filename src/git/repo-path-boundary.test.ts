import * as assert from "assert";
import { promises as fs } from "fs";
import * as os from "os";
import * as path from "path";
import { existingFolder, toRepoPath, toRepoPathWith } from "./repo-path";

suite("repository path boundaries", () => {
  test("prefers a symlink target in a literal dot-dot-prefixed folder", () => {
    const root = path.resolve("repo");
    assert.equal(
      toRepoPath(
        root,
        path.join(root, "..assets", "a.ts"),
        path.join(root, "link.ts")
      ),
      "..assets/a.ts"
    );
  });

  test("climbs through a literal dot-dot-prefixed folder inside the top", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "repo-path-"));
    const folder = path.join(root, "..assets");
    try {
      await fs.mkdir(folder);
      assert.equal(
        await existingFolder(path.join(folder, "deleted"), root),
        folder
      );
      assert.equal(
        await existingFolder(path.join(root, "..", "deleted"), root),
        undefined
      );
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });
});

suite("Windows repository path boundaries", () => {
  test("keeps the opened path when a target is on another drive", () => {
    assert.equal(
      toRepoPathWith(
        path.win32,
        "S:/repo",
        "C:/real/repo/src/a.ts",
        "S:/repo/src/a.ts"
      ),
      "src/a.ts"
    );
  });

  test("keeps a literal dot-dot-prefixed Windows folder inside the repo", () => {
    assert.equal(
      toRepoPathWith(
        path.win32,
        "S:/repo",
        "S:/repo/..assets/a.ts",
        "S:/repo/link.ts"
      ),
      "..assets/a.ts"
    );
  });
});
