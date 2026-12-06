import * as assert from "assert";
import { bitbucketLinks } from "./bitbucket";
import { bitbucketServerLinks } from "./bitbucket-server";
import { githubLinks } from "./github";
import { gitlabLinks } from "./gitlab";
import { hideCredentials, toWebUrl } from "./web-url";

suite("Mapped link privacy", () => {
  const remote = "https://host.example/team/repo";
  const base = "https://mirror.example/context";
  const authenticated = "https://demo:sample%40password@mirror.example/context";
  const target = { remote, branch: "main", path: "docs/a.md" };

  for (const [host, links, key] of [
    ["GitHub", githubLinks, remote],
    ["GitLab", gitlabLinks, remote],
    ["Bitbucket Cloud", bitbucketLinks, remote],
    ["Bitbucket Server", bitbucketServerLinks, "https://host.example"],
  ] as const) {
    for (const view of ["file", "blame", "history"] as const) {
      test(`${host} ${view} omits mapped credentials`, () => {
        const clean = links[view]({ ...target, mapping: { [key]: base } });
        const actual = links[view]({
          ...target,
          mapping: { [key]: authenticated },
        });
        assert.equal(actual, clean);
      });
    }
  }

  test("keeps legacy mapping keys and host-only values", () => {
    assert.equal(
      githubLinks.file({
        ...target,
        mapping: {
          [`${remote}.git`]: "https://demo:sample@mirror.example",
        },
      }),
      "https://mirror.example/blob/main/docs/a.md"
    );
  });

  test("handles URL-encoded and unescaped user information", () => {
    assert.equal(
      hideCredentials("https://demo:sample password@host.example/a"),
      "https://host.example/a"
    );
    assert.equal(
      toWebUrl("https://demo:sample%40password@host.example/a.git"),
      "https://host.example/a"
    );
  });

  test("keeps an ordinary URL with an at sign in its path", () => {
    const url = "https://host.example/team/@repo";
    assert.equal(hideCredentials(url), url);
  });
});
