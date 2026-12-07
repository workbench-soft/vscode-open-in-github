import * as assert from "assert";
import { bitbucketLinks } from "./bitbucket";
import { bitbucketServerLinks } from "./bitbucket-server";
import { githubLinks } from "./github";
import { gitlabLinks } from "./gitlab";
import { pickHost } from "./pick-host";

suite("pickHost", () => {
  test("reads the host from the remote on auto", () => {
    assert.equal(pickHost("auto", "https://bitbucket.org/a/b"), bitbucketLinks);
    assert.equal(pickHost("auto", "https://gitlab.com/a/b"), gitlabLinks);
    assert.equal(pickHost("auto", "https://git.corp/a/b"), githubLinks);
  });

  test("reads the host alone, not the repo path", () => {
    assert.equal(
      pickHost("auto", "https://github.com/acme/gitlab-com-sync"),
      githubLinks
    );
    assert.equal(
      pickHost("auto", "https://github.com/acme/bitbucket_org-tools"),
      githubLinks
    );
  });

  test("does not treat lookalike hosts as public hosting services", () => {
    for (const host of [
      "gitlab.com.example.org",
      "notgitlab.com",
      "bitbucket-org.example.org",
      "bitbucket.org.example.org",
    ]) {
      assert.equal(pickHost("auto", `https://${host}/a/b`), githubLinks);
    }
  });

  test("normalizes host case and ignores the port", () => {
    assert.equal(
      pickHost("auto", "https://BITBUCKET.ORG:8443/a/b"),
      bitbucketLinks
    );
  });

  test("allows an explicit type on a custom host", () => {
    assert.equal(
      pickHost("gitlab", "https://gitlab.com.example.org/a/b"),
      gitlabLinks
    );
  });

  test("takes the named type over the remote", () => {
    assert.equal(
      pickHost("bitbucket-server", "https://git.corp/a/b"),
      bitbucketServerLinks
    );
    assert.equal(pickHost("github", "https://gitlab.com/a/b"), githubLinks);
  });

  test("reads the host from the remote for an unknown type", () => {
    assert.equal(pickHost("gitea", "https://gitlab.com/a/b"), gitlabLinks);
    assert.equal(pickHost("toString", "https://gitlab.com/a/b"), gitlabLinks);
    assert.equal(pickHost(undefined, "https://gitlab.com/a/b"), gitlabLinks);
  });
});
