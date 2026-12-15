import * as assert from "assert";
import * as path from "path";
import { KnownError } from "../known-error";
import { isOutside, toRepoPathWith } from "./path-boundary";

suite("lexical repository path selection", () => {
  test("prefers the first in-repository path", () => {
    assert.equal(
      toRepoPathWith(
        path.posix,
        "/repo",
        "/outside/a.ts",
        "/repo/target.ts",
        "/repo/link.ts"
      ),
      "target.ts"
    );
  });

  test("rejects all-outside Windows candidates", () => {
    assert.throws(
      () =>
        toRepoPathWith(
          path.win32,
          "S:/repo",
          "C:/outside/target.ts",
          "S:/other-workspace/link.ts"
        ),
      KnownError
    );
  });

  test("rejects all-outside POSIX candidates", () => {
    assert.throws(
      () =>
        toRepoPathWith(path.posix, "/repo", "/other/a.ts", "/repo-sibling/b.ts"),
      KnownError
    );
  });

  test("rejects an empty candidate list", () => {
    assert.throws(() => toRepoPathWith(path.posix, "/repo"), KnownError);
  });

  test("accepts the repository root and literal two-dot paths", () => {
    assert.equal(toRepoPathWith(path.posix, "/repo", "/repo"), "");
    assert.equal(
      toRepoPathWith(path.win32, "S:/repo", "S:/repo/..assets/a.ts"),
      "..assets/a.ts"
    );
  });

  test("shares one boundary rule across path styles", () => {
    assert.equal(isOutside("../file.ts", path.posix), true);
    assert.equal(isOutside("..assets/file.ts", path.posix), false);
    assert.equal(isOutside("..\\file.ts", path.win32), true);
    assert.equal(isOutside("..assets\\file.ts", path.win32), false);
    assert.equal(isOutside("C:\\file.ts", path.win32), true);
  });
});
