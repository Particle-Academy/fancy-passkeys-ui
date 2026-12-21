import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A theme restyles react-fancy's INTENT colours (accent, info, success, warning,
 * danger), never a fixed hue. So no source file here may name a hue: not in a
 * `color="red"` prop, and not in the ternary, map or type that feeds one.
 *
 * Greys (zinc, slate, ...) are not listed: neutral has no intent colour.
 */
const HUES =
  "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

/**
 * Hues that are truly categorical (a user-picked colour, a chart series), as
 * "src/file.tsx: hue", each with a comment saying why. There are none today.
 */
const ALLOWED: string[] = [];

/** Every quoted string in `source` that is exactly a hue name. */
function huesIn(source: string): string[] {
  return [...source.matchAll(new RegExp(`(["'\`])(${HUES})\\1`, "g"))].map((m) => m[2] as string);
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe("intent colours", () => {
  it("the scan sees a hue in a prop, a ternary and a map, and ignores intents", () => {
    expect(huesIn(`<Badge color="red" />`)).toEqual(["red"]);
    expect(huesIn(`color={ok ? 'emerald' : "zinc"}`)).toEqual(["emerald"]);
    expect(huesIn(`{ running: "sky", failed: "danger" }`)).toEqual(["sky"]);
  });

  it("no source file passes a fixed hue", () => {
    const root = process.cwd();
    const files = sourceFiles(join(root, "src"));
    expect(files.length).toBeGreaterThan(0);

    const found = files.flatMap((file) =>
      huesIn(readFileSync(file, "utf8")).map((hue) => `${relative(root, file).replaceAll("\\", "/")}: ${hue}`),
    );
    expect(found.filter((entry) => !ALLOWED.includes(entry))).toEqual([]);
    // An allowance nothing uses any more is removed, not kept.
    expect(ALLOWED.filter((entry) => !found.includes(entry))).toEqual([]);
  });
});
