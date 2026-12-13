import * as assert from "assert";
import * as path from "path";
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

  test("preserves the last fallback when no candidate is inside", () => {
    assert.equal(
      toRepoPathWith(
        path.win32,
        "S:/repo",
        "C:/outside/target.ts",
        "S:/other-workspace/link.ts"
      ),
      "../other-workspace/link.ts"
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
