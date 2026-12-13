import * as assert from "assert";
import { toWebUrl } from "./web-url";

suite("IPv6 Git remotes", () => {
  const page = "https://[2001:db8::1]/group/repo";

  test("converts an SSH URL with an IPv6 address and port", () => {
    assert.equal(toWebUrl("ssh://git@[2001:db8::1]:2222/group/repo.git"), page);
  });

  test("converts SCP-style IPv6 addresses with or without a user", () => {
    assert.equal(toWebUrl("git@[2001:db8::1]:group/repo.git"), page);
    assert.equal(toWebUrl("[2001:db8::1]:group/repo.git"), page);
  });

  test("rejects an invalid bracketed host", () => {
    const remote = "ssh://git@[2001:db8::1::2]/group/repo.git";
    assert.equal(toWebUrl(remote), undefined);
  });
});
