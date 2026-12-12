import * as assert from "assert";
import { KnownError } from "../known-error";
import { errorText } from "./error-text";

suite("errorText", () => {
  test("shows git's message as it is", () => {
    assert.equal(
      errorText("fatal: not a git repository"),
      "fatal: not a git repository"
    );
  });

  test("shows the error message", () => {
    assert.equal(errorText(new Error("Command failed")), "Command failed");
  });

  test("keeps the output limit error to its own message", () => {
    const err = Object.assign(new Error("stdout maxBuffer length exceeded"), {
      code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER",
    });
    assert.equal(errorText(err), "stdout maxBuffer length exceeded");
  });

  test("translates a known error with its arguments", () => {
    const err = new KnownError('No remote "{0}" in this repo.', ["upstream"]);
    const translate = (text: string, ...args: string[]) =>
      `ru:${text}:${args.join(",")}`;
    assert.equal(
      errorText(err, translate),
      'ru:No remote "{0}" in this repo.:upstream'
    );
    assert.equal(errorText(err), 'No remote "upstream" in this repo.');
  });

  test("falls back to the error code", () => {
    assert.equal(errorText({ code: "ENOENT" }), "ENOENT");
  });

  test("redacts encoded credentials in a quoted Git error", () => {
    const message =
      "fatal: unable to access 'https://demo:sample%40pass@host.example/repo'";
    assert.equal(
      errorText(message),
      "fatal: unable to access 'https://host.example/repo'"
    );
  });

  test("redacts multiple URLs but preserves an at sign in a path", () => {
    const message =
      "https://demo:sample@host.example/repo https://other.example/team/@repo";
    assert.equal(
      errorText(new Error(message)),
      "https://host.example/repo https://other.example/team/@repo"
    );
  });

  test("redacts user information in translated diagnostics", () => {
    const url = "https://demo:sample@host.example/repo";
    const err = new KnownError("Remote {0}", [url]);
    const translate = (text: string, ...args: string[]) =>
      text.replace("{0}", args[0]);
    assert.equal(errorText(err, translate), "Remote https://host.example/repo");
  });
});
