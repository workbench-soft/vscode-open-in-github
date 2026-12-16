import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const workflow = readFileSync(
  new URL("../workflows/release.yml", import.meta.url),
  "utf8"
);

test("Marketplace publishing uses the verified GitHub release payload and OIDC", () => {
  const [publish, marketplace] = workflow.split(
    "      - name: Publish the same .vsix to the Marketplace"
  );
  assert.match(publish, /id-token: write/);
  assert.match(publish, /gh release create "\$TAG" dist\/\*\.vsix/);
  assert.match(marketplace, /steps.release_publish.outcome == 'success'/);
  assert.match(marketplace, /git\/ref\/heads\/main/);
  assert.match(marketplace, /vsce publish --oidc --packagePath dist\/\*\.vsix/);
});
