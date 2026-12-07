import * as assert from "assert";
import { bitbucketLinks } from "./bitbucket";
import { bitbucketServerLinks } from "./bitbucket-server";
import { githubLinks } from "./github";
import { gitlabLinks } from "./gitlab";

suite("Explorer folder links", () => {
  const target = {
    remote: "https://example.com/team/repo",
    branch: "main",
    path: "nested dir/a#b",
    directory: true,
  };

  for (const [name, links] of [
    ["GitHub", githubLinks],
    ["GitLab", gitlabLinks],
  ] as const) {
    test(`${name} opens nested directories without a line anchor`, () => {
      assert.equal(
        links.file({ ...target, lines: { start: 2 } }),
        "https://example.com/team/repo/tree/main/nested%20dir/a%23b"
      );
    });

    test(`${name} opens the repository root as a tree`, () => {
      assert.equal(
        links.file({ ...target, path: "" }),
        "https://example.com/team/repo/tree/main"
      );
    });

    test(`${name} still opens files as blobs`, () => {
      assert.equal(
        links.file({ ...target, directory: false, lines: { start: 2 } }),
        "https://example.com/team/repo/blob/main/nested%20dir/a%23b#L2"
      );
    });
  }

  test("keeps directory-capable Bitbucket routes", () => {
    assert.equal(
      bitbucketLinks.file(target),
      "https://example.com/team/repo/src/main/nested%20dir/a%23b"
    );
    assert.equal(
      bitbucketServerLinks.file(target),
      "https://example.com/projects/team/repos/repo/browse/nested%20dir/a%23b?at=refs%2Fheads%2Fmain"
    );
  });
});
