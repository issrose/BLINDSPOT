"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  GitMerge,
  Layers,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { ButterflyNode, SimulationResult, WhatIfModifiers } from "@/types/blindspot";
import { DEFAULT_WHAT_IF } from "@/lib/presets";

interface WhatIfButterflyLabProps {
  simulation: SimulationResult;
  whatIf: WhatIfModifiers;
  onChangeWhatIf: (next: WhatIfModifiers) => void;
}

const PRESET_SCENARIOS: { label: string; patch: Partial<WhatIfModifiers> }[] = [
  {
    label: "Budget cut by 30%",
    patch: {
      budgetDeltaPct: -30,
      demandMultiplier: 1.0,
      timelineDeltaPct: 0,
      resourceUnavailable: false,
    },
  },
  {
    label: "Budget cut by 20%",
    patch: {
      budgetDeltaPct: -20,
      demandMultiplier: 1.0,
      timelineDeltaPct: 0,
      resourceUnavailable: false,
    },
  },
  {
    label: "Participation doubles (2x)",
    patch: {
      budgetDeltaPct: 0,
      demandMultiplier: 2.0,
      timelineDeltaPct: 0,
      resourceUnavailable: false,
    },
  },
  {
    label: "Deadline shortened 40%",
    patch: {
      budgetDeltaPct: 0,
      demandMultiplier: 1.0,
      timelineDeltaPct: -40,
      resourceUnavailable: false,
    },
  },
  {
    label: "Key resource offline",
    patch: {
      budgetDeltaPct: 0,
      demandMultiplier: 1.0,
      timelineDeltaPct: 0,
      resourceUnavailable: true,
    },
  },
];

function relationBadge(type: ButterflyNode["relationType"]) {
  if (type === "trigger") {
    return {
      text: "What-If Perturbation",
      cls: "bg-blue-500/20 text-blue-200 border-blue-400/40",
    };
  }
  if (type === "structural") {
    return {
      text: "Known Structural Link",
      cls: "bg-cyan-500/20 text-cyan-200 border-cyan-400/45",
    };
  }
  return {
    text: "Uncertain Assumption",
    cls: "bg-violet-500/20 text-violet-200 border-violet-400/45 border-dashed",
  };
}

export function WhatIfButterflyLab({
  simulation,
  whatIf,
  onChangeWhatIf,
}: WhatIfButterflyLabProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    simulation.evaluations[0]?.optionId ?? ""
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>("n0");

  const activeCascade = useMemo(
    () =>
      simulation.butterflies.find((b) => b.optionId === selectedOptionId) ??
      simulation.butterflies[0],
    [selectedOptionId, simulation.butterflies]
  );

  const baselineMap = useMemo(
    () => Object.fromEntries(simulation.baselineEvaluations.map((e) => [e.optionId, e])),
    [simulation.baselineEvaluations]
  );

  const stages = useMemo(() => {
    if (!activeCascade) return [[], [], [], []] as ButterflyNode[][];
    return [0, 1, 2, 3].map((st) =>
      activeCascade.nodes.filter((n) => n.stage === st)
    );
  }, [activeCascade]);

  const selectedNode = useMemo(
    () =>
      activeCascade?.nodes.find((n) => n.id === selectedNodeId) ??
      activeCascade?.nodes[0],
    [activeCascade, selectedNodeId]
  );

  const incomingEdge = useMemo(
    () => activeCascade?.edges.find((e) => e.to === selectedNode?.id),
    [activeCascade, selectedNode]
  );

  const isModified =
    whatIf.budgetDeltaPct !== 0 ||
    whatIf.demandMultiplier !== 1 ||
    whatIf.timelineDeltaPct !== 0 ||
    whatIf.resourceUnavailable;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-xs font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Signature Feature · What-If & Butterfly Effect Lab
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
            Stress-Test Conditions & Trace Causal Ripples
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Shift one constraint and watch how it cascades across connected outcomes—separating{" "}
            <span className="text-cyan-300 font-medium">known structural relationships</span> from{" "}
            <span className="text-violet-300 font-medium">uncertain assumptions</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeWhatIf(DEFAULT_WHAT_IF)}
          disabled={!isModified}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-white/10 cursor-pointer self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Baseline
        </button>
      </div>

      {/* Quick Stress Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono uppercase text-slate-400 mr-1">
          One-Click Shocks:
        </span>
        {PRESET_SCENARIOS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onChangeWhatIf({ ...DEFAULT_WHAT_IF, ...preset.patch })}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-cyan-500/15 text-slate-200 hover:text-cyan-100 border border-white/12 hover:border-cyan-400/45 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Main Split: What-If Sliders + Butterfly Effect Visualizer */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-4 glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
            <Activity className="w-4 h-4" />
            Condition Modifiers
          </div>

          {/* Budget Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-200 font-medium">Budget Shift</span>
              <span
                className={`font-mono font-semibold ${
                  whatIf.budgetDeltaPct < 0
                    ? "text-rose-300"
                    : whatIf.budgetDeltaPct > 0
                      ? "text-emerald-300"
                      : "text-slate-400"
                }`}
              >
                {whatIf.budgetDeltaPct > 0 ? `+${whatIf.budgetDeltaPct}%` : `${whatIf.budgetDeltaPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={5}
              value={whatIf.budgetDeltaPct}
              onChange={(e) =>
                onChangeWhatIf({ ...whatIf, budgetDeltaPct: Number(e.target.value) })
              }
              className="w-full lab-slider"
              aria-label="Budget shift percentage"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>-50% cut</span>
              <span>Baseline</span>
              <span>+50% boost</span>
            </div>
          </div>

          {/* Participation / Demand Multiplier */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-200 font-medium">Participation / Demand</span>
              <span
                className={`font-mono font-semibold ${
                  whatIf.demandMultiplier > 1
                    ? "text-cyan-300"
                    : whatIf.demandMultiplier < 1
                      ? "text-amber-300"
                      : "text-slate-400"
                }`}
              >
                {whatIf.demandMultiplier.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={whatIf.demandMultiplier}
              onChange={(e) =>
                onChangeWhatIf({ ...whatIf, demandMultiplier: Number(e.target.value) })
              }
              className="w-full lab-slider"
              aria-label="Participation or demand multiplier"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>0.5x drop</span>
              <span>1.0x</span>
              <span>2.5x surge</span>
            </div>
          </div>

          {/* Timeline Shift */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-200 font-medium">Deadline / Timeline Shift</span>
              <span
                className={`font-mono font-semibold ${
                  whatIf.timelineDeltaPct < 0
                    ? "text-rose-300"
                    : whatIf.timelineDeltaPct > 0
                      ? "text-emerald-300"
                      : "text-slate-400"
                }`}
              >
                {whatIf.timelineDeltaPct > 0
                  ? `+${whatIf.timelineDeltaPct}%`
                  : `${whatIf.timelineDeltaPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={10}
              value={whatIf.timelineDeltaPct}
              onChange={(e) =>
                onChangeWhatIf({ ...whatIf, timelineDeltaPct: Number(e.target.value) })
              }
              className="w-full lab-slider"
              aria-label="Timeline shift percentage"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>-50% rushed</span>
              <span>Baseline</span>
              <span>+50% runway</span>
            </div>
          </div>

          {/* Critical Resource Unavailable */}
          <div className="p-3.5 rounded-xl bg-slate-950/65 border border-white/10 space-y-2.5">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-xs font-medium text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-300" />
                Key Resource Unavailable
              </span>
              <input
                type="checkbox"
                checked={whatIf.resourceUnavailable}
                onChange={(e) =>
                  onChangeWhatIf({ ...whatIf, resourceUnavailable: e.target.checked })
                }
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>
            <input
              type="text"
              value={whatIf.unavailableResourceLabel}
              onChange={(e) =>
                onChangeWhatIf({
                  ...whatIf,
                  unavailableResourceLabel: e.target.value,
                })
              }
              placeholder="e.g., Main stage vendor / auditorium"
              className="w-full rounded-lg bg-slate-900 border border-white/10 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Right: Butterfly Effect Visualizer */}
        <div className="lg:col-span-8 glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-violet-300">
                <GitMerge className="w-4 h-4" />
                The Butterfly Effect · Causal Chain
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                {activeCascade?.triggerSummary}
              </h3>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-cyan-200">
                <span className="w-4 h-0.5 bg-cyan-400 inline-block" />
                Structural Link
              </span>
              <span className="inline-flex items-center gap-1.5 text-violet-200">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-violet-400 inline-block" />
                Assumption
              </span>
            </div>
          </div>

          {/* Option Selector Tabs */}
          <div className="flex flex-wrap gap-2">
            {simulation.butterflies.map((b) => (
              <button
                key={b.optionId}
                type="button"
                onClick={() => {
                  setSelectedOptionId(b.optionId);
                  setSelectedNodeId("n0");
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                  activeCascade?.optionId === b.optionId
                    ? "bg-blue-600/30 border-cyan-400/60 text-white"
                    : "bg-slate-900/60 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {b.optionTitle}
              </button>
            ))}
          </div>

          {/* 4-Stage Butterfly Cascade Graph */}
          {activeCascade && (
            <div className="grid sm:grid-cols-4 gap-3 items-stretch">
              {stages.map((stageNodes, stageIdx) => (
                <div key={stageIdx} className="flex flex-col justify-center gap-3 relative">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 text-center">
                    {stageIdx === 0
                      ? "1. Trigger"
                      : stageIdx === 1
                        ? "2. Immediate Shift"
                        : stageIdx === 2
                          ? "3. Ripple Effects"
                          : "4. Outcome"}
                  </div>

                  {stageNodes.map((node) => {
                    const badge = relationBadge(node.relationType);
                    const isSelected = selectedNode?.id === node.id;

                    return (
                      <motion.button
                        key={node.id}
                        type="button"
                        layout
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                          isSelected
                            ? "bg-blue-950/75 border-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.22)]"
                            : node.relationType === "assumption"
                              ? "bg-slate-950/70 border-dashed border-violet-400/40 hover:border-violet-300"
                              : "bg-slate-950/75 border-cyan-400/30 hover:border-cyan-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${badge.cls}`}
                          >
                            {badge.text}
                          </span>
                          {node.deltaLabel && (
                            <span className="text-[10px] font-mono text-cyan-300">
                              {node.deltaLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-white leading-snug">
                          {node.label}
                        </div>
                      </motion.button>
                    );
                  })}

                  {stageIdx < 3 && (
                    <div className="hidden sm:flex justify-center text-cyan-400/50 -mb-2">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Selected Node Detail + Verdict */}
          {selectedNode && activeCascade && (
            <div className="grid sm:grid-cols-12 gap-3 pt-2 border-t border-white/10">
              <div className="sm:col-span-7 p-3.5 rounded-xl bg-slate-950/70 border border-white/10 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase text-cyan-300">
                    Selected Causal Node
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {selectedNode.relationType === "structural"
                      ? "Direct constraint/arithmetic propagation"
                      : selectedNode.relationType === "assumption"
                        ? "Behavioral hypothesis (verify with data)"
                        : "Initial condition shift"}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white">{selectedNode.label}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedNode.detail}</p>
                {incomingEdge && (
                  <p className="text-[11px] text-violet-300 font-mono pt-1">
                    Causal link: {incomingEdge.explanation}
                  </p>
                )}
              </div>

              <div className="sm:col-span-5 p-3.5 rounded-xl bg-gradient-to-br from-blue-500/12 to-violet-500/12 border border-blue-400/30 flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Layers className="w-4 h-4 text-cyan-300" />
                  Cascade Verdict
                </div>
                <p className="text-xs text-slate-200 leading-relaxed mt-1">
                  {activeCascade.summaryVerdict}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live What-If Comparison Matrix */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Zap className="w-4 h-4 text-cyan-300" />
          Live Baseline vs. What-If Impact Matrix
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {simulation.evaluations.map((ev) => {
            const base = baselineMap[ev.optionId];
            const suitDelta = base ? ev.overallSuitabilityScore - base.overallSuitabilityScore : 0;
            const riskDelta = base ? ev.riskScore - base.riskScore : 0;

            return (
              <div
                key={ev.optionId}
                className="p-3.5 rounded-xl bg-slate-950/65 border border-white/10 space-y-2"
              >
                <div className="text-xs font-semibold text-white line-clamp-1">
                  {ev.optionTitle}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Suitability</span>
                  <div className="font-mono">
                    <strong className="text-white">{ev.overallSuitabilityScore}</strong>
                    {suitDelta !== 0 && (
                      <span
                        className={`ml-1.5 ${
                          suitDelta > 0 ? "text-emerald-300" : "text-rose-300"
                        }`}
                      >
                        ({suitDelta > 0 ? `+${suitDelta}` : suitDelta})
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Risk Exposure</span>
                  <div className="font-mono">
                    <strong className="text-white">{ev.riskScore}</strong>
                    {riskDelta !== 0 && (
                      <span
                        className={`ml-1.5 ${
                          riskDelta > 0 ? "text-rose-300" : "text-emerald-300"
                        }`}
                      >
                        ({riskDelta > 0 ? `+${riskDelta}` : riskDelta})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
