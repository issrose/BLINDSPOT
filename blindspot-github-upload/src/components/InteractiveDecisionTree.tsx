"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  GitBranch,
  HelpCircle,
  Info,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { OptionEvaluation, ScenarioCaseType, ScenarioOutcome, SimulationResult } from "@/types/blindspot";

interface InteractiveDecisionTreeProps {
  simulation: SimulationResult;
  onJumpToWhatIf?: () => void;
}

const CASE_STYLES: Record<
  ScenarioCaseType,
  { label: string; border: string; badge: string; dot: string; line: string }
> = {
  best: {
    label: "Best-Case",
    border: "border-emerald-400/35 hover:border-emerald-400/70",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    dot: "bg-emerald-400",
    line: "#34d399",
  },
  likely: {
    label: "Most-Likely",
    border: "border-cyan-400/35 hover:border-cyan-400/70",
    badge: "bg-cyan-500/15 text-cyan-200 border-cyan-400/30",
    dot: "bg-cyan-400",
    line: "#22d3ee",
  },
  worst: {
    label: "Worst-Case",
    border: "border-rose-400/35 hover:border-rose-400/70",
    badge: "bg-rose-500/15 text-rose-200 border-rose-400/30",
    dot: "bg-rose-400",
    line: "#fb7185",
  },
};

export function InteractiveDecisionTree({
  simulation,
  onJumpToWhatIf,
}: InteractiveDecisionTreeProps) {
  const [expandedOptions, setExpandedOptions] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(simulation.evaluations.map((e) => [e.optionId, true]))
  );

  const firstEval = simulation.evaluations[0];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    firstEval?.scenarios.likely.id ?? ""
  );

  const selectedScenario: { scenario: ScenarioOutcome; evalItem: OptionEvaluation } | null = (() => {
    for (const ev of simulation.evaluations) {
      for (const key of ["best", "likely", "worst"] as ScenarioCaseType[]) {
        if (ev.scenarios[key].id === selectedNodeId) {
          return { scenario: ev.scenarios[key], evalItem: ev };
        }
      }
    }
    if (simulation.evaluations[0]) {
      return {
        scenario: simulation.evaluations[0].scenarios.likely,
        evalItem: simulation.evaluations[0],
      };
    }
    return null;
  })();

  const toggleOption = (id: string) => {
    setExpandedOptions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllExpanded = (expanded: boolean) => {
    setExpandedOptions(
      Object.fromEntries(simulation.evaluations.map((e) => [e.optionId, expanded]))
    );
  };

  const hasWhatIfShift =
    simulation.whatIf.budgetDeltaPct !== 0 ||
    simulation.whatIf.demandMultiplier !== 1 ||
    simulation.whatIf.timelineDeltaPct !== 0 ||
    simulation.whatIf.resourceUnavailable;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-300">
            <GitBranch className="w-3.5 h-3.5" />
            Interactive Scenario Tree
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Branching Futures Explorer
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Expand branches and click any future node to inspect assumptions, risks, and resource usage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAllExpanded(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800 text-slate-200 border border-white/10 cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => setAllExpanded(false)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800 text-slate-200 border border-white/10 cursor-pointer"
          >
            Collapse All
          </button>
          {onJumpToWhatIf && (
            <button
              type="button"
              onClick={onJumpToWhatIf}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-600/25 hover:bg-violet-600/35 text-violet-200 border border-violet-400/35 cursor-pointer"
            >
              Stress-Test in What-If Lab →
            </button>
          )}
        </div>
      </div>

      {/* Main Split: Tree Canvas + Scenario Inspector */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Tree Canvas */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Root Decision Node */}
          <div className="relative p-4 rounded-xl bg-gradient-to-r from-blue-600/20 via-indigo-600/15 to-violet-600/20 border border-cyan-400/40 shadow-[0_0_25px_rgba(34,211,238,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                Root Decision Node
              </span>
              {hasWhatIfShift && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-200 border border-amber-400/35">
                  What-If Stress Active
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-white">{simulation.input.title}</h3>
            <p className="text-xs text-slate-300 mt-1 line-clamp-2">
              {simulation.input.description || "Exploring multi-branch future outcomes."}
            </p>
          </div>

          {/* Option Branches */}
          <div className="relative pl-4 sm:pl-6 space-y-5 border-l-2 border-cyan-500/30">
            {simulation.evaluations.map((ev, idx) => {
              const isExpanded = expandedOptions[ev.optionId] ?? true;
              const isTop = ev.optionId === simulation.topAlignedOptionId;

              return (
                <div key={ev.optionId} className="relative">
                  {/* Animated Horizontal SVG Connector from spine to Option Card */}
                  <svg
                    aria-hidden="true"
                    className="absolute -left-4 sm:-left-6 top-6 w-4 sm:w-6 h-4 overflow-visible pointer-events-none"
                  >
                    <motion.path
                      d="M 0 0 Q 12 0, 24 0"
                      fill="none"
                      stroke="#22d3ee"
                      strokeOpacity="0.6"
                      strokeWidth="2"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: idx * 0.08 }}
                    />
                    <circle cx="0" cy="0" r="3.5" fill="#22d3ee" />
                  </svg>

                  {/* Option Branch Header */}
                  <div
                    className={`rounded-xl border p-4 transition-all ${
                      isTop
                        ? "bg-slate-900/85 border-cyan-400/45 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                        : "bg-slate-950/65 border-white/12"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleOption(ev.optionId)}
                        className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                        aria-expanded={isExpanded}
                      >
                        <span className="mt-0.5 text-cyan-300">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              {ev.optionTitle}
                            </span>
                            {isTop && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                                Highest Priority Fit
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-mono text-slate-400">
                            <span>
                              Suitability:{" "}
                              <strong className="text-cyan-300">
                                {ev.overallSuitabilityScore}/100
                              </strong>
                            </span>
                            <span>
                              Risk:{" "}
                              <strong
                                className={
                                  ev.riskScore >= 60
                                    ? "text-rose-300"
                                    : ev.riskScore >= 40
                                      ? "text-amber-300"
                                      : "text-emerald-300"
                                }
                              >
                                {ev.riskScore}/100
                              </strong>
                            </span>
                            <span>
                              Priority Alignment:{" "}
                              <strong className="text-violet-300">
                                {ev.priorityAlignment}%
                              </strong>
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Child Scenario Nodes */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pl-4 border-l border-dashed border-white/15 space-y-2.5">
                            {(["best", "likely", "worst"] as ScenarioCaseType[]).map(
                              (caseType) => {
                                const sc = ev.scenarios[caseType];
                                const st = CASE_STYLES[caseType];
                                const active = selectedScenario?.scenario.id === sc.id;
                                return (
                                  <button
                                    key={sc.id}
                                    type="button"
                                    onClick={() => setSelectedNodeId(sc.id)}
                                    className={`relative w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                                      active
                                        ? "bg-blue-950/70 border-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.22)]"
                                        : `bg-slate-900/50 ${st.border}`
                                    }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`absolute -left-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full ${st.dot}`}
                                    />
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono border ${st.badge}`}
                                      >
                                        {st.label}
                                      </span>
                                      <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                                        <span>Est. Conf: {sc.confidencePct}%</span>
                                        <span className="text-slate-300">
                                          Viability {sc.viabilityScore}
                                        </span>
                                      </div>
                                    </div>
                                    <p className="text-xs text-slate-200 mt-1.5 line-clamp-2 leading-relaxed">
                                      {sc.expectedOutcome}
                                    </p>
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scenario Detail Inspector */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          {selectedScenario ? (
            <motion.div
              key={selectedScenario.scenario.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {selectedScenario.evalItem.optionTitle}
                  </div>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {selectedScenario.scenario.title}
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border shrink-0 ${
                    CASE_STYLES[selectedScenario.scenario.caseType].badge
                  }`}
                >
                  ~{selectedScenario.scenario.confidencePct}% Est. Confidence
                </span>
              </div>

              {/* Uncertainty Guardrail Banner */}
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/30 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                <p className="text-[11px] text-indigo-100/90 leading-relaxed">
                  <strong>Hypothetical Estimate:</strong>{" "}
                  {selectedScenario.scenario.uncertaintyNote}
                </p>
              </div>

              {/* Expected Outcome */}
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-300 mb-1.5">
                  Expected Outcome
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {selectedScenario.scenario.expectedOutcome}
                </p>
              </div>

              {/* Resource Usage */}
              <div className="p-3.5 rounded-xl bg-slate-950/65 border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Coins className="w-4 h-4 text-cyan-300" />
                  <span>Estimated Resource Usage</span>
                </div>
                <span className="text-xs font-mono font-semibold text-white">
                  {selectedScenario.scenario.estimatedCostLabel}
                </span>
              </div>

              {/* Benefits & Disadvantages */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-400/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Potential Benefits
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {selectedScenario.scenario.potentialBenefits.map((b) => (
                      <li key={b} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-500/8 border border-amber-400/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Possible Disadvantages
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {selectedScenario.scenario.possibleDisadvantages.map((d) => (
                      <li key={d} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Risks */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-rose-300">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Scenario Risks
                </div>
                <div className="space-y-2">
                  {selectedScenario.scenario.risks.map((r) => (
                    <div
                      key={r.label}
                      className="p-2.5 rounded-xl bg-slate-950/60 border border-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-200">{r.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono uppercase ${
                            r.severity === "high"
                              ? "bg-rose-500/20 text-rose-300"
                              : r.severity === "medium"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-emerald-500/20 text-emerald-300"
                          }`}
                        >
                          {r.severity} · ~{r.probability}%
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            r.severity === "high"
                              ? "bg-rose-400"
                              : r.severity === "medium"
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                          }`}
                          style={{ width: `${r.probability}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stated Assumptions */}
              <div className="space-y-2 pt-1 border-t border-white/10">
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-violet-300">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Key Assumptions Underlying This Branch
                </div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {selectedScenario.scenario.assumptions.map((a) => (
                    <li key={a} className="flex items-start gap-2">
                      <span className="text-violet-400 font-mono">→</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
              Select any scenario node on the decision tree to inspect its details.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
