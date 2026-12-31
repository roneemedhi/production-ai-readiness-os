import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

// Regression: the live factory CSP is script-src 'self'
// https://auth.productbyronee.me with no 'unsafe-inline'. Theme and
// app code must stay in external files, and the
// theme must be set before first paint.
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("no inline scripts, handlers or style blocks", () => {
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    assert.match(m[1], /\bsrc=/, "script tag must load an external file");
    assert.equal(m[2].trim(), "", "inline script body would be blocked by CSP");
  }
  assert.doesNotMatch(html, /\son(?:click|input|change|submit|load)=/i);
  assert.doesNotMatch(html, /<style[\s>]/i);
  assert.doesNotMatch(html, /\sstyle=/i);
  for (const f of ["src/theme.js", "src/redesign.js", "src/logic.js", "src/redesign.css"]) {
    assert.ok(existsSync(new URL("../" + f, import.meta.url)), f + " exists");
  }
});

test("theme bootstrap is external, synchronous and before the stylesheet", () => {
  const themeAt = html.indexOf('<script src="src/theme.js"></script>');
  const cssAt = html.indexOf('rel="stylesheet"');
  assert.ok(themeAt !== -1 && cssAt !== -1 && themeAt < cssAt, "theme set before first paint, no flash");
  assert.match(html, /id="theme"[^>]*aria-pressed=/, "toggle exposes pressed state");
});

test("footer and enquiry-only text are preserved", () => {
  assert.match(
    html,
    /© Ronee Medhi · <a href="https:\/\/productbyronee\.me\/">productbyronee\.me<\/a> · <a href="https:\/\/www\.linkedin\.com\/in\/roneemedhi\/">LinkedIn<\/a>/,
  );
  assert.match(html, /Premium help, enquiry only/);
  assert.match(html, /No payments in this app/);
});
