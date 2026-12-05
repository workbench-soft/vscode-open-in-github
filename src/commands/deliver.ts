import { env, l10n, Uri, window } from "vscode";
import { isWebLink } from "../links/web-url";
import { copyWithRecovery, openWithRecovery } from "./delivery-recovery";

/**
 * Opens through VS Code, so a remote window opens the browser on the
 * person's machine. VS Code takes a string here, though its types say Uri.
 * A Uri would decode and encode the link again (microsoft/vscode#85930).
 */
export async function openInBrowser(url?: string) {
  if (!url) return;
  if (!isWebLink(url)) {
    throw l10n.t(
      "{0} isn't an http or https link, so it stays closed. Check openInGitHub.remoteURLMapping.",
      url
    );
  }
  await openWithRecovery(url, {
    open: (link) => env.openExternal(link as unknown as Uri),
    recover: async () => {
      const retry = l10n.t("Try again");
      const copy = l10n.t("Copy link");
      const choice = await window.showWarningMessage(
        l10n.t("Could not open the browser. Try again or copy the link."),
        retry,
        copy
      );
      return choice === retry ? "retry" : choice === copy ? "copy" : undefined;
    },
    copy: copyToClipboard,
  });
}

/** Copies through VS Code, so a remote window fills the local clipboard. */
export async function copyToClipboard(url?: string) {
  if (!url) return;
  await copyWithRecovery(url, {
    write: (link) => env.clipboard.writeText(link),
    copied: () => {
      window.showInformationMessage(
        l10n.t("Copied to the clipboard: {0}", url)
      );
    },
    manual: (link) =>
      window.showInputBox({
        title: l10n.t("Copy link"),
        prompt: l10n.t("Copy this link manually, then press Escape."),
        value: link,
        ignoreFocusOut: true,
      }),
  });
}
