import * as assert from "assert";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { expectedVsix, installedPath } from "./vsix";

const identity = {
  name: "open-in-remote-repo",
  publisher: "workbench-soft",
  version: "2026.1216.1",
};

function withFixture(run: (root: string) => void): void {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsix fixture-"));
  try {
    fs.writeFileSync(path.join(root, "package.json"), JSON.stringify(identity));
    fs.mkdirSync(path.join(root, "dist"));
    run(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

suite("packaged extension fixture", () => {
  test("requires the exact nonempty VSIX, not a stale version", () => {
    withFixture((root) => {
      fs.writeFileSync(
        path.join(root, "dist", "open-in-remote-repo-1.19.0.vsix"),
        "old"
      );
      assert.throws(() => expectedVsix(root), /Missing or empty VSIX/);
      const file = path.join(
        root,
        "dist",
        `open-in-remote-repo-${identity.version}.vsix`
      );
      fs.writeFileSync(file, "");
      assert.throws(() => expectedVsix(root), /Missing or empty VSIX/);
      fs.writeFileSync(file, "synthetic package");
      assert.deepEqual(expectedVsix(root), { ...identity, file });
    });
  });

  test("rejects a missing, stale, foreign or ambiguous installation", () => {
    withFixture((root) => {
      const directory = path.join(root, "extensions");
      fs.mkdirSync(directory);
      const install = (name: string, manifest: typeof identity) => {
        const location = path.join(directory, name);
        fs.mkdirSync(location);
        fs.writeFileSync(
          path.join(location, "package.json"),
          JSON.stringify(manifest)
        );
        return fs.realpathSync(location);
      };
      assert.throws(() => installedPath(directory, identity), /found 0/);
      install("stale", { ...identity, version: "1.19.0" });
      install("foreign", { ...identity, publisher: "example" });
      install("wrong-name", { ...identity, name: "other-extension" });
      assert.throws(() => installedPath(directory, identity), /found 0/);
      const installed = install("actual", identity);
      assert.equal(installedPath(directory, identity), installed);
      install("duplicate", identity);
      assert.throws(() => installedPath(directory, identity), /found 2/);
    });
  });
});
