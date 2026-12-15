import { runTests } from "@vscode/test-electron";
import * as path from "path";
import { downloadHostExecutable } from "./host-executable";
import { withHostProfile } from "./test-profile";

// Downloads VS Code and runs the production extension in a disposable profile.
async function main(): Promise<void> {
  await withHostProfile(async (profile) => {
    await runTests({
      vscodeExecutablePath: await downloadHostExecutable(),
      extensionDevelopmentPath: path.resolve(__dirname, "../../../"),
      extensionTestsPath: path.resolve(__dirname, "./suite"),
      launchArgs: [
        "--user-data-dir",
        path.join(profile, "user-data"),
        "--extensions-dir",
        path.join(profile, "extensions"),
      ],
      extensionTestsEnv: { REMOTE_LINK_TEST_ROOT: profile },
    });
  });
}

main().catch((err) => {
  console.error(err);
  console.error("Failed to run tests");
  process.exit(1);
});
