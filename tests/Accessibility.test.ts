import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";

// Accessibility guard (2026-12-15): footer links need accessible names, the menu
// page needs a persistent h1, and the footer text colour must hold 4.5:1 on parchment.
const root = join(__dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

function lum(hex: string): number {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("landing page accessibility", () => {
  it("every icon-only footer link has an aria-label", () => {
    const footer = read("src/client/components/Footer.ts");
    const iconLinks = footer.match(/<a\s+href="#"[^>]*>/g) ?? [];
    expect(iconLinks.length).toBeGreaterThanOrEqual(4);
    for (const tag of iconLinks) expect(tag).toMatch(/aria-label="[^"]+"/);
  });

  it("index.html has a level-one heading that outlives the startup shell", () => {
    const html = read("index.html");
    const shellStart = html.indexOf('id="startup-shell"');
    expect(html.slice(0, shellStart)).toMatch(/<h1[\s>]/);
  });

  it("footer text colour on the parchment passes 4.5:1", () => {
    const css = read("src/client/styles/core/atlas.css");
    const dim = css.match(/--text-dim:\s*(#[0-9a-fA-F]{6})/)![1];
    const bg = css.match(/--surface-0:\s*(#[0-9a-fA-F]{6})/)![1];
    expect(css).toMatch(/page-footer footer\s*\{\s*color:\s*var\(--text-dim\)/);
    expect(ratio(dim, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("accent pill text uses the darker accent (4.5:1 on the dim fill)", () => {
    const css = read("src/client/styles/components/game-mode-selector.css");
    expect(css).toMatch(/\.pf-pill--accent\s*\{\s*color:\s*var\(--age-accent\);/);
  });
});
