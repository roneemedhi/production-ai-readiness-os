import { compute, clamp, clampExplain, sanitise, DIMENSIONS } from "./logic.js";

const CFG = {
  "mode": "queue",
  name: "Production AI Readiness OS",
  fields: [
    ["evals", "Evals maturity", 45],
    ["guardrails", "Guardrails", 50],
    ["observability", "Observability", 40],
    ["gateway", "AI gateway and routing", 35],
    ["cost", "Cost control", 55],
    ["harness", "Agent harness", 50],
  ],
  chips: ["evals", "guardrails", "observability", "AI gateway", "agent harness", "inference economics"],
};
const $ = (s) => document.querySelector(s);
let state = {};
CFG.fields.forEach((f) => { state[f[0]] = f[2]; });
try {
  const saved = JSON.parse(localStorage.getItem(CFG.name) || "null");
  if (saved) state = sanitise({ ...state, ...saved });
} catch (e) { /* saved state is best-effort only */ }

function chipClass(s) {
  return /PASS|ready|Control|Controlled/.test(s) ? "pass"
    : /FAIL|Blocker|High|DO NOT/.test(s) ? "fail" : "warn";
}

function render() {
  state = sanitise(state);
  const r = compute(state);
  $("#score").textContent = r.score;
  $("#verdict").textContent = r.verdict;
  $("#kpis").innerHTML = r.kpis.map((k) =>
    '<div class="kpi"><span class="muted">' + k[0] + "</span><b>" + k[1] + "</b></div>").join("");
  $("#chart").innerHTML = r.series.map((d) =>
    '<div class="queue-row"><span>' + d[0] + "</span><b>" + d[1] + '/100</b>' +
    '<div class="bar"><i class="bar-fill" data-width="' + clamp(d[1], 0, 100) + '"></i></div></div>').join("");
  document.querySelectorAll(".bar-fill").forEach((el) => {
    el.style.width = el.dataset.width + "%";
  });
  $("#rows").innerHTML = r.rows.map((row) =>
    "<tr><td>" + row[0] + "</td><td>" + row[1] + '</td><td><span class="chip ' +
    chipClass(row[2]) + '">' + row[2] + "</span></td><td>" + row[3] + "</td></tr>").join("");
  $("#recs").innerHTML = r.recs.map((x) => "<li>" + x + "</li>").join("");
  $("#stage").innerHTML = r.rows.map((row, idx) =>
    '<div class="queue-row"><span><b>' + row[0] + '</b><br><span class="muted">' + row[3] +
    '</span></span><span class="chip ' + chipClass(row[2]) + '" data-dim-value="' +
    DIMENSIONS[idx][0] + '">' + row[2] + " · " + row[1] + "</span></div>").join("");
  const edge = $("#edgeNote");
  if (edge) {
    if (r.edges.length) { edge.textContent = r.edges.join(" "); edge.hidden = false; }
    else { edge.textContent = ""; edge.hidden = true; }
  }
  try { localStorage.setItem(CFG.name, JSON.stringify(state)); } catch (e) { /* on-device only */ }
  return r;
}

function buildFields() {
  $("#fields").innerHTML = CFG.fields.map((f) =>
    '<div class="field"><label for="f-' + f[0] + '"><span>' + f[1] + '</span>' +
    '<output id="o-' + f[0] + '" for="f-' + f[0] + '">' + state[f[0]] + "</output></label>" +
    '<div class="field-controls">' +
    '<input id="f-' + f[0] + '" type="range" min="0" max="100" step="5" value="' + state[f[0]] +
    '" aria-label="' + f[1] + ' slider">' +
    '<input id="n-' + f[0] + '" type="number" min="0" max="1000000" step="1" value="' + state[f[0]] +
    '" inputmode="numeric" aria-label="' + f[1] + ' score, 0 to 100">' +
    "</div></div>").join("");
  CFG.fields.forEach((f) => {
    const slider = $("#f-" + f[0]), number = $("#n-" + f[0]), output = $("#o-" + f[0]);
    slider.addEventListener("input", (e) => {
      state[f[0]] = Number(e.target.value);
      number.value = state[f[0]];
      output.textContent = state[f[0]];
      hideClampNote();
      render();
    });
    number.addEventListener("input", (e) => {
      const explained = clampExplain(e.target.value);
      state[f[0]] = explained.value;
      slider.value = state[f[0]];
      output.textContent = state[f[0]];
      if (explained.clamped) showClampNote(f[1], explained.reason);
      else hideClampNote();
      render();
    });
    number.addEventListener("change", (e) => { e.target.value = state[f[0]]; });
  });
}
function showClampNote(label, reason) {
  const note = $("#clampNote");
  if (!note) return;
  note.textContent = "Adjusted so the score stays honest: " + label + " was " + reason +
    ". Scores are kept between 0 and 100, and any typed number is first capped at 1,000,000.";
  note.hidden = false;
}
function hideClampNote() {
  const note = $("#clampNote");
  if (note) { note.textContent = ""; note.hidden = true; }
}

function summary() {
  const r = compute(state);
  return CFG.name + "\nScore: " + r.score + "\nVerdict: " + r.verdict + "\n" +
    r.rows.map((x) => x.join(" | ")).join("\n") +
    "\nRecommendations:\n" + r.recs.map((x) => "- " + x).join("\n");
}

buildFields();
render();
$("#sample").addEventListener("click", () => {
  CFG.fields.forEach((f) => { state[f[0]] = Math.min(100, f[2] + 25); });
  buildFields(); render();
  $("#status").textContent = "Sample loaded. These are fictional demo scores, not a real assessment.";
});
$("#reset").addEventListener("click", () => {
  CFG.fields.forEach((f) => { state[f[0]] = f[2]; });
  buildFields(); render(); hideClampNote();
  $("#status").textContent = "Reset to defaults.";
});
$("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summary());
    $("#status").textContent = "Summary copied.";
  } catch (e) {
    $("#status").textContent = "Copy was blocked by the browser. Use Export report instead.";
  }
});
$("#export").addEventListener("click", () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([summary()], { type: "text/plain" }));
  a.download = CFG.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-report.txt";
  a.click();
  URL.revokeObjectURL(a.href);
  $("#status").textContent = "Report downloaded.";
});
window.addEventListener("offline", () => { $("#offline").hidden = false; });
window.addEventListener("online", () => { $("#offline").hidden = true; });

$("#chips").innerHTML = CFG.chips.map((c) =>
  '<button type="button" class="chip" data-chip="' + c + '">' + c + "</button>").join("");
document.querySelectorAll("[data-chip]").forEach((b) => {
  b.addEventListener("click", () => {
    $("#atlas-search").value = b.dataset.chip;
    atlasPage = 0;
    renderAtlas();
    document.querySelector("#atlas").scrollIntoView({ behavior: "smooth" });
  });
});

let TERMS = [], CATEGORIES = [], atlasPage = 0;
const PAGE = 24;
async function loadAtlas() {
  try {
    const m = await import("./concepts.js");
    TERMS = m.TERMS || [];
    CATEGORIES = m.CATEGORIES || [];
  } catch (e) {
    TERMS = CFG.chips.map((c) => [c, 0]);
    CATEGORIES = ["Concepts"];
  }
  $("#atlas-cat").innerHTML = '<option value="">All categories</option>' +
    CATEGORIES.map((c, i) => '<option value="' + i + '">' + c + "</option>").join("");
  renderAtlas();
}
function renderAtlas() {
  const q = ($("#atlas-search").value || "").toLowerCase();
  const cat = $("#atlas-cat").value;
  const hits = TERMS.filter((t) =>
    (!q || t[0].toLowerCase().includes(q)) && (cat === "" || String(t[1]) === cat));
  const pages = Math.max(1, Math.ceil(hits.length / PAGE));
  atlasPage = clamp(atlasPage, 0, pages - 1);
  const slice = hits.slice(atlasPage * PAGE, atlasPage * PAGE + PAGE);
  $("#atlas-count").textContent = hits.length
    ? hits.length + " terms · page " + (atlasPage + 1) + " of " + pages
    : "No terms match. Clear the search to see the full Atlas.";
  $("#terms").innerHTML = slice.map((t) =>
    '<div class="term"><b>' + t[0] + '</b><br><span class="muted">' +
    (CATEGORIES[t[1]] || "Concept") + "</span></div>").join("");
}
$("#atlas-search").addEventListener("input", () => { atlasPage = 0; renderAtlas(); });
$("#atlas-cat").addEventListener("change", () => { atlasPage = 0; renderAtlas(); });
$("#prev").addEventListener("click", () => { atlasPage--; renderAtlas(); });
$("#next").addEventListener("click", () => { atlasPage++; renderAtlas(); });
loadAtlas();
