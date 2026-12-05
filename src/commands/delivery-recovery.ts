export type RecoveryChoice = "retry" | "copy" | undefined;
type OpenPort = {
  open: (url: string) => PromiseLike<boolean>;
  recover: () => PromiseLike<RecoveryChoice>;
  copy: (url: string) => PromiseLike<unknown>;
};
type CopyPort = {
  write: (url: string) => PromiseLike<void>;
  copied: () => void;
  manual: (url: string) => PromiseLike<unknown>;
};

/** A resolved false is a failed open too. Retain the exact link for recovery. */
export async function openWithRecovery(url: string, port: OpenPort) {
  for (;;) {
    try {
      if (await port.open(url)) return;
    } catch {
      // VS Code can reject when the local browser or remote bridge is unavailable.
    }
    const action = await port.recover();
    if (action === "copy") {
      await port.copy(url);
      return;
    }
    if (action !== "retry") return;
  }
}

/** A failed clipboard write opens a selectable value, without claiming success. */
export async function copyWithRecovery(url: string, port: CopyPort) {
  try {
    await port.write(url);
  } catch {
    await port.manual(url);
    return false;
  }
  port.copied();
  return true;
}
