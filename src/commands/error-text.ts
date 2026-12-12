import { KnownError } from "../known-error";
import { hideCredentials } from "../links/web-url";

/** Looks up `text` in the l10n bundles, as `l10n.t` does. */
export type Translate = (text: string, ...args: string[]) => string;

const diagnosticUrl =
  /(["'])([a-z][a-z\d+.-]*:\/\/[^\r\n]*?)\1|[a-z][a-z\d+.-]*:\/\/[^\s"'<>]+/gi;

/** Redact URL user information without hiding the rest of a diagnostic. */
function redactDiagnostic(text: string): string {
  return text.replace(
    diagnosticUrl,
    (match: string, quote?: string, url?: string) =>
      quote && url ? quote + hideCredentials(url) + quote : hideCredentials(match)
  );
}

/** The text to show for a failed command, without remote credentials. */
export function errorText(err: unknown, translate?: Translate): string {
  if (err instanceof KnownError) {
    return redactDiagnostic(
      translate ? translate(err.text, ...err.args) : err.message
    );
  }
  if (typeof err === "string") return redactDiagnostic(err);
  const { message, code } = (err ?? {}) as { message?: string; code?: string };
  return redactDiagnostic(String(message ?? code ?? err));
}
