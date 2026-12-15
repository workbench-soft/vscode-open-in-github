import * as assert from "assert";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";

// The compiled test runs from out/src, so the repo root sits two levels up.
const root = join(__dirname, "..", "..");
const read = (file: string) => readFileSync(join(root, file), "utf8");
const keysOf = (file: string) => Object.keys(JSON.parse(read(file))).sort();
const unique = (items: string[]) => [...new Set(items)].sort();
const locales = ["de", "es", "fr", "ja", "ko", "nb", "ru", "zh-cn"];
const placeholders = (text: string) => text.match(/\{\d+\}/g)?.sort() ?? [];

function checkValues(file: string, checkPlaceholders = false): void {
  for (const [key, value] of Object.entries(JSON.parse(read(file)))) {
    if (typeof value !== "string" || !value.trim()) {
      assert.fail(`${file}: empty or invalid translation for ${key}`);
    }
    if (checkPlaceholders) {
      assert.deepEqual(
        placeholders(value),
        placeholders(key),
        `${file}: ${key}`
      );
    }
  }
}

/** Every `src/**` source file, tests left out. */
function sources(dir = "src"): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const file = `${dir}/${e.name}`;
    if (e.isDirectory()) return sources(file);
    return /(?<!\.test)\.ts$/.test(e.name) ? [file] : [];
  });
}

/**
 * The message of each `l10n.t("...")` and `new KnownError("...")` call, as
 * the bundles key it.
 */
const messages = unique(
  sources().flatMap((file) =>
    [
      ...read(file).matchAll(
        /(?:l10n\.t|new KnownError)\(\s*(["'])((?:\\.|(?!\1).)*)\1/g
      ),
    ].map(([, quote, text]) =>
      quote === '"' ? JSON.parse(`"${text}"`) : text.replace(/\\'/g, "'")
    )
  )
);

suite("translations", () => {
  const english = keysOf("package.nls.json");
  test("all eight non-English locales have manifest and message bundles", () => {
    assert.deepEqual(
      readdirSync(root)
        .filter((name) => /^package\.nls\..+\.json$/.test(name))
        .sort(),
      locales.map((locale) => `package.nls.${locale}.json`)
    );
    assert.deepEqual(
      readdirSync(join(root, "l10n")).sort(),
      locales.map((locale) => `bundle.l10n.${locale}.json`)
    );
  });
  test("package.nls.json names each %key% of package.json", () => {
    assert.deepEqual(
      unique(read("package.json").match(/(?<="%")\w+(?=%")/g) ?? []),
      english
    );
    checkValues("package.nls.json");
  });

  for (const file of readdirSync(root).filter((name) =>
    /^package\.nls\..+\.json$/.test(name)
  )) {
    test(`${file} names each command and setting`, () => {
      assert.deepEqual(keysOf(file), english);
      checkValues(file);
    });
  }

  for (const bundle of readdirSync(join(root, "l10n"))) {
    test(`${bundle} translates each l10n.t message in src`, () => {
      assert.deepEqual(keysOf(`l10n/${bundle}`), messages);
      checkValues(`l10n/${bundle}`, true);
    });
  }
});
