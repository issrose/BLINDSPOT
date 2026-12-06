import { DecisionInput, WhatIfModifiers } from "@/types/blindspot";

export const DEFAULT_WHAT_IF: WhatIfModifiers = {
  budgetDeltaPct: 0,
  demandMultiplier: 1.0,
  timelineDeltaPct: 0,
  resourceUnavailable: false,
  unavailableResourceLabel: "Primary vendor / venue slot",
};

export const COLLEGE_EVENT_DEMO: DecisionInput = {
  id: "demo-college-event",
  title: "How should we allocate a limited college event budget?",
  description:
    "Our student council has a fixed budget for the annual inter-college tech & cultural evening in 21 days. We want strong turnout, memorable stage presence, and zero deficit—while managing vendor deadlines and exam-week distractions.",
  budget: 5000,
  budgetUnit: "$",
  timeConstraintDays: 21,
  riskTolerance: "balanced",
  priorities: [
    { id: "p-participation", label: "Maximum student participation", weight: 5 },
    { id: "p-visual", label: "Visual appeal & stage experience", weight: 3 },
    { id: "p-budget", label: "Staying strictly within budget", weight: 4 },
  ],
  options: [
    {
      id: "opt-decor",
      title: "Option A: Decorations-Focused Allocation",
      summary:
        "Invest 65% of the budget in stage lighting, custom installations, photo booths, and ambiance; keep 20% for publicity and 15% for logistics.",
      focusTag: "High Visual Impact",
    },
    {
      id: "opt-publicity",
      title: "Option B: Publicity-Focused Allocation",
      summary:
        "Invest 60% in campus ambassadors, targeted digital reels, cross-college outreach, and early-bird giveaways; allocate 25% to minimal decor and 15% to ops.",
      focusTag: "High Reach & Turnout",
    },
    {
      id: "opt-balanced",
      title: "Option C: Balanced Hybrid + Contingency",
      summary:
        "Distribute 35% to modular decor, 35% to focused publicity, 20% to ops/sound, and hold 10% as an unallocated emergency buffer.",
      focusTag: "Resilient Equilibrium",
    },
  ],
};

export const EXTRA_PRESETS: { label: string; tag: string; data: DecisionInput }[] = [
  {
    label: "College Event Budget (Official Demo)",
    tag: "Campus Ops",
    data: COLLEGE_EVENT_DEMO,
  },
  {
    label: "Startup Feature Launch Strategy",
    tag: "Product",
    data: {
      id: "preset-product-launch",
      title: "Should we launch our AI workflow beta publicly now or run a closed cohort?",
      description:
        "Our engineering team has an early beta ready with 82% core reliability. Competitors are teasing a similar release next month, but our onboarding docs and support capacity are still lean.",
      budget: 18000,
      budgetUnit: "$",
      timeConstraintDays: 30,
      riskTolerance: "balanced",
      priorities: [
        { id: "p-growth", label: "Rapid user acquisition", weight: 4 },
        { id: "p-trust", label: "Product reliability & brand trust", weight: 5 },
        { id: "p-speed", label: "Speed to market", weight: 4 },
      ],
      options: [
        {
          id: "opt-public",
          title: "Immediate Public Launch",
          summary:
            "Open signups globally with Product Hunt & social push to capture early narrative before competitors.",
          focusTag: "Aggressive Growth",
        },
        {
          id: "opt-cohort",
          title: "Invite-Only 200-User Cohort",
          summary:
            "Roll out to 200 vetted design partners over 3 weeks, instrument friction points, and harden infrastructure.",
          focusTag: "Controlled Learning",
        },
        {
          id: "opt-phased",
          title: "Waitlist + Weekly Rolling Waves",
          summary:
            "Launch a public waitlist for buzz while admitting 50 teams per week to balance hype with support bandwidth.",
          focusTag: "Balanced Momentum",
        },
      ],
    },
  },
  {
    label: "City Relocation vs Remote Role",
    tag: "Career",
    data: {
      id: "preset-career-move",
      title: "Should I relocate for a senior role or accept a lower-pay remote offer?",
      description:
        "Evaluating a high-visibility hybrid role in an expensive metro area versus a fully remote role with lower base compensation but higher autonomy and lower living expenses.",
      budget: 12000,
      budgetUnit: "$",
      timeConstraintDays: 14,
      riskTolerance: "conservative",
      priorities: [
        { id: "p-savings", label: "Net annual savings & cost control", weight: 5 },
        { id: "p-growth", label: "Long-term career trajectory", weight: 4 },
        { id: "p-wlb", label: "Personal flexibility & low burnout", weight: 4 },
      ],
      options: [
        {
          id: "opt-relocate",
          title: "Relocate for Hybrid Senior Role",
          summary:
            "Accept higher compensation and in-person executive mentorship while absorbing moving costs and higher rent.",
          focusTag: "High Ceiling",
        },
        {
          id: "opt-remote",
          title: "Accept Fully Remote Role",
          summary:
            "Preserve current living costs, avoid relocation friction, and reinvest saved commute hours into side projects.",
          focusTag: "Capital & Flexibility",
        },
      ],
    },
  },
];

export const PRIORITY_SUGGESTIONS = [
  "Maximum participation / reach",
  "Staying within budget",
  "Visual appeal & quality",
  "Speed of execution",
  "Long-term sustainability",
  "Minimizing downside risk",
  "Team bandwidth protection",
];
