export type RiskTolerance = "conservative" | "balanced" | "bold";

export interface PriorityItem {
  id: string;
  label: string;
  weight: number; // 1 to 5
}

export interface DecisionOptionInput {
  id: string;
  title: string;
  summary: string;
  focusTag?: string;
}

export interface DecisionInput {
  id: string;
  title: string;
  description: string;
  options: DecisionOptionInput[];
  budget?: number;
  budgetUnit?: string;
  timeConstraintDays?: number;
  priorities: PriorityItem[];
  riskTolerance: RiskTolerance;
  createdAt?: string;
}

export interface WhatIfModifiers {
  budgetDeltaPct: number; // -50 to +50
  demandMultiplier: number; // 0.5 to 2.5
  timelineDeltaPct: number; // -50 to +50 (negative = shortened deadline)
  resourceUnavailable: boolean;
  unavailableResourceLabel: string;
}

export type ScenarioCaseType = "best" | "likely" | "worst";

export interface ScenarioRisk {
  label: string;
  severity: "low" | "medium" | "high";
  probability: number; // 0 to 100
}

export interface ScenarioOutcome {
  id: string;
  optionId: string;
  caseType: ScenarioCaseType;
  title: string;
  expectedOutcome: string;
  potentialBenefits: string[];
  possibleDisadvantages: string[];
  risks: ScenarioRisk[];
  estimatedResourceUsagePct: number;
  estimatedCostLabel: string;
  confidencePct: number;
  assumptions: string[];
  uncertaintyNote: string;
  viabilityScore: number; // 0 to 100
}

export type BlindspotCategory =
  | "hidden_cost"
  | "unconsidered_risk"
  | "dependency"
  | "uncertain_assumption"
  | "alternative_solution"
  | "long_term_consequence";

export interface BlindspotItem {
  id: string;
  category: BlindspotCategory;
  question: string;
  explanation: string;
  affectedOptionIds: string[];
  severity: "critical" | "moderate" | "watch";
  mitigationIdea: string;
  triggeredByWhatIf?: boolean;
}

export interface ButterflyNode {
  id: string;
  stage: 0 | 1 | 2 | 3;
  label: string;
  detail: string;
  relationType: "trigger" | "structural" | "assumption";
  polarity: "positive" | "negative" | "mixed";
  deltaLabel?: string;
}

export interface ButterflyEdge {
  from: string;
  to: string;
  relationType: "structural" | "assumption";
  explanation: string;
}

export interface ButterflyCascade {
  optionId: string;
  optionTitle: string;
  triggerSummary: string;
  nodes: ButterflyNode[];
  edges: ButterflyEdge[];
  summaryVerdict: string;
}

export interface PriorityContribution {
  priorityId: string;
  priorityLabel: string;
  weightPct: number;
  score: number;
  contribution: number;
}

export interface OptionEvaluation {
  optionId: string;
  optionTitle: string;
  riskScore: number; // 0-100 (higher = riskier)
  potentialBenefitScore: number; // 0-100
  estimatedCostPct: number;
  resourceEfficiency: number; // 0-100
  priorityAlignment: number; // 0-100
  adaptabilityScore: number; // 0-100
  overallSuitabilityScore: number; // 0-100
  priorityBreakdown: PriorityContribution[];
  scenarios: {
    best: ScenarioOutcome;
    likely: ScenarioOutcome;
    worst: ScenarioOutcome;
  };
  tradeoffSummary: string;
}

export interface SimulationResult {
  id: string;
  input: DecisionInput;
  whatIf: WhatIfModifiers;
  evaluations: OptionEvaluation[];
  baselineEvaluations: OptionEvaluation[];
  blindspots: BlindspotItem[];
  butterflies: ButterflyCascade[];
  engineMode: "deterministic-causal" | "ai-augmented";
  simulatedAt: string;
  topAlignedOptionId: string;
  methodologyNote: string;
}
