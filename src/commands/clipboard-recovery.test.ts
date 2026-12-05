import * as assert from "assert";
import { copyWithRecovery } from "./delivery-recovery";

const url = "https://github.com/acme/repo/blob/main/a%20b.ts#L4-L9";
suite("clipboard recovery", () => {
  test("clipboard failure offers the original value without a false success message", async () => {
    const manual: string[] = [];
    const saved = await copyWithRecovery(url, {
      write: async () => {
        throw new Error("clipboard denied");
      },
      copied: () => {
        throw new Error("false success");
      },
      manual: async (link) => {
        manual.push(link);
      },
    });
    assert.equal(saved, false);
    assert.deepEqual(manual, [url]);
  });
  test("copy success is announced only after the write completes", async () => {
    const order: string[] = [];
    assert.equal(
      await copyWithRecovery(url, {
        write: async (link) => {
          order.push(link);
        },
        copied: () => {
          order.push("saved");
        },
        manual: async () => {
          throw new Error("unexpected manual copy");
        },
      }),
      true
    );
    assert.deepEqual(order, [url, "saved"]);
  });
});
