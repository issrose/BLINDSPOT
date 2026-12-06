# BLINDSPOT — AI-Powered Decision Simulator

> **See Beyond the Obvious. Decide With Clarity.**

BLINDSPOT is a futuristic decision-intelligence laboratory built with Next.js, TypeScript, Tailwind CSS, Framer Motion, and Recharts. Instead of blindly recommending a single choice, it helps you explore Best-Case, Most-Likely, and Worst-Case futures, surface hidden blindspots, compare priority-weighted trade-offs, and trace **Butterfly Effect** causal cascades before taking action.

## Key Features

- **Decision Input Workspace**: Define a decision, context, 2–4 options, optional budget & timeline constraints, risk tolerance, and weighted priorities. Includes a one-click **College Event Budget** demo and additional presets.
- **Interactive Decision Tree**: Expandable/collapsible branching tree with animated connectors and clickable scenario nodes showing expected outcomes, benefits, disadvantages, risks, resource estimates, confidence levels, and stated assumptions.
- **Blindspot Detector ("What You Might Be Missing")**: Categorized insight cards covering hidden costs, unconsidered risks, dependencies, uncertain assumptions, alternative solutions, and long-term consequences—plus live What-If triggers.
- **Priority-Weighted Comparison Dashboard**: Side-by-side cards, transparent priority-weight formula breakdown, and interactive Recharts Bar & Radar charts.
- **What-If & Butterfly Effect Lab**: Stress-test budget cuts, doubled participation, compressed deadlines, or unavailable resources—and trace multi-stage causal ripple chains distinguishing **Known Structural Links** from **Uncertain Assumptions**.
- **Local History Persistence**: Saves simulation snapshots in browser `localStorage`.
- **Honest AI Fallback**: Runs a deterministic causal & weighted heuristic engine out of the box (`src/lib/simulationEngine.ts`), and optionally augments blindspots via Gemini if `GEMINI_API_KEY` is configured in `.env.local`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
