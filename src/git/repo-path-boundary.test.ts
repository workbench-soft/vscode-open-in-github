import * as assert from "assert";
import { promises as fs } from "fs";
import * as os from "os";
import * as path from "path";
import { existingFolder } from "./repo-path";

suite("existingFolder boundary", () => {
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
