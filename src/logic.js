export const CONFIG={
 "name": "Production AI Readiness OS",
 "repo": "production-ai-readiness-os",
 "tag": "Ship AI features that survive production",
 "live": "https://aireadiness.productbyronee.me/",
 "fields": [
  {
   "k": "evals",
   "l": "Evals maturity",
   "t": "range",
   "mn": 0,
   "mx": 100,
   "st": 5,
   "d": 45,
   "u": 50,
   "o": []
  },
  {
   "k": "guardrails",
   "l": "Guardrails",
   "t": "range",
   "mn": 0,
   "mx": 100,
   "st": 5,
   "d": 50,
   "u": 50,
   "o": []
  },
  {
   "k": "observability",
   "l": "Observability",
   "t": "range",
   "mn": 0,
   "mx": 100,
   "st": 5,
   "d": 40,
   "u": 50,
   "o": []
  },
  {
   "k": "gateway",
   "l": "AI gateway and routing",
   "t": "range",
   "mn": 0,
   "mx": 100,
   "st": 5,
   "d": 35,
   "u": 50,
   "o": []
  },
  {
   "k": "cost",
   "l": "Cost control",
   "t": "range",
   "mn": 0,
   "mx": 100,
   "st": 5,
   "d": 55,
   "u": 50,
   "o": []
  },
  {
   "k": "harness",
   "l": "Agent harness",
   "t": "range",
   "mn": 0,
   "mx": 100,
   "st": 5,
   "d": 50,
   "u": 50,
   "o": []
  }
 ],
 "defaults": {
  "evals": 45,
  "guardrails": 50,
  "observability": 40,
  "gateway": 35,
  "cost": 55,
  "harness": 50
 },
 "chips": [
  "evals",
  "guardrails",
  "observability",
  "AI gateway",
  "agent harness",
  "inference economics"
 ]
}
/* Every numeric input is clamped to 0..1,000,000 first, then to the
   0..100 score range, so typed, pasted or saved values can never
   produce NaN or Infinity in a rendered score. */
export const INPUT_CAP = 1000000;
export function clamp(x, lo, hi) {
  const n = typeof x === "number" ? x : parseFloat(x);
  if (!Number.isFinite(n)) return lo;
  return Math.min(hi, Math.max(lo, n));
}
export function clampScore(value) {
  return Math.round(clamp(clamp(value, 0, INPUT_CAP), 0, 100));
}
/* Returns {value, clamped, reason} so the UI can explain, in plain
   words, when a typed number was adjusted. */
export function clampExplain(raw) {
  const n = typeof raw === "number" ? raw : parseFloat(raw);
  if (raw === "" || raw === null || raw === undefined) {
    return { value: 0, clamped: false, reason: "" };
  }
  if (!Number.isFinite(n)) {
    return { value: 0, clamped: true, reason: "not a number, treated as 0" };
  }
  if (n < 0) return { value: 0, clamped: true, reason: "below 0, treated as 0" };
  if (n > INPUT_CAP) {
    return { value: 100, clamped: true,
      reason: "above the 1,000,000 cap, treated as the maximum score of 100" };
  }
  if (n > 100) {
    return { value: 100, clamped: true, reason: "above the 100 maximum score, treated as 100" };
  }
  return { value: Math.round(n), clamped: false, reason: "" };
}
export const DIMENSIONS = [
  ["evals", "Evals"], ["guardrails", "Guardrails"],
  ["observability", "Observability"], ["gateway", "Gateway"],
  ["cost", "Cost"], ["harness", "Harness"],
];
export function sanitise(v) {
  const out = {};
  for (const [key] of DIMENSIONS) out[key] = clampScore(v ? v[key] : 0);
  return out;
}
export function compute(raw) {
  const v = sanitise(raw);
  const dims = DIMENSIONS.map(([key, label]) => [label, v[key]]);
  const score = Math.round(dims.reduce((a, d) => a + d[1], 0) / dims.length);
  const weak = [...dims].sort((a, b) => a[1] - b[1]);
  const rows = dims.map((d) => [
    d[0], d[1] + "/100",
    d[1] >= 75 ? "Production ready" : d[1] >= 50 ? "Pilot ready" : "Blocker",
    d[1] < 50 ? "Fix before launch" : "Improve in pilot",
  ]);
  const recs = [
    "Weakest link: " + weak[0][0] + ". Fix blockers before scaling traffic.",
    "No evals, no launch. Golden dataset plus red-team cases.",
    "Track cost per successful outcome, not only token cost.",
  ];
  const edges = [];
  if (dims.every((d) => d[1] === 0)) {
    edges.push("Every dimension is zero, so the score is 0 and all six are blockers. Start with evals.");
  }
  if (dims.every((d) => d[1] === 100)) {
    edges.push("Every dimension is at the 100 maximum. Treat a perfect score as a prompt to check the evidence, not as proof.");
  }
  if (v.evals < 50 && score >= 55) {
    edges.push("The average looks pilot ready, but evals are still a blocker. Evals first, always.");
  }
  return {
    score,
    verdict: score >= 75 ? "Production ready" : score >= 55 ? "Pilot ready" : "Not launch ready",
    kpis: [["Blockers", dims.filter((d) => d[1] < 50).length], ["Weakest", weak[0][0]], ["Gate", "Evals first"]],
    series: dims, rows, recs, edges, values: v,
  };
}
