import * as assert from "assert";
import { openWithRecovery } from "./delivery-recovery";

const url = "https://github.com/acme/repo/blob/main/a%20b.ts#L4-L9";
suite("link delivery recovery", () => {
  test("a successful browser open needs no recovery", async () => {
    await openWithRecovery(url, {
      open: async (link) => {
        assert.equal(link, url);
        return true;
      },
      recover: async () => {
        throw new Error("unexpected prompt");
      },
      copy: async () => {
        throw new Error("unexpected copy");
      },
    });
  });
  test("a resolved false preserves the exact link for copying", async () => {
    const copied: string[] = [];
    await openWithRecovery(url, {
      open: async () => false,
      recover: async () => "copy",
      copy: async (link) => {
        copied.push(link);
      },
    });
    assert.deepEqual(copied, [url]);
  });
  test("a rejected browser launch can retry successfully", async () => {
    let attempts = 0;
    let prompts = 0;
    await openWithRecovery(url, {
      open: async () => {
        if (++attempts === 1) throw new Error("browser missing");
        return true;
      },
      recover: async () => {
        prompts++;
        return "retry";
      },
      copy: async () => {
        throw new Error("unexpected copy");
      },
    });
    assert.equal(attempts, 2);
    assert.equal(prompts, 1);
  });
  test("dismissal does not retry or alter the clipboard", async () => {
    let attempts = 0;
    await openWithRecovery(url, {
      open: async () => {
        attempts++;
        return false;
      },
      recover: async () => undefined,
      copy: async () => {
        throw new Error("unexpected copy");
      },
    });
    assert.equal(attempts, 1);
  });
});
