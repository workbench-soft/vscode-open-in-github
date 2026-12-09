import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";

export function needsArtifacts(step, needed, run = "8", bundle = "false") {
  const match = step.match(/^(?: {8})?if: (.+)\n((?: {10}.*\n)*)/m);
  assert.ok(match);
  const expression = match[1] === ">-" ? match[2].trim() : match[1];
  return Boolean(
    runInNewContext(expression, {
      steps: {
        gate: { outputs: { run } },
        completion: { outputs: { needed } },
      },
      env: { BUNDLE: bundle },
    })
  );
}
