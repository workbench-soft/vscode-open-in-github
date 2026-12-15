import * as fs from "fs";
import * as os from "os";
import * as path from "path";

async function remove(directory: string): Promise<void> {
  await fs.promises.rm(directory, {
    recursive: true,
    force: true,
    maxRetries: 10,
    retryDelay: 100,
  });
}

// Keep opened Git fixtures inside the disposable profile until VS Code exits.
export async function withHostProfile(
  run: (profile: string) => Promise<void>
): Promise<void> {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "remote-link-host-"));
  try {
    const user = path.join(profile, "user-data", "User");
    fs.mkdirSync(user, { recursive: true });
    fs.writeFileSync(
      path.join(user, "settings.json"),
      JSON.stringify({
        "extensions.autoUpdate": false,
        "extensions.autoCheckUpdates": false,
      })
    );
    await run(profile);
  } finally {
    await remove(profile);
  }
}

export function createHostFixture(profile: string | undefined) {
  const folder = fs.mkdtempSync(
    path.join(profile ?? os.tmpdir(), "remote-link-smoke-")
  );
  return {
    folder,
    // The launcher owns the profile; direct debugger runs clean their own fixture.
    cleanup: async () => {
      if (profile === undefined) await remove(folder);
    },
  };
}
