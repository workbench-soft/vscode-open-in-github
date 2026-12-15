import { runTests, runVSCodeCommand } from "@vscode/test-electron";
import * as path from "path";
import { downloadHostExecutable } from "./host-executable";
import { withHostProfile } from "./test-profile";
import { expectedVsix, installedPath } from "./vsix";

// test-electron launches Windows CLI and host commands through cmd.exe.
function cliPath(value: string): string {
  if (process.platform !== "win32") return value;
  if (/[%!"\r\n]/.test(value)) {
    throw new Error("Cannot safely quote this Windows test path");
  }
  return `"${value}"`;
}

async function main(): Promise<void> {
  const root = path.resolve(__dirname, "../../../");
  const artifact = expectedVsix(root);
  // Do not let an enclosing session or portable install redirect the CLI.
  const isolatedEnv = {
    ELECTRON_RUN_AS_NODE: undefined,
    VSCODE_IPC_HOOK_CLI: undefined,
    VSCODE_PORTABLE: undefined,
    VSCODE_EXTENSIONS: undefined,
  };
  await withHostProfile(async (profile) => {
    const directory = path.join(profile, "extensions");
    const args = [
      `--user-data-dir=${cliPath(path.join(profile, "user-data"))}`,
      `--extensions-dir=${cliPath(directory)}`,
      "--disable-telemetry",
    ];
    await runVSCodeCommand(
      [...args, "--install-extension", cliPath(artifact.file), "--force"],
      { spawn: { env: { ...process.env, ...isolatedEnv }, timeout: 120000 } }
    );
    const installed = installedPath(directory, artifact);
    await runTests({
      vscodeExecutablePath: await downloadHostExecutable(),
      extensionDevelopmentPath: cliPath(installed),
      extensionTestsPath: cliPath(path.resolve(__dirname, "./vsix-suite")),
      launchArgs: args,
      extensionTestsEnv: {
        ...isolatedEnv,
        REMOTE_LINK_TEST_ROOT: profile,
        REMOTE_LINK_VSIX_PATH: installed,
        REMOTE_LINK_VSIX_VERSION: artifact.version,
      },
    });
  });
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
