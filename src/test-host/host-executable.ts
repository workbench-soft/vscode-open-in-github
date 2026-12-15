import { downloadAndUnzipVSCode } from "@vscode/test-electron";
import { execFileSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

function bundleExecutable(plist: string): string {
  return execFileSync(
    "/usr/bin/plutil",
    ["-extract", "CFBundleExecutable", "raw", "-o", "-", plist],
    { encoding: "utf8", timeout: 5000 }
  );
}

// test-electron 2.5.2 assumes the macOS executable is named Electron.
// Resolve the actual bundle entry point without using a machine installation.
export function resolveHostExecutable(
  reported: string,
  platform: NodeJS.Platform = process.platform,
  readName = bundleExecutable
): string {
  if (platform !== "darwin") return reported;
  const directory = path.dirname(reported);
  const contents = path.dirname(directory);
  if (
    path.basename(directory) !== "MacOS" ||
    path.basename(contents) !== "Contents" ||
    !path.dirname(contents).endsWith(".app")
  ) {
    throw new Error("Expected a downloaded macOS application bundle");
  }
  const name = readName(path.join(contents, "Info.plist")).trim();
  if (
    !name ||
    name === "." ||
    name === ".." ||
    /[\\/:\r\n]/.test(name) ||
    name.includes("\0")
  ) {
    throw new Error("Invalid macOS bundle executable name");
  }
  const executable = path.join(directory, name);
  if (!fs.lstatSync(executable).isFile()) {
    throw new Error("macOS bundle executable must be a regular file");
  }
  fs.accessSync(executable, fs.constants.X_OK);
  return executable;
}

export async function downloadHostExecutable(): Promise<string> {
  return resolveHostExecutable(await downloadAndUnzipVSCode());
}
