import * as assert from "assert";
import * as fs from "fs";
import { extensions } from "vscode";
import { run as runSuite } from "./suite";

// Fail closed before running the normal host suite if the source checkout or
// a stale install was loaded instead of the exact VSIX installed by the CLI.
function assertInstalled(): string {
  const expected = process.env.REMOTE_LINK_VSIX_PATH;
  const version = process.env.REMOTE_LINK_VSIX_VERSION;
  assert.ok(expected && version, "Expected installed package identity");
  const extension = extensions.getExtension(
    "workbench-soft.open-in-remote-repo"
  );
  assert.ok(extension, "Installed extension must be visible in VS Code");
  assert.equal(
    fs.realpathSync(extension.extensionPath),
    fs.realpathSync(expected)
  );
  assert.equal(
    (extension.packageJSON as { version: unknown }).version,
    version
  );
  return version;
}

export async function run(): Promise<void> {
  console.log(`Verified installed VSIX version ${assertInstalled()}`);
  await runSuite();
  assertInstalled();
}
