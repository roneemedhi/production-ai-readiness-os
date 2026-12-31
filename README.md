# Production AI Readiness OS

> A demo passing is not the same as a system surviving production.

Most AI features fail after the demo, on evals, guardrails, cost, observability or rollout controls nobody owned. This gives product and engineering leaders one readiness verdict across that stack, with the gaps named rather than averaged away.

🚀 **Live Interactive Demo:** [Launch App](https://aireadiness.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

If this helps your work, a star helps other builders find it.

![Production AI Readiness OS showing Ship AI features that survive production, verdict 46, not launch ready, and the readiness queue](docs/preview-desktop.jpg)

![Phone preview](docs/preview-phone.jpg)

## Who it is for

Product and engineering leaders preparing an AI feature for real traffic.

## What it does

- Readiness verdict with gate rules, under 50 is a blocker, 75 and above is production ready.
- Readiness queue, each dimension is a work item with a status, blocker, improve or pilot ready.
- Live inputs for evals, guardrails, observability, gateway and inference economics, saved on your device. Sliders or typed scores, clamped to 0 to 100 with a plain-English explanation when a number is adjusted. The pre-filled scores are fictional demo scores.
- Light and dark themes that follow your system preference. No interactive 3D, because the six readiness dimensions are clearer as the queue, score bars and detail table than as a spatial orbit.
- Recommendations and report export, so each gap becomes an owner and a next step.
- AI Concept Atlas, 710 terms, for the plain-English definition behind each gate.

## What to try first

1. Score your current evals, guardrails, observability, security and rollout controls.
2. Read the lowest-scoring gate first. That is usually the launch risk, not the average.
3. Export the report and turn each gap into an owner and a next step.

## Status

Free to use, no sign-up, no payments. Premium help is enquiry only via [productbyronee.me](https://productbyronee.me).

## Run locally

```bash
python3 -m http.server 8000
# visit http://localhost:8000
npm test
```

## Tech stack

JavaScript, HTML and CSS, static site with no backend and no database. State saves on your device only. Searchable AI Concept Atlas, 710 terms across 12 categories, verified in source. English, Hindi and Spanish, dark and light, reduced-motion support.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, keep changes focused, and describe how you tested them. Never commit secrets, API keys or personal information.

## Licence

MIT, see [LICENSE](LICENSE).
