import * as fs from "fs";
import * as path from "path";

type Identity = { name: string; publisher: string; version: string };

function readIdentity(directory: string): Identity {
  const value = JSON.parse(
    fs.readFileSync(path.join(directory, "package.json"), "utf8")
  ) as Partial<Identity>;
  if (
    typeof value.name !== "string" ||
    !/^[\w-]+$/.test(value.name) ||
    typeof value.publisher !== "string" ||
    !/^[\w-]+$/.test(value.publisher) ||
    typeof value.version !== "string" ||
    !/^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(value.version)
  ) {
    throw new Error("Invalid extension identity");
  }
  return {
    name: value.name,
    publisher: value.publisher,
    version: value.version,
  };
}

export function expectedVsix(root: string): Identity & { file: string } {
  const identity = readIdentity(root);
  const file = path.join(
    root,
    "dist",
    `${identity.name}-${identity.version}.vsix`
  );
  if (
    !fs.existsSync(file) ||
    !fs.statSync(file).isFile() ||
    fs.statSync(file).size === 0
  ) {
    throw new Error(`Missing or empty VSIX: ${file}`);
  }
  return { ...identity, file };
}

export function installedPath(directory: string, expected: Identity): string {
  const matches = fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const candidate = path.join(directory, entry.name);
      if (
        !entry.isDirectory() ||
        !fs.existsSync(path.join(candidate, "package.json"))
      )
        return [];
      const actual = readIdentity(candidate);
      return actual.name === expected.name &&
        actual.publisher === expected.publisher &&
        actual.version === expected.version
        ? [fs.realpathSync(candidate)]
        : [];
    });
  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly one installed ${expected.publisher}.${expected.name}@${expected.version}; found ${matches.length}`
    );
  }
  return matches[0];
}
