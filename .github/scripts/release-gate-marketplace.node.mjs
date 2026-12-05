import assert from "node:assert/strict";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { fixture } from "./release-gate-fixture.mjs";
import { workflows } from "./release-gate-workflows.mjs";

const step = workflows[0].publish.split(
  "- name: Publish the same .vsix to the Marketplace"
)[1];
assert.ok(step, "The Marketplace channel must retain its publication guard.");
const condition = step
  .match(/^ {8}if: (.*(?:\n {10}.+)*)/m)?.[1]
  .replace(/^>-?\n/, "")
  .trim()
  .split(/\s*\n\s*/)
  .join(" ");
const body = step
  .match(/^ {8}run: \|\n((?: {10}.*\n|\n)+)/m)?.[1]
  .replace(/^ {10}/gm, "");
assert.ok(condition && body);

for (const [tag, started, outcome, success, expected] of [
  ["v1", "true", "success", true, true],
  ["v1", "", "success", true, false],
  ["v1", "true", "failure", true, false],
  ["v1", "true", "success", false, false],
  ["", "true", "success", true, false],
]) {
  await test(`Marketplace scheduling ${tag}/${started}/${outcome}/${success}`, () => {
    const steps = {
      version: { outputs: { tag } },
      release_publish: { outputs: { started }, outcome },
    };
    assert.equal(
      success && Boolean(runInNewContext(condition, { steps })),
      expected
    );
  });
}

for (const [checks, apiFail, npmStatus, expected] of [
  ["success", "", 0, 0],
  ["success", "", 19, 19],
  ["pending", "", 0, 3],
  ["failure", "", 0, 3],
  ["success", "checks", 0, 1],
]) {
  await test(`Marketplace write ${checks}/${apiFail}/${npmStatus}`, (t) => {
    const f = fixture(t, { checks, apiFail });
    const started = step.match(
      /^ {10}RELEASE_PUBLICATION_STARTED: ["']?(true)["']?$/m
    )?.[1];
    assert.equal(started, "true");
    Object.assign(f.env, {
      RELEASE_PUBLICATION_STARTED: started,
      RELEASE_GATE: join(import.meta.dirname, "release-gate.sh").replaceAll(
        "\\",
        "/"
      ),
      RELEASE_CHECKS_TOKEN: "private-fixture",
      TEST_EXPECT_QUERY_TOKEN: "private-fixture",
      TEST_MARKETPLACE_STATUS: String(npmStatus),
    });
    const npm = join(f.root, "npm");
    writeFileSync(
      npm,
      '#!/bin/sh\nprintf "%s\\n" "$*" > "$TEST_ROOT/marketplace"\nexit "$TEST_MARKETPLACE_STATUS"\n'
    );
    chmodSync(npm, 0o755);
    const result = f.run("bash", ["-e", "-o", "pipefail", "-c", body]);
    assert.equal(result.status, expected, result.stderr);
    const receipt = join(f.root, "marketplace");
    assert.equal(existsSync(receipt), checks === "success" && !apiFail);
    if (existsSync(receipt)) {
      assert.equal(
        readFileSync(receipt, "utf8").trim(),
        "exec --yes --package=@vscode/vsce@4.1.1 -- vsce publish --oidc --packagePath dist/*.vsix"
      );
    }
  });
}
