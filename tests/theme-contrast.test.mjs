import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// WCAG AA proof for the semantic tokens in both themes, computed from
// the stylesheet itself so a token edit cannot silently break contrast.
const css = readFileSync(new URL("../src/redesign.css", import.meta.url), "utf8");

function tokens(selector) {
  const block = css.match(new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
  assert.ok(block, selector + " block exists");
  const out = {};
  for (const m of block[1].matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/gi)) out[m[1]] = m[2];
  return out;
}
function lum(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function ratio(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS = [
  ["--text", "--bg"], ["--text", "--surface"], ["--text", "--surface-2"],
  ["--muted", "--bg"], ["--muted", "--surface"], ["--muted", "--surface-2"],
  ["--link", "--bg"], ["--link", "--surface"],
  ["--accent", "--surface"], ["--accent", "--surface-2"],
  ["--on-accent", "--accent"],
  ["--pass-text", "--pass-bg"], ["--fail-text", "--fail-bg"],
  ["--warn-text", "--warn-bg"], ["--warn-text", "--surface"],
];

for (const [name, selector] of [["light", ":root"], ["dark", 'html[data-theme="dark"]']]) {
  test(name + " theme text tokens clear WCAG AA 4.5:1", () => {
    const t = tokens(selector);
    for (const [fg, bg] of PAIRS) {
      assert.ok(t[fg] && t[bg], fg + " and " + bg + " defined in " + name);
      const r = ratio(t[fg], t[bg]);
      assert.ok(r >= 4.5, name + " " + fg + " on " + bg + " is " + r.toFixed(2) + ":1");
    }
    assert.ok(ratio(t["--focus"], t["--bg"]) >= 3, name + " focus ring clears 3:1");
    assert.ok(ratio(t["--focus"], t["--surface"]) >= 3, name + " focus on surface clears 3:1");
  });
}
