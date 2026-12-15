import * as assert from "assert";
import * as fs from "fs";
import * as path from "path";
import { createHostFixture, withHostProfile } from "./test-profile";

suite("host profile lifecycle", () => {
  test("retains the fixture until the launcher exits and disables updates", async () => {
    let root = "";
    await withHostProfile(async (profile) => {
      root = profile;
      const settings = fs.readFileSync(
        path.join(profile, "user-data", "User", "settings.json"),
        "utf8"
      );
      assert.deepEqual(JSON.parse(settings), {
        "extensions.autoUpdate": false,
        "extensions.autoCheckUpdates": false,
      });
      const fixture = createHostFixture(profile);
      const file = path.join(fixture.folder, "fixture.txt");
      fs.writeFileSync(file, "owned bytes");
      await fixture.cleanup();
      assert.equal(fs.readFileSync(file, "utf8"), "owned bytes");
    });
    assert.ok(root);
    assert.equal(fs.existsSync(root), false);
  });

  test("cleans the entire profile after host failure", async () => {
    let root = "";
    const failure = new Error("host failed");
    await assert.rejects(
      withHostProfile(async (profile) => {
        root = profile;
        createHostFixture(profile);
        throw failure;
      }),
      (error) => error === failure
    );
    assert.ok(root);
    assert.equal(fs.existsSync(root), false);
  });

  test("a direct debugger fixture cleans itself", async () => {
    const fixture = createHostFixture(undefined);
    assert.ok(fs.existsSync(fixture.folder));
    await fixture.cleanup();
    assert.equal(fs.existsSync(fixture.folder), false);
  });
});
