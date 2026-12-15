import * as assert from "assert";
import * as path from "path";
import { KnownError } from "../known-error";
import { isOutside, toRepoPathWith } from "./path-boundary";

suite("lexical repository path selection", () => {
  test("prefers the first in-repository path", () => {
    const result = toRepoPathWith(
      path.posix,
      "/repo",
      "/outside/a.ts",
      "/repo/target.ts",
      "/repo/link.ts"
    );
    assert.equal(result, "target.ts");
  });

  test("rejects all-outside Windows candidates", () => {
    const root = "S:/repo";
    const target = "C:/outside/target.ts";
    const link = "S:/other-workspace/link.ts";
    const select = () => toRepoPathWith(path.win32, root, target, link);
    assert.throws(select, KnownError);
  });

  test("rejects all-outside POSIX candidates", () => {
    const root = "/repo";
    const target = "/other/a.ts";
    const link = "/repo-sibling/b.ts";
    const select = () => toRepoPathWith(path.posix, root, target, link);
    assert.throws(select, KnownError);
  });

  test("rejects an empty candidate list", () => {
    assert.throws(() => toRepoPathWith(path.posix, "/repo"), KnownError);
  });

  test("accepts the repository root and literal two-dot paths", () => {
    assert.equal(toRepoPathWith(path.posix, "/repo", "/repo"), "");
    const root = "S:/repo";
    const result = toRepoPathWith(path.win32, root, "S:/repo/..assets/a.ts");
    assert.equal(result, "..assets/a.ts");
  });

  test("shares one boundary rule across path styles", () => {
    assert.equal(isOutside("../file.ts", path.posix), true);
    assert.equal(isOutside("..assets/file.ts", path.posix), false);
    assert.equal(isOutside("..\\file.ts", path.win32), true);
    assert.equal(isOutside("..assets\\file.ts", path.win32), false);
    assert.equal(isOutside("C:\\file.ts", path.win32), true);
  });
});
