import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
test("current readiness queue design is wired", () => {
  const html = read("index.html");
  const js = read("src/redesign.js");
  const css = read("src/redesign.css");
  // Current design (calm readiness queue), not the legacy arch-mission archetype.
  assert.ok(!html.includes("arch-mission"), "legacy archetype body class must not return");
  assert.ok(html.includes("A calm readiness queue"), "current readiness queue lede");
  assert.ok(html.includes("<h2>Readiness queue</h2>"), "readiness queue heading");
  assert.ok(html.includes('class="layout-rail"'), "current layout-rail archetype token");
  assert.ok(html.includes('id="stage"'), "queue stage host");
  assert.ok(html.includes("src/redesign.css") && html.includes("src/redesign.js"),
    "current redesign assets are linked");
  assert.ok(js.includes('"mode": "queue"'), "queue mode drives the stage renderer");
  assert.ok(js.includes('$("#stage")') && js.includes("queue-row"),
    "renderer fills the stage with queue rows");
  assert.ok(css.includes(".layout-rail{") && css.includes(".queue-row{"),
    "queue layout styles are present");
  assert.ok(read("health.json").includes('"2.0.0"'), "health version");
});
