import * as assert from "assert";
import { readWebRemote } from "../commands/web-remote";
import { isWebLink, toWebUrl } from "./web-url";

suite("malformed web remotes", () => {
  for (const remote of [
    "https://",
    "http:///owner/repo",
    "https://host.xz:bad/owner/repo",
    "https://[broken/owner/repo",
  ]) {
    test(`rejects ${remote}`, () => {
      assert.equal(toWebUrl(remote), undefined);
      assert.equal(isWebLink(remote), false);
    });
  }

  test("tries the expanded remote if the stored web URL is malformed", async () => {
    const result = await readWebRemote(
      async ([command]) => {
        if (command === "config") return "https://";
        return "git@github.com:a/b.git";
      },
      "/repo",
      "origin"
    );
    assert.deepEqual(result, {
      stored: "https://",
      web: "https://github.com/a/b",
    });
  });

  test("does not deliver a link when neither remote is valid", async () => {
    const result = await readWebRemote(async () => "https://", "/repo", "origin");
    assert.equal(result.web, undefined);
  });
});
