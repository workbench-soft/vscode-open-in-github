import { runTests } from "@vscode/test-electron";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

// Downloads VS Code and runs the production extension in a disposable profile.
async function main(): Promise<void> {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "remote-link-host-"));
  try {
    await runTests({
      extensionDevelopmentPath: path.resolve(__dirname, "../../../"),
      extensionTestsPath: path.resolve(__dirname, "./suite"),
      launchArgs: [
        "--user-data-dir",
        path.join(profile, "user-data"),
        "--extensions-dir",
        path.join(profile, "extensions"),
      ],
    });
  } finally {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

main().catch((err) => {
  console.error(err);
  console.error("Failed to run tests");
  process.exit(1);
});
