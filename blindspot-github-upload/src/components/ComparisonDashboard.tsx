"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, Calculator, ChevronDown, ChevronUp, Info, Radar as RadarIcon } from "lucide-react";
import { SimulationResult } from "@/types/blindspot";

interface ComparisonDashboardProps {
  simulation: SimulationResult;
}

const SERIES_COLORS = ["#22d3ee", "#8b5cf6", "#34d399", "#f59e0b"];

function shortLabel(title: string): string {
  const cleaned = title.replace(/^Option [A-Z]:\s*/i, "");
  return cleaned.length > 20 ? `${cleaned.slice(0, 19)}…` : cleaned;
}

export function ComparisonDashboard({ simulation }: ComparisonDashboardProps) {
  const [showFormula, setShowFormula] = useState(true);

  const baselineMap = useMemo(
    () => Object.fromEntries(simulation.baselineEvaluations.map((b) => [b.optionId, b])),
    [simulation.baselineEvaluations]
  );

  const hasWhatIf =
    simulation.whatIf.budgetDeltaPct !== 0 ||
    simulation.whatIf.demandMultiplier !== 1 ||
    simulation.whatIf.timelineDeltaPct !== 0 ||
    simulation.whatIf.resourceUnavailable;

  const barData = useMemo(
    () =>
      simulation.evaluations.map((ev) => ({
        name: shortLabel(ev.optionTitle),
        fullName: ev.optionTitle,
        Suitability: ev.overallSuitabilityScore,
        "Priority Fit": ev.priorityAlignment,
        Benefits: ev.potentialBenefitScore,
        Efficiency: ev.resourceEfficiency,
        Risk: ev.riskScore,
      })),
    [simulation.evaluations]
  );

  const radarData = useMemo(() => {
    const axes = [
      { key: "Priority Fit", get: (e: (typeof simulation.evaluations)[number]) => e.priorityAlignment },
      { key: "Potential Benefit", get: (e: (typeof simulation.evaluations)[number]) => e.potentialBenefitScore },
      { key: "Efficiency", get: (e: (typeof simulation.evaluations)[number]) => e.resourceEfficiency },
      { key: "Safety Margin", get: (e: (typeof simulation.evaluations)[number]) => Math.max(0, 100 - e.riskScore) },
      { key: "Adaptability", get: (e: (typeof simulation.evaluations)[number]) => e.adaptabilityScore },
    ];
    return axes.map((axis) => {
      const row: Record<string, string | number> = { metric: axis.key };
      simulation.evaluations.forEach((ev, idx) => {
        row[`opt_${idx}`] = axis.get(ev);
      });
      return row;
    });
  }, [simulation]);

  const sortedByFit = useMemo(
    () =>
      [...simulation.evaluations].sort(
        (a, b) => b.overallSuitabilityScore - a.overallSuitabilityScore
      ),
    [simulation.evaluations]
  );

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-300">
            <RadarIcon className="w-3.5 h-3.5" />
            Comparison & Trade-Off Matrix
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Priority-Weighted Option Comparison
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Scored against your selected priorities and{" "}
            <span className="text-cyan-200 font-mono">{simulation.input.riskTolerance}</span> risk
            posture—not raw optimism.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFormula((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800 text-cyan-200 border border-cyan-400/30 cursor-pointer self-start md:self-auto"
        >
          <Calculator className="w-4 h-4" />
          <span>{showFormula ? "Hide Scoring Transparency" : "Show Scoring Transparency"}</span>
          {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Methodology Note */}
      <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-400/25 flex items-start gap-2.5 text-xs text-blue-100/90">
        <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
        <span>{simulation.methodologyNote}</span>
      </div>

      {/* Side-by-Side Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sortedByFit.map((ev, rank) => {
          const base = baselineMap[ev.optionId];
          const delta = base ? ev.overallSuitabilityScore - base.overallSuitabilityScore : 0;
          const isLeader = rank === 0;

          return (
            <div
              key={ev.optionId}
              className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 border ${
                isLeader
                  ? "border-cyan-400/55 shadow-[0_0_32px_rgba(34,211,238,0.18)]"
                  : "border-white/12"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                      isLeader
                        ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                        : "bg-slate-800 text-slate-300 border border-white/10"
                    }`}
                  >
                    {isLeader ? "Top Priority Fit" : `Rank #${rank + 1}`}
                  </span>
                  {isLeader && <Award className="w-4 h-4 text-cyan-300" />}
                </div>

                <h3 className="text-sm font-bold text-white leading-snug">{ev.optionTitle}</h3>

                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold font-mono text-white">
                    {ev.overallSuitabilityScore}
                  </span>
                  <span className="text-xs font-mono text-slate-400">/ 100 suitability</span>
                  {hasWhatIf && delta !== 0 && (
                    <span
                      className={`ml-auto text-xs font-mono px-2 py-0.5 rounded-md ${
                        delta > 0
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta} vs base
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{ev.tradeoffSummary}</p>
              </div>

              {/* Core Metrics */}
              <div className="space-y-2 pt-3 border-t border-white/10 text-xs">
                {[
                  { label: "Priority Alignment", val: `${ev.priorityAlignment}%`, color: "text-cyan-300" },
                  { label: "Potential Benefits", val: `${ev.potentialBenefitScore}/100`, color: "text-emerald-300" },
                  { label: "Resource Efficiency", val: `${ev.resourceEfficiency}/100`, color: "text-blue-300" },
                  { label: "Est. Cost Load", val: `${ev.estimatedCostPct}%`, color: ev.estimatedCostPct > 100 ? "text-rose-300" : "text-slate-200" },
                  {
                    label: "Risk Exposure",
                    val: `${ev.riskScore}/100`,
                    color: ev.riskScore >= 60 ? "text-rose-300" : ev.riskScore >= 40 ? "text-amber-300" : "text-emerald-300",
                  },
                ].map((m) => (
                  <div key={m.label} className="flex items-center justify-between">
                    <span className="text-slate-400">{m.label}</span>
                    <span className={`font-mono font-semibold ${m.color}`}>{m.val}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Transparent Priority Weight Breakdown */}
      {showFormula && (
        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Transparent Priority Weight Breakdown
              </h3>
              <p className="text-xs text-slate-400">
                Shows how each user priority contributes to every option&apos;s Priority Alignment score.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono">
                  <th className="py-2.5 pr-4">Option</th>
                  {simulation.evaluations[0]?.priorityBreakdown.map((pb) => (
                    <th key={pb.priorityId} className="py-2.5 px-3">
                      {pb.priorityLabel}{" "}
                      <span className="text-cyan-300">({pb.weightPct}%)</span>
                    </th>
                  ))}
                  <th className="py-2.5 pl-3 text-right">Priority Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {simulation.evaluations.map((ev) => (
                  <tr key={ev.optionId} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-medium text-white">{ev.optionTitle}</td>
                    {ev.priorityBreakdown.map((pb) => (
                      <td key={pb.priorityId} className="py-3 px-3 font-mono text-slate-300">
                        {pb.score}/100{" "}
                        <span className="text-slate-500 text-[10px]">(+{pb.contribution})</span>
                      </td>
                    ))}
                    <td className="py-3 pl-3 text-right font-mono font-bold text-cyan-300">
                      {ev.priorityAlignment}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Multi-Metric Option Comparison
            </h3>
            <p className="text-xs text-slate-400">
              Hover bars to inspect Suitability, Priority Fit, Benefits, Efficiency, and Risk.
            </p>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 12, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(148,163,184,0.2)" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(148,163,184,0.2)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(9, 14, 32, 0.95)",
                    border: "1px solid rgba(56, 189, 248, 0.35)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Suitability" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Priority Fit" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Benefits" fill="#34d399" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Risk" fill="#fb7185" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Decision Shape Radar
            </h3>
            <p className="text-xs text-slate-400">
              Visualizes balance vs concentration across 5 strategic dimensions.
            </p>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="70%">
                <PolarGrid stroke="rgba(148,163,184,0.18)" />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: "#64748b", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(9, 14, 32, 0.95)",
                    border: "1px solid rgba(139, 92, 246, 0.35)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                {simulation.evaluations.map((ev, idx) => (
                  <Radar
                    key={ev.optionId}
                    name={shortLabel(ev.optionTitle)}
                    dataKey={`opt_${idx}`}
                    stroke={SERIES_COLORS[idx % SERIES_COLORS.length]}
                    fill={SERIES_COLORS[idx % SERIES_COLORS.length]}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
