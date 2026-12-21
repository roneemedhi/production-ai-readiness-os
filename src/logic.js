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
export function clamp(x,lo,hi){return Math.min(hi,Math.max(lo,x))}
export function compute(v){
const dims=[['Evals',v.evals],['Guardrails',v.guardrails],['Observability',v.observability],['Gateway',v.gateway],['Cost',v.cost],['Harness',v.harness]];
const score=Math.round(dims.reduce((a,d)=>a+d[1],0)/6);const weak=[...dims].sort((a,b)=>a[1]-b[1]);
const rows=dims.map(d=>[d[0],d[1]+'/100',d[1]>=75?'Production ready':d[1]>=50?'Pilot ready':'Blocker',d[1]<50?'Fix before launch':'Improve in pilot']);
const recs=['Weakest link: '+weak[0][0]+'. Fix blockers before scaling traffic.','No evals, no launch. Golden dataset plus red-team cases.','Track cost per successful outcome, not only token cost.'];
return {score,verdict:score>=75?'Production ready':score>=55?'Pilot ready':'Not launch ready',kpis:[['Blockers',dims.filter(d=>d[1]<50).length],['Weakest',weak[0][0]],['Gate','Evals first']],series:dims,rows,recs}
}
