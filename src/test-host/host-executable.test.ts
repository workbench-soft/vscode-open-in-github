import * as assert from "assert";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { resolveHostExecutable } from "./host-executable";

function withBundle(run: (directory: string) => void): void {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "host-bundle-"));
  try {
    const directory = path.join(
      root,
      "Visual Studio Code.app",
      "Contents",
      "MacOS"
    );
    fs.mkdirSync(directory, { recursive: true });
    run(directory);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

suite("downloaded host executable", () => {
  test("reads the macOS bundle entry point, including a renamed executable", () => {
    withBundle((directory) => {
      const reported = path.join(directory, "Electron");
      for (const name of ["Electron", "Visual Studio Code"]) {
        const executable = path.join(directory, name);
        fs.writeFileSync(executable, "fixture", { mode: 0o755 });
        assert.equal(
          resolveHostExecutable(reported, "darwin", (plist) => {
            assert.equal(plist, path.join(directory, "..", "Info.plist"));
            return name + "\n";
          }),
          executable
        );
      }
    });
  });

  test("rejects invalid bundle metadata instead of escaping the bundle", () => {
    withBundle((directory) => {
      const reported = path.join(directory, "Electron");
      for (const name of [
        "",
        ".",
        "..",
        "../outside",
        "/outside",
        "a\\b",
        "a:b",
        "a\0b",
      ]) {
        assert.throws(
          () => resolveHostExecutable(reported, "darwin", () => name),
          /Invalid macOS bundle executable name/
        );
      }
      assert.throws(
        () =>
          resolveHostExecutable(
            path.join(directory, "..", "Electron"),
            "darwin"
          ),
        /Expected a downloaded macOS application bundle/
      );
    });
  });

  test("fails for a missing or non-file bundle executable", () => {
    withBundle((directory) => {
      const reported = path.join(directory, "Electron");
      assert.throws(
        () => resolveHostExecutable(reported, "darwin", () => "Missing"),
        /ENOENT/
      );
      fs.mkdirSync(path.join(directory, "Folder"));
      assert.throws(
        () => resolveHostExecutable(reported, "darwin", () => "Folder"),
        /must be a regular file/
      );
    });
  });

  test("leaves Windows and Linux executable paths unchanged", () => {
    const unused = () => assert.fail("Must not read macOS metadata");
    assert.equal(
      resolveHostExecutable("C:/Code.exe", "win32", unused),
      "C:/Code.exe"
    );
    assert.equal(
      resolveHostExecutable("/tmp/code", "linux", unused),
      "/tmp/code"
    );
  });
});
