import {
  BlindspotItem,
  ButterflyCascade,
  ButterflyEdge,
  ButterflyNode,
  DecisionInput,
  DecisionOptionInput,
  OptionEvaluation,
  PriorityContribution,
  ScenarioCaseType,
  ScenarioOutcome,
  SimulationResult,
  WhatIfModifiers,
} from "@/types/blindspot";
import { DEFAULT_WHAT_IF } from "./presets";

interface OptionProfile {
  archetype: "aesthetic" | "outreach" | "balanced" | "conservative" | "aggressive";
  baseBenefit: number;
  baseRisk: number;
  baseCostPct: number;
  baseEfficiency: number;
  baseAdaptability: number;
  dimensions: {
    reach: number;
    quality: number;
    costControl: number;
    speed: number;
    resilience: number;
    longTerm: number;
  };
  coreFocusNoun: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function formatMoney(amount: number, unit = "$"): string {
  if (unit === "hrs" || unit === "units") {
    return `${Math.round(amount).toLocaleString()} ${unit}`;
  }
  return `${unit}${Math.round(amount).toLocaleString()}`;
}

function classifyOption(opt: DecisionOptionInput, input: DecisionInput): OptionProfile {
  const text = `${opt.title} ${opt.summary} ${opt.focusTag ?? ""}`.toLowerCase();

  if (
    text.includes("decor") ||
    text.includes("stage") ||
    text.includes("visual") ||
    text.includes("quality") ||
    text.includes("craft") ||
    text.includes("install")
  ) {
    return {
      archetype: "aesthetic",
      baseBenefit: 74,
      baseRisk: 62,
      baseCostPct: 92,
      baseEfficiency: 58,
      baseAdaptability: 48,
      dimensions: {
        reach: 48,
        quality: 92,
        costControl: 52,
        speed: 55,
        resilience: 46,
        longTerm: 60,
      },
      coreFocusNoun: "visual production & experiential quality",
    };
  }

  if (
    text.includes("publicity") ||
    text.includes("marketing") ||
    text.includes("outreach") ||
    text.includes("promo") ||
    text.includes("growth") ||
    text.includes("public launch") ||
    text.includes("relocate")
  ) {
    return {
      archetype: "outreach",
      baseBenefit: 83,
      baseRisk: 58,
      baseCostPct: 86,
      baseEfficiency: 74,
      baseAdaptability: 65,
      dimensions: {
        reach: 93,
        quality: 56,
        costControl: 64,
        speed: 78,
        resilience: 58,
        longTerm: 74,
      },
      coreFocusNoun: "audience reach & momentum",
    };
  }

  if (
    text.includes("balance") ||
    text.includes("equal") ||
    text.includes("hybrid") ||
    text.includes("buffer") ||
    text.includes("phased") ||
    text.includes("waitlist") ||
    text.includes("split")
  ) {
    return {
      archetype: "balanced",
      baseBenefit: 78,
      baseRisk: 34,
      baseCostPct: 76,
      baseEfficiency: 85,
      baseAdaptability: 86,
      dimensions: {
        reach: 75,
        quality: 76,
        costControl: 86,
        speed: 72,
        resilience: 88,
        longTerm: 80,
      },
      coreFocusNoun: "balanced allocation & contingency buffer",
    };
  }

  if (
    text.includes("cohort") ||
    text.includes("invite") ||
    text.includes("remote") ||
    text.includes("pilot") ||
    text.includes("conservative") ||
    text.includes("small")
  ) {
    return {
      archetype: "conservative",
      baseBenefit: 70,
      baseRisk: 28,
      baseCostPct: 62,
      baseEfficiency: 84,
      baseAdaptability: 82,
      dimensions: {
        reach: 54,
        quality: 84,
        costControl: 90,
        speed: 62,
        resilience: 89,
        longTerm: 78,
      },
      coreFocusNoun: "controlled scope & downside protection",
    };
  }

  // Deterministic variation based on option string hash so custom options are distinct
  const hash = Array.from(text).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const spread = (hash % 15) - 7;
  const isAggressive =
    text.includes("all-in") ||
    text.includes("fast") ||
    text.includes("immediate") ||
    input.riskTolerance === "bold";

  return {
    archetype: isAggressive ? "aggressive" : "balanced",
    baseBenefit: clamp(74 + spread, 55, 88),
    baseRisk: clamp((isAggressive ? 60 : 44) - Math.floor(spread / 2), 25, 78),
    baseCostPct: clamp(78 + spread, 58, 95),
    baseEfficiency: clamp(73 - Math.floor(spread / 2), 55, 88),
    baseAdaptability: clamp(70 - spread, 45, 86),
    dimensions: {
      reach: clamp(70 + spread, 48, 90),
      quality: clamp(72 - spread, 50, 90),
      costControl: clamp(74 - Math.floor(spread / 2), 48, 90),
      speed: clamp(71 + Math.floor(spread / 2), 50, 88),
      resilience: clamp(68 - spread, 45, 88),
      longTerm: clamp(73 + Math.floor(spread / 3), 52, 88),
    },
    coreFocusNoun: opt.focusTag?.toLowerCase() || "targeted execution path",
  };
}

function mapPriorityToDimensionScore(
  priorityLabel: string,
  dims: OptionProfile["dimensions"]
): number {
  const p = priorityLabel.toLowerCase();
  if (
    p.includes("participat") ||
    p.includes("reach") ||
    p.includes("growth") ||
    p.includes("acquis") ||
    p.includes("turnout") ||
    p.includes("audience")
  ) {
    return dims.reach;
  }
  if (
    p.includes("budget") ||
    p.includes("cost") ||
    p.includes("saving") ||
    p.includes("expense") ||
    p.includes("money")
  ) {
    return dims.costControl;
  }
  if (
    p.includes("visual") ||
    p.includes("appeal") ||
    p.includes("quality") ||
    p.includes("reliab") ||
    p.includes("trust") ||
    p.includes("stage")
  ) {
    return dims.quality;
  }
  if (p.includes("speed") || p.includes("time") || p.includes("fast") || p.includes("market")) {
    return dims.speed;
  }
  if (
    p.includes("risk") ||
    p.includes("burnout") ||
    p.includes("flexib") ||
    p.includes("safe") ||
    p.includes("bandwidth")
  ) {
    return dims.resilience;
  }
  if (p.includes("long") || p.includes("career") || p.includes("sustain")) {
    return dims.longTerm;
  }
  return Math.round((dims.reach + dims.quality + dims.costControl + dims.resilience) / 4);
}

function applyWhatIfToProfile(
  profile: OptionProfile,
  whatIf: WhatIfModifiers
): {
  benefit: number;
  risk: number;
  costPct: number;
  efficiency: number;
  adaptability: number;
  dims: OptionProfile["dimensions"];
} {
  const budgetShift = whatIf.budgetDeltaPct; // e.g., -30
  const demandShift = whatIf.demandMultiplier - 1; // e.g., +1.0 when doubled
  const timeShift = whatIf.timelineDeltaPct; // negative = shortened
  const missingResource = whatIf.resourceUnavailable;

  let benefit = profile.baseBenefit;
  let risk = profile.baseRisk;
  let costPct = profile.baseCostPct;
  let efficiency = profile.baseEfficiency;
  let adaptability = profile.baseAdaptability;
  const dims = { ...profile.dimensions };

  // Budget changes affect cost-heavy options disproportionately
  if (budgetShift < 0) {
    const absCut = Math.abs(budgetShift);
    if (profile.archetype === "aesthetic") {
      benefit -= absCut * 0.45;
      risk += absCut * 0.48;
      costPct += absCut * 0.32;
      efficiency -= absCut * 0.25;
      dims.quality -= absCut * 0.55;
      dims.costControl -= absCut * 0.45;
    } else if (profile.archetype === "outreach") {
      benefit -= absCut * 0.22;
      risk += absCut * 0.28;
      costPct += absCut * 0.2;
      efficiency += absCut * 0.08; // leaner outreach forced to be more organic
      dims.reach -= absCut * 0.25;
      dims.costControl -= absCut * 0.25;
    } else {
      benefit -= absCut * 0.16;
      risk += absCut * 0.18;
      costPct += absCut * 0.15;
      dims.costControl -= absCut * 0.18;
      dims.resilience -= absCut * 0.12;
    }
  } else if (budgetShift > 0) {
    benefit += budgetShift * 0.22;
    risk -= budgetShift * 0.14;
    costPct -= budgetShift * 0.18;
    dims.quality += budgetShift * 0.22;
    dims.costControl += budgetShift * 0.18;
  }

  // Demand / participation surge
  if (demandShift > 0) {
    if (profile.archetype === "outreach") {
      benefit += demandShift * 14;
      risk += demandShift * 12; // overcrowding / ops strain
      costPct += demandShift * 14;
      dims.reach += demandShift * 10;
      dims.resilience -= demandShift * 14;
    } else if (profile.archetype === "aesthetic") {
      benefit += demandShift * 6;
      risk += demandShift * 16; // fixed venue/decor capacity bottlenecks
      costPct += demandShift * 16;
      dims.resilience -= demandShift * 18;
    } else {
      benefit += demandShift * 10;
      risk += demandShift * 7;
      costPct += demandShift * 9;
      dims.reach += demandShift * 8;
    }
  } else if (demandShift < 0) {
    const drop = Math.abs(demandShift);
    benefit -= drop * 20;
    risk += drop * 15;
    dims.reach -= drop * 25;
    if (profile.archetype === "aesthetic") {
      efficiency -= drop * 18; // expensive decor for empty room
      risk += drop * 10;
    }
  }

  // Timeline compression
  if (timeShift < 0) {
    const rush = Math.abs(timeShift);
    risk += rush * (profile.archetype === "aesthetic" ? 0.52 : 0.34);
    costPct += rush * 0.22; // rush fees
    dims.speed -= rush * 0.25;
    dims.quality -= rush * (profile.archetype === "aesthetic" ? 0.42 : 0.2);
    dims.resilience -= rush * 0.3;
  } else if (timeShift > 0) {
    risk -= timeShift * 0.18;
    dims.quality += timeShift * 0.16;
    dims.resilience += timeShift * 0.16;
  }

  // Critical resource unavailable
  if (missingResource) {
    if (profile.archetype === "aesthetic") {
      benefit -= 16;
      risk += 24;
      adaptability -= 20;
      dims.quality -= 22;
      dims.resilience -= 22;
    } else if (profile.archetype === "outreach") {
      benefit -= 10;
      risk += 16;
      adaptability -= 10;
      dims.reach -= 14;
      dims.resilience -= 14;
    } else {
      benefit -= 6;
      risk += 11;
      adaptability -= 6;
      dims.resilience -= 8;
    }
  }

  return {
    benefit: clamp(benefit, 18, 97),
    risk: clamp(risk, 12, 95),
    costPct: clamp(costPct, 30, 145),
    efficiency: clamp(efficiency, 22, 96),
    adaptability: clamp(adaptability, 20, 96),
    dims: {
      reach: clamp(dims.reach, 15, 98),
      quality: clamp(dims.quality, 15, 98),
      costControl: clamp(dims.costControl, 15, 98),
      speed: clamp(dims.speed, 15, 98),
      resilience: clamp(dims.resilience, 15, 98),
      longTerm: clamp(dims.longTerm, 20, 96),
    },
  };
}

function buildScenario(
  caseType: ScenarioCaseType,
  opt: DecisionOptionInput,
  profile: OptionProfile,
  adjusted: ReturnType<typeof applyWhatIfToProfile>,
  input: DecisionInput,
  whatIf: WhatIfModifiers
): ScenarioOutcome {
  const effectiveBudget =
    input.budget && input.budget > 0
      ? input.budget * (1 + whatIf.budgetDeltaPct / 100)
      : undefined;
  const unit = input.budgetUnit || "$";

  const caseMultiplier = caseType === "best" ? 0.88 : caseType === "likely" ? 1.0 : 1.18;
  const resourcePct = clamp(adjusted.costPct * caseMultiplier, 28, 150);
  const costLabel = effectiveBudget
    ? `${formatMoney((effectiveBudget * resourcePct) / 100, unit)} (${resourcePct}% of active budget)`
    : `${resourcePct}% of planned resource capacity`;

  const whatIfContextTag =
    whatIf.budgetDeltaPct !== 0 ||
    whatIf.demandMultiplier !== 1 ||
    whatIf.timelineDeltaPct !== 0 ||
    whatIf.resourceUnavailable
      ? " under active What-If stress conditions"
      : "";

  const isEventDemo =
    input.title.toLowerCase().includes("college event") ||
    input.title.toLowerCase().includes("event budget");

  let expectedOutcome = "";
  let potentialBenefits: string[] = [];
  let possibleDisadvantages: string[] = [];
  let risks: ScenarioOutcome["risks"] = [];
  let assumptions: string[] = [];
  let confidencePct = 58;
  let viabilityScore = 70;

  if (caseType === "best") {
    confidencePct = clamp(34 - (adjusted.risk - 45) * 0.22, 18, 46);
    viabilityScore = clamp(adjusted.benefit * 0.72 + (100 - adjusted.risk) * 0.28, 45, 96);
    if (profile.archetype === "aesthetic") {
      expectedOutcome = isEventDemo
        ? `Stage visuals and spatial design create strong word-of-mouth on campus; attendees share clips organically, offsetting lower paid publicity${whatIfContextTag}.`
        : `${opt.title} achieves standout craftsmanship and perceived quality, turning early participants into organic advocates${whatIfContextTag}.`;
      potentialBenefits = [
        "High visual memorability and strong social sharing",
        "Premium experience raises satisfaction among attendees",
        "Stronger sponsor or stakeholder impression for future editions",
      ];
      possibleDisadvantages = [
        "Minimal financial cushion left for last-minute vendor surcharges",
        "Initial sign-ups start slower until word-of-mouth kicks in",
      ];
      risks = [
        { label: "Late setup delays compress rehearsal time", severity: "medium", probability: 28 },
        { label: "Zero reserve if sound/AV add-ons are required", severity: "medium", probability: 35 },
      ];
    } else if (profile.archetype === "outreach") {
      expectedOutcome = isEventDemo
        ? `Campus reels and ambassador outreach drive peak registration; turnout exceeds expectations while lean decor still feels energetic thanks to crowd density${whatIfContextTag}.`
        : `${opt.title} captures rapid momentum and strong participation volume, validating demand early${whatIfContextTag}.`;
      potentialBenefits = [
        "Highest expected participation and awareness reach",
        "Early registrations reveal demand before event day",
        "Flexible spend can be reallocated mid-campaign if a channel stalls",
      ];
      possibleDisadvantages = [
        "Stage and visual finish feel simpler than marquee showcases",
        "Higher crowd volume increases coordination pressure on volunteers",
      ];
      risks = [
        { label: "Check-in queue bottlenecks during peak arrival", severity: "medium", probability: 34 },
        { label: "Venue capacity or hospitality supplies stretched thin", severity: "low", probability: 24 },
      ];
    } else {
      expectedOutcome = `${opt.title} delivers reliable execution across reach and experience while keeping an intact buffer for surprises${whatIfContextTag}.`;
      potentialBenefits = [
        "Balanced delivery prevents glaring weak spots",
        "Protected reserve absorbs unexpected vendor or schedule shifts",
        "Consistent alignment across competing stakeholder priorities",
      ];
      possibleDisadvantages = [
        "Neither the flashiest production nor the loudest marketing blitz",
        "Requires disciplined coordination across multiple workstreams",
      ];
      risks = [
        { label: "Moderate impact ceiling if competitors/other events run concurrently", severity: "low", probability: 25 },
      ];
    }
    assumptions = [
      "Core vendors/partners confirm schedules on first outreach without price hikes",
      "Target audience conversion behaves at the upper quartile of historical averages",
      "No major weather, academic, or external scheduling conflicts occur",
    ];
  } else if (caseType === "likely") {
    confidencePct = clamp(68 - (adjusted.risk - 40) * 0.25, 42, 76);
    viabilityScore = clamp(
      adjusted.benefit * 0.5 + (100 - adjusted.risk) * 0.3 + adjusted.efficiency * 0.2,
      32,
      90
    );
    if (profile.archetype === "aesthetic") {
      expectedOutcome = isEventDemo
        ? `The venue looks impressive, but attendance lands 20–30% below capacity because publicity lacked sustained reach. Budget runs tight with minor out-of-pocket gaps${whatIfContextTag}.`
        : `${opt.title} produces strong internal quality, though external adoption lags projections and tight resource margins limit mid-course fixes${whatIfContextTag}.`;
      potentialBenefits = [
        "Strong visual/quality impression for those who do attend",
        "High photographic/portfolio value for organizers",
      ];
      possibleDisadvantages = [
        "Empty seats or under-utilized capacity reduce overall ROI",
        "Cost overruns on custom materials eat into operational essentials",
      ];
      risks = [
        { label: "Attendance shortfall weakens energy despite great decor", severity: "high", probability: 54 },
        { label: "Unbudgeted logistics fees force last-minute cuts", severity: "medium", probability: 48 },
      ];
    } else if (profile.archetype === "outreach") {
      expectedOutcome = isEventDemo
        ? `Strong student turnout fills the room, though attendees notice modest stage visuals. Campaign momentum compensates for lean decor, leaving manageable operational strain${whatIfContextTag}.`
        : `${opt.title} achieves solid reach and audience flow, while trimmed execution polish creates minor operational friction${whatIfContextTag}.`;
      potentialBenefits = [
        "Healthy attendance volume and active engagement",
        "Clear performance metrics from campaign tracking",
      ];
      possibleDisadvantages = [
        "Visual atmosphere feels utilitarian rather than memorable",
        "Giveaways or promotional promises must be fulfilled tightly",
      ];
      risks = [
        { label: "High turnout outpaces basic seating or refreshment plan", severity: "medium", probability: 44 },
        { label: "Channel fatigue if messaging repeats without fresh hooks", severity: "medium", probability: 38 },
      ];
    } else {
      expectedOutcome = `${opt.title} meets baseline targets with predictable spend, absorbing typical minor delays using its built-in contingency${whatIfContextTag}.`;
      potentialBenefits = [
        "Predictable spend curve within target budget ceiling",
        "Good equilibrium between audience turnout and onsite experience",
      ];
      possibleDisadvantages = [
        "Less dramatic peak upside compared to concentrated bets",
        "Contingency reserve may go unused if operations stay smooth",
      ];
      risks = [
        { label: "Splitting focus slightly dilutes peak visual/marketing punch", severity: "low", probability: 36 },
        { label: "Minor vendor lead-time slip requires backup substitution", severity: "medium", probability: 32 },
      ];
    }
    assumptions = [
      "Expected demand tracks near historical baseline adjusted for active What-If sliders",
      "At least one minor operational surprise (~8–12% cost variance) emerges mid-way",
      "Team execution bandwidth remains steady through final delivery",
    ];
  } else {
    confidencePct = clamp(24 + (adjusted.risk - 45) * 0.3, 16, 48);
    viabilityScore = clamp(
      (100 - adjusted.risk) * 0.55 + adjusted.adaptability * 0.3 + adjusted.benefit * 0.15,
      14,
      74
    );
    if (profile.archetype === "aesthetic") {
      expectedOutcome = isEventDemo
        ? `Heavy upfront spend on custom decor leaves minimal funds for promotion; an exam clash or rain delay triggers low turnout, creating a visible sunk-cost mismatch and budget deficit${whatIfContextTag}.`
        : `${opt.title} locks capital into fixed aesthetics early; when external conditions shift, sunk costs prevent pivoting and budget overruns occur${whatIfContextTag}.`;
      potentialBenefits = [
        "Deliverables can partially be photographed or reused in future cycles",
      ];
      possibleDisadvantages = [
        "Severe sunk-cost exposure with low audience turnout",
        "Budget overrun requires emergency sponsorship or scope cuts",
        "High organizer stress during teardown and post-mortem",
      ];
      risks = [
        { label: "Low turnout despite >85% budget already committed", severity: "high", probability: 64 },
        { label: "Vendor cancellation or material delay ruins core centerpiece", severity: "high", probability: 46 },
      ];
    } else if (profile.archetype === "outreach") {
      expectedOutcome = isEventDemo
        ? `Over-promising publicity attracts a large crowd to an under-equipped venue; technical glitches or sparse stage ambiance cause negative attendee feedback despite high reach${whatIfContextTag}.`
        : `${opt.title} over-indexes on acquisition while core delivery capacity cracks under load, damaging trust and word-of-mouth${whatIfContextTag}.`;
      potentialBenefits = [
        "Reach data still reveals which audience segments respond strongly",
      ];
      possibleDisadvantages = [
        "Expectation-delivery gap leads to vocal dissatisfaction",
        "High coordination failure risk when volume surges unexpectedly",
      ];
      risks = [
        { label: "Demand surge overwhelms lean ops/logistics budget", severity: "high", probability: 58 },
        { label: "Ad/promo spend underperforms due to poorly timed campaign", severity: "medium", probability: 42 },
      ];
    } else {
      expectedOutcome = `${opt.title} faces simultaneous schedule compression and vendor friction, forcing fallback to simplified deliverables—yet contingency prevents catastrophic deficit${whatIfContextTag}.`;
      potentialBenefits = [
        "Built-in buffer prevents hard financial deficit",
        "Modular scope allows graceful degradation instead of total cancellation",
      ];
      possibleDisadvantages = [
        "Final experience feels scaled back relative to original vision",
        "Emergency substitutions reduce polish",
      ];
      risks = [
        { label: "Backup vendors charge rush premiums", severity: "medium", probability: 45 },
        { label: "Compressed timeline forces feature/program trimming", severity: "medium", probability: 40 },
      ];
    }
    assumptions = [
      "Adverse external shock (schedule clash, vendor failure, or 30%+ demand miss) occurs",
      "Emergency cost overruns hit 15–25% above baseline estimates",
      "Recovery depends on pre-allocated contingency or modular scope cuts",
    ];
  }

  return {
    id: `${opt.id}-${caseType}`,
    optionId: opt.id,
    caseType,
    title:
      caseType === "best"
        ? "Best-Case Future"
        : caseType === "likely"
          ? "Most-Likely Future"
          : "Worst-Case Future",
    expectedOutcome,
    potentialBenefits,
    possibleDisadvantages,
    risks,
    estimatedResourceUsagePct: resourcePct,
    estimatedCostLabel: costLabel,
    confidencePct,
    assumptions,
    uncertaintyNote:
      "Probabilistic estimate derived from weighted constraints and stated assumptions—not a guaranteed forecast.",
    viabilityScore,
  };
}

function evaluateOptions(
  input: DecisionInput,
  whatIf: WhatIfModifiers
): OptionEvaluation[] {
  const totalWeight = Math.max(
    1,
    input.priorities.reduce((sum, p) => sum + Math.max(1, p.weight), 0)
  );

  return input.options.map((opt) => {
    const profile = classifyOption(opt, input);
    const adj = applyWhatIfToProfile(profile, whatIf);

    const priorityBreakdown: PriorityContribution[] = input.priorities.map((p) => {
      const weightPct = Math.round((Math.max(1, p.weight) / totalWeight) * 100);
      const score = mapPriorityToDimensionScore(p.label, adj.dims);
      return {
        priorityId: p.id,
        priorityLabel: p.label,
        weightPct,
        score,
        contribution: Math.round((score * weightPct) / 100),
      };
    });

    const priorityAlignment =
      priorityBreakdown.length > 0
        ? clamp(
            priorityBreakdown.reduce((sum, b) => sum + (b.score * b.weightPct) / 100, 0),
            15,
            98
          )
        : clamp((adj.benefit + adj.efficiency) / 2, 20, 95);

    const riskMultiplier =
      input.riskTolerance === "conservative"
        ? 0.34
        : input.riskTolerance === "balanced"
          ? 0.22
          : 0.12;

    const upsideMultiplier =
      input.riskTolerance === "bold" ? 0.28 : input.riskTolerance === "balanced" ? 0.2 : 0.12;

    const rawSuitability =
      priorityAlignment * 0.5 +
      adj.benefit * upsideMultiplier +
      adj.efficiency * 0.18 +
      (100 - adj.risk) * riskMultiplier;

    const overBudgetPenalty = adj.costPct > 100 ? (adj.costPct - 100) * 0.35 : 0;
    const overallSuitabilityScore = clamp(rawSuitability - overBudgetPenalty, 15, 97);

    const scenarios = {
      best: buildScenario("best", opt, profile, adj, input, whatIf),
      likely: buildScenario("likely", opt, profile, adj, input, whatIf),
      worst: buildScenario("worst", opt, profile, adj, input, whatIf),
    };

    const tradeoffSummary =
      profile.archetype === "aesthetic"
        ? "Maximizes experiential polish, but exposes execution to sunk costs and lower reach resilience."
        : profile.archetype === "outreach"
          ? "Maximizes audience reach and demand capture, trading away visual polish and crowd-ops margin."
          : profile.archetype === "conservative"
            ? "Protects capital and minimizes downside risk, trading off peak viral/growth upside."
            : "Preserves contingency and priority balance, avoiding extreme failure modes at moderate peak upside.";

    return {
      optionId: opt.id,
      optionTitle: opt.title,
      riskScore: adj.risk,
      potentialBenefitScore: adj.benefit,
      estimatedCostPct: adj.costPct,
      resourceEfficiency: adj.efficiency,
      priorityAlignment,
      adaptabilityScore: adj.adaptability,
      overallSuitabilityScore,
      priorityBreakdown,
      scenarios,
      tradeoffSummary,
    };
  });
}

function detectBlindspots(
  input: DecisionInput,
  evaluations: OptionEvaluation[],
  whatIf: WhatIfModifiers
): BlindspotItem[] {
  const combinedText = `${input.title} ${input.description} ${input.options
    .map((o) => `${o.title} ${o.summary}`)
    .join(" ")}`.toLowerCase();

  const optionIds = input.options.map((o) => o.id);
  const aestheticOpts = input.options
    .filter((o) => classifyOption(o, input).archetype === "aesthetic")
    .map((o) => o.id);
  const outreachOpts = input.options
    .filter((o) => classifyOption(o, input).archetype === "outreach")
    .map((o) => o.id);

  const items: BlindspotItem[] = [];
  const isEvent = combinedText.includes("event") || combinedText.includes("college") || combinedText.includes("decor");

  if (isEvent) {
    items.push({
      id: "bs-turnout",
      category: "uncertain_assumption",
      question: "What if student participation is lower than expected?",
      explanation:
        "Decorations and venue sizing are fixed upfront costs. If turnout drops 30% due to exam schedules or competing campus events, per-attendee value falls sharply unless outreach scales early.",
      affectedOptionIds: aestheticOpts.length > 0 ? aestheticOpts : optionIds.slice(0, 2),
      severity: "critical",
      mitigationIdea:
        "Tie decor spend milestones to early-bird RSVP checkpoints 7 days before the event.",
    });
    items.push({
      id: "bs-contingency",
      category: "hidden_cost",
      question: "Is there enough reserve for unexpected expenses?",
      explanation:
        "Events routinely incur hidden costs: extra extension cabling, AV mic rentals, last-minute printing, security/cleanup overtime, and rush courier fees (typically 10–15% of total spend).",
      affectedOptionIds: evaluations
        .filter((e) => e.estimatedCostPct >= 82)
        .map((e) => e.optionId),
      severity: "critical",
      mitigationIdea:
        "Ring-fence at least 10% of total funds as an untouchable contingency line item.",
    });
    items.push({
      id: "bs-value-ratio",
      category: "alternative_solution",
      question: "Will decorations provide more value than publicity or hybrid partnerships?",
      explanation:
        "High-spend physical decor primarily impacts attendees already inside the room, whereas targeted publicity drives attendance itself. Co-branding with student clubs can unlock shared decor props at near-zero cash cost.",
      affectedOptionIds: aestheticOpts.length > 0 ? aestheticOpts : optionIds,
      severity: "moderate",
      mitigationIdea:
        "Borrow lighting/backdrops from drama or media clubs and redirect savings into targeted outreach.",
    });
    items.push({
      id: "bs-schedule",
      category: "dependency",
      question: "What happens if the event schedule or venue changes last minute?",
      explanation:
        "Custom physical installations are tied to specific room dimensions and setup windows. A sudden room swap or weather shift invalidates custom builds faster than digital publicity assets.",
      affectedOptionIds: aestheticOpts.length > 0 ? aestheticOpts : optionIds.slice(0, 1),
      severity: "moderate",
      mitigationIdea:
        "Mandate modular, freestanding decor elements that work across indoor or backup venues.",
    });
  } else {
    items.push({
      id: "bs-demand-assump",
      category: "uncertain_assumption",
      question: "Are your core adoption or response assumptions validated by real behavior?",
      explanation:
        "Most decision models overestimate early enthusiasm by 25–40%. Treating projected demand as guaranteed exposes front-loaded options to unrecoverable sunk costs.",
      affectedOptionIds: optionIds,
      severity: "critical",
      mitigationIdea:
        "Run a 48-hour micro-test or pre-commitment signal before locking in >50% of resources.",
    });
    items.push({
      id: "bs-hidden-cost",
      category: "hidden_cost",
      question: "What maintenance, coordination, or switching costs appear after launch?",
      explanation:
        "Initial budgets often capture upfront build/launch expenses while omitting support overhead, coordination hours, rework, and opportunity cost over the following 60–90 days.",
      affectedOptionIds: optionIds,
      severity: "moderate",
      mitigationIdea:
        "Add a 15% operational overhead line item and define an explicit kill/pivot trigger.",
    });
  }

  // Universal structural blindspots computed from actual input constraints
  if (input.timeConstraintDays && input.timeConstraintDays <= 25) {
    items.push({
      id: "bs-timeline",
      category: "dependency",
      question: `Can external vendors & approvals realistically clear within ${input.timeConstraintDays} days?`,
      explanation:
        `A ${input.timeConstraintDays}-day window leaves minimal buffer for approval bottlenecks, shipping delays, or stakeholder revisions. Sequential dependencies become critical failure points.`,
      affectedOptionIds: optionIds,
      severity: input.timeConstraintDays <= 14 ? "critical" : "moderate",
      mitigationIdea:
        "Identify the single longest-lead dependency today and pre-book a zero-approval fallback.",
    });
  }

  items.push({
    id: "bs-longterm",
    category: "long_term_consequence",
    question: "How does this choice set expectations for the next cycle?",
    explanation:
      "One-time splurges or unsustainable sprints anchor future expectations—stakeholders may expect equal visual scale or pace next time even with smaller resources.",
    affectedOptionIds: outreachOpts.length > 0 ? outreachOpts : optionIds,
    severity: "watch",
    mitigationIdea:
      "Document reusable templates, contacts, and assets so future cycles compound rather than restart.",
  });

  items.push({
    id: "bs-unconsidered-ops",
    category: "unconsidered_risk",
    question: "Who absorbs the stress if high demand collides with thin operations?",
    explanation:
      "When publicity or growth succeeds without proportional operational staffing, check-in bottlenecks, slow support, and volunteer burnout can turn high turnout into negative sentiment.",
    affectedOptionIds: outreachOpts.length > 0 ? outreachOpts : optionIds,
    severity: "moderate",
    mitigationIdea:
      "Pre-assign overflow roles and self-serve check-in/onboarding flows before peak volume hits.",
  });

  // Dynamic What-If triggered blindspots
  if (whatIf.budgetDeltaPct <= -15) {
    items.unshift({
      id: "bs-whatif-budget",
      category: "hidden_cost",
      question: `At ${whatIf.budgetDeltaPct}% budget, do fixed minimums break your primary plan?`,
      explanation:
        "Vendors and venues often have non-linear minimum fees. Cutting total budget by 20–30% may still leave fixed base costs intact, squeezing variable impact disproportionately.",
      affectedOptionIds: evaluations
        .filter((e) => e.estimatedCostPct > 95)
        .map((e) => e.optionId),
      severity: "critical",
      mitigationIdea:
        "Shift immediately to modular or revenue/sponsor-offset components instead of trimming everything equally.",
      triggeredByWhatIf: true,
    });
  }

  if (whatIf.demandMultiplier >= 1.4) {
    items.unshift({
      id: "bs-whatif-surge",
      category: "unconsidered_risk",
      question: `At ${whatIf.demandMultiplier.toFixed(1)}x demand, where does physical or support capacity break first?`,
      explanation:
        "Doubling participation without scaling seating, check-in, sound, or support capacity turns a marketing win into overcrowding and safety/experience failures.",
      affectedOptionIds: optionIds,
      severity: "critical",
      mitigationIdea:
        "Cap per-session capacity, add staggered entry slots, or pre-arrange overflow space.",
      triggeredByWhatIf: true,
    });
  }

  if (whatIf.resourceUnavailable) {
    items.unshift({
      id: "bs-whatif-resource",
      category: "dependency",
      question: `Single-point failure triggered: "${whatIf.unavailableResourceLabel}" is offline.`,
      explanation:
        "Any option relying heavily on a single vendor, venue, or channel suffers an immediate execution freeze unless a pre-vetted substitute is ready.",
      affectedOptionIds: optionIds,
      severity: "critical",
      mitigationIdea:
        "Activate parallel backup channels and decouple dependent tasks immediately.",
      triggeredByWhatIf: true,
    });
  }

  return items;
}

function buildButterflyCascades(
  input: DecisionInput,
  evaluations: OptionEvaluation[],
  whatIf: WhatIfModifiers
): ButterflyCascade[] {
  const hasBudgetCut = whatIf.budgetDeltaPct < 0;
  const hasBudgetBoost = whatIf.budgetDeltaPct > 0;
  const hasDemandSurge = whatIf.demandMultiplier > 1.15;
  const hasDemandDrop = whatIf.demandMultiplier < 0.85;
  const hasRush = whatIf.timelineDeltaPct < 0;
  const hasResourceLoss = whatIf.resourceUnavailable;

  const triggerText = hasBudgetCut
    ? `Budget reduced by ${Math.abs(whatIf.budgetDeltaPct)}%`
    : hasBudgetBoost
      ? `Budget increased by +${whatIf.budgetDeltaPct}%`
      : hasDemandSurge
        ? `Participation / demand scales to ${whatIf.demandMultiplier.toFixed(1)}x`
        : hasDemandDrop
          ? `Participation / demand drops to ${whatIf.demandMultiplier.toFixed(1)}x`
          : hasRush
            ? `Deadline shortened by ${Math.abs(whatIf.timelineDeltaPct)}%`
            : hasResourceLoss
              ? `Key resource unavailable (${whatIf.unavailableResourceLabel})`
              : `Baseline allocation under ${input.riskTolerance} risk posture`;

  return input.options.map((opt) => {
    const profile = classifyOption(opt, input);
    const evalItem = evaluations.find((e) => e.optionId === opt.id);

    const nodes: ButterflyNode[] = [];
    const edges: ButterflyEdge[] = [];

    nodes.push({
      id: "n0",
      stage: 0,
      label: triggerText,
      detail: `Starting perturbation applied to "${opt.title}".`,
      relationType: "trigger",
      polarity: hasBudgetCut || hasDemandDrop || hasRush || hasResourceLoss ? "negative" : "mixed",
      deltaLabel: hasBudgetCut
        ? `${whatIf.budgetDeltaPct}% funds`
        : hasDemandSurge
          ? `${whatIf.demandMultiplier.toFixed(1)}x load`
          : hasRush
            ? `${whatIf.timelineDeltaPct}% time`
            : "Baseline",
    });

    if (hasBudgetCut) {
      const cut = Math.abs(whatIf.budgetDeltaPct);
      if (profile.archetype === "aesthetic") {
        nodes.push(
          {
            id: "n1",
            stage: 1,
            label: "Fewer decorations & scaled-down stage build",
            detail: `With ${cut}% less capital, custom installations and lighting packages must be trimmed first.`,
            relationType: "structural",
            polarity: "negative",
            deltaLabel: `-${Math.round(cut * 0.6)}% visual scope`,
          },
          {
            id: "n2a",
            stage: 2,
            label: "Lower initial visual impact & social sharing",
            detail: "Fewer photo-worthy focal points may reduce organic word-of-mouth buzz.",
            relationType: "assumption",
            polarity: "negative",
          },
          {
            id: "n2b",
            stage: 2,
            label: "Zero contingency buffer left for logistics",
            detail: "Fixed vendor minimums absorb remaining cash, eliminating emergency margin.",
            relationType: "structural",
            polarity: "negative",
          },
          {
            id: "n3",
            stage: 3,
            label: "High deficit risk if attendance or fees slip",
            detail: `Suitability drops to ${evalItem?.overallSuitabilityScore ?? 55}/100 under this cut.`,
            relationType: "assumption",
            polarity: "negative",
            deltaLabel: `Risk ${evalItem?.riskScore ?? 75}/100`,
          }
        );
      } else if (profile.archetype === "outreach") {
        nodes.push(
          {
            id: "n1",
            stage: 1,
            label: "Paid promo trimmed; shift to organic & peer outreach",
            detail: `With ${cut}% less budget, paid giveaways shrink while ambassador/digital pushes stay active.`,
            relationType: "structural",
            polarity: "mixed",
            deltaLabel: "Channel pivot",
          },
          {
            id: "n2a",
            stage: 2,
            label: "Potentially sustained reach via low-cost campus channels",
            detail: "Peer-to-peer referrals may preserve 70–85% of expected turnout despite smaller spend.",
            relationType: "assumption",
            polarity: "positive",
          },
          {
            id: "n2b",
            stage: 2,
            label: "Minimal room decor & lean hospitality",
            detail: "Remaining funds prioritize turnout over venue aesthetics.",
            relationType: "structural",
            polarity: "negative",
          },
          {
            id: "n3",
            stage: 3,
            label: "Crowd volume holds, but ambiance feels bare",
            detail: `Net suitability stabilizes around ${evalItem?.overallSuitabilityScore ?? 68}/100.`,
            relationType: "assumption",
            polarity: "mixed",
            deltaLabel: `Score ${evalItem?.overallSuitabilityScore ?? 68}/100`,
          }
        );
      } else {
        nodes.push(
          {
            id: "n1",
            stage: 1,
            label: "10% buffer absorbs first shock; modular trim applied",
            detail: "Pre-reserved contingency cushions the cut without breaking core deliverables.",
            relationType: "structural",
            polarity: "positive",
            deltaLabel: "Buffer engaged",
          },
          {
            id: "n2a",
            stage: 2,
            label: "Decor & promo both step down ~15% proportionally",
            detail: "Avoids starving either visibility or onsite experience completely.",
            relationType: "structural",
            polarity: "mixed",
          },
          {
            id: "n2b",
            stage: 2,
            label: "Partner/club co-sponsorship likely needed to restore polish",
            detail: "Assumes external non-cash partners can fill visual gaps.",
            relationType: "assumption",
            polarity: "mixed",
          },
          {
            id: "n3",
            stage: 3,
            label: "Resilient delivery within revised budget ceiling",
            detail: `Maintains highest stability at ${evalItem?.overallSuitabilityScore ?? 76}/100.`,
            relationType: "structural",
            polarity: "positive",
            deltaLabel: `Score ${evalItem?.overallSuitabilityScore ?? 76}/100`,
          }
        );
      }
    } else if (hasDemandSurge) {
      nodes.push(
        {
          id: "n1",
          stage: 1,
          label: `${whatIf.demandMultiplier.toFixed(1)}x attendee volume arrives onsite`,
          detail: "Higher turnout directly multiplies check-in throughput, seating, and consumables demand.",
          relationType: "structural",
          polarity: "mixed",
          deltaLabel: `${whatIf.demandMultiplier.toFixed(1)}x load`,
        },
        {
          id: "n2a",
          stage: 2,
          label: "Stronger social proof & vibrant room energy",
          detail: "Dense crowd amplifies perceived event success and sponsor visibility.",
          relationType: "assumption",
          polarity: "positive",
        },
        {
          id: "n2b",
          stage: 2,
          label:
            profile.archetype === "aesthetic"
              ? "Fixed decor & lean ops bottleneck under crowd surge"
              : "Increased logistics, seating, and safety resource needs",
          detail: "Per-unit supplies, volunteers, and AV coverage experience immediate strain.",
          relationType: "structural",
          polarity: "negative",
        },
        {
          id: "n3",
          stage: 3,
          label:
            profile.archetype === "balanced"
              ? "Contingency funds overflow ops; high net impact"
              : "High reach achieved, but ops friction risks post-event complaints",
          detail: `Evaluated suitability: ${evalItem?.overallSuitabilityScore ?? 70}/100.`,
          relationType: "assumption",
          polarity: profile.archetype === "balanced" ? "positive" : "mixed",
        }
      );
    } else if (hasRush || hasResourceLoss) {
      nodes.push(
        {
          id: "n1",
          stage: 1,
          label: hasResourceLoss
            ? `Loss of "${whatIf.unavailableResourceLabel}" blocks primary workflow`
            : `Compressed timeline cuts prep cycles by ${Math.abs(whatIf.timelineDeltaPct)}%`,
          detail: "Requires immediate substitution or parallel task execution.",
          relationType: "structural",
          polarity: "negative",
        },
        {
          id: "n2a",
          stage: 2,
          label:
            profile.archetype === "aesthetic"
              ? "Custom builds fail lead-time checks; rush premiums spike"
              : "Switch to fast-turn digital/modular assets",
          detail: "Lead-time sensitivity separates rigid custom work from modular approaches.",
          relationType: "structural",
          polarity: profile.archetype === "aesthetic" ? "negative" : "mixed",
        },
        {
          id: "n2b",
          stage: 2,
          label: "Team coordination load rises sharply",
          detail: "Assumes team can absorb parallel problem-solving without errors.",
          relationType: "assumption",
          polarity: "negative",
        },
        {
          id: "n3",
          stage: 3,
          label:
            profile.archetype === "aesthetic"
              ? "Severe execution risk & quality drop"
              : "Degraded polish, but core goal survives",
          detail: `Risk rises to ${evalItem?.riskScore ?? 65}/100.`,
          relationType: "assumption",
          polarity: profile.archetype === "aesthetic" ? "negative" : "mixed",
        }
      );
    } else {
      // Baseline causal hypothesis
      nodes.push(
        {
          id: "n1",
          stage: 1,
          label: `Primary investment targets ${profile.coreFocusNoun}`,
          detail: `Allocates ~${profile.baseCostPct}% planned capacity along "${opt.title}".`,
          relationType: "structural",
          polarity: "positive",
        },
        {
          id: "n2a",
          stage: 2,
          label:
            profile.archetype === "outreach"
              ? "Higher publicity reach → potentially more participants"
              : profile.archetype === "aesthetic"
                ? "Higher visual polish → potentially stronger word-of-mouth"
                : "Dual investment + 10% buffer → balanced coverage",
          detail: "Expected behavioral response of target audience.",
          relationType: "assumption",
          polarity: "positive",
        },
        {
          id: "n2b",
          stage: 2,
          label:
            profile.archetype === "outreach"
              ? "More participants → increased ops & resource needs"
              : profile.archetype === "aesthetic"
                ? "Heavy upfront commitment → lower flexibility for surprises"
                : "Moderate ceiling in any single dimension",
          detail: "Second-order operational consequence of this path.",
          relationType: "structural",
          polarity: profile.archetype === "balanced" ? "mixed" : "negative",
        },
        {
          id: "n3",
          stage: 3,
          label: `Projected suitability: ${evalItem?.overallSuitabilityScore ?? 75}/100`,
          detail: evalItem?.tradeoffSummary ?? "",
          relationType: "assumption",
          polarity: (evalItem?.overallSuitabilityScore ?? 75) >= 72 ? "positive" : "mixed",
          deltaLabel: `Fit ${evalItem?.priorityAlignment ?? 75}%`,
        }
      );
    }

    // Connect n0 -> n1 -> (n2a, n2b) -> n3
    edges.push(
      {
        from: "n0",
        to: "n1",
        relationType: nodes[1].relationType === "structural" ? "structural" : "assumption",
        explanation: "Direct resource & constraint constraint propagation",
      },
      {
        from: "n1",
        to: "n2a",
        relationType: nodes[2].relationType === "structural" ? "structural" : "assumption",
        explanation: "First-order behavioral / experiential response",
      },
      {
        from: "n1",
        to: "n2b",
        relationType: nodes[3].relationType === "structural" ? "structural" : "assumption",
        explanation: "Operational capacity & buffer trade-off",
      },
      {
        from: "n2a",
        to: "n3",
        relationType: "assumption",
        explanation: "Combined impact on final suitability",
      },
      {
        from: "n2b",
        to: "n3",
        relationType: "structural",
        explanation: "Constraint pressure feeding into overall risk & fit",
      }
    );

    return {
      optionId: opt.id,
      optionTitle: opt.title,
      triggerSummary: triggerText,
      nodes,
      edges,
      summaryVerdict:
        evalItem && evalItem.overallSuitabilityScore >= 72
          ? "Path absorbs this shift with manageable friction."
          : "Path exhibits compounding fragility under this shift; mitigation recommended.",
    };
  });
}

export function runDeterministicSimulation(
  input: DecisionInput,
  whatIf: WhatIfModifiers = DEFAULT_WHAT_IF
): SimulationResult {
  const baselineEvaluations = evaluateOptions(input, DEFAULT_WHAT_IF);
  const evaluations = evaluateOptions(input, whatIf);
  const blindspots = detectBlindspots(input, evaluations, whatIf);
  const butterflies = buildButterflyCascades(input, evaluations, whatIf);

  const sorted = [...evaluations].sort(
    (a, b) => b.overallSuitabilityScore - a.overallSuitabilityScore
  );

  return {
    id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    input,
    whatIf,
    evaluations,
    baselineEvaluations,
    blindspots,
    butterflies,
    engineMode: "deterministic-causal",
    simulatedAt: new Date().toISOString(),
    topAlignedOptionId: sorted[0]?.optionId ?? input.options[0]?.id ?? "",
    methodologyNote:
      "Scores combine priority-weighted alignment (50%), risk-tolerance-adjusted downside safety (12–34%), potential upside (12–28%), and resource efficiency (18%). All future scenarios are probabilistic models based on stated assumptions.",
  };
}
