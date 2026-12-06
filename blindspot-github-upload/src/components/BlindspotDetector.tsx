"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  Clock,
  DollarSign,
  HelpCircle,
  Lightbulb,
  Link2,
  ScanEye,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BlindspotCategory, SimulationResult } from "@/types/blindspot";

interface BlindspotDetectorProps {
  simulation: SimulationResult;
}

const CATEGORY_META: Record<
  BlindspotCategory,
  { label: string; icon: React.ReactNode; badge: string; border: string }
> = {
  hidden_cost: {
    label: "Hidden Cost",
    icon: <DollarSign className="w-4 h-4 text-amber-300" />,
    badge: "bg-amber-500/15 text-amber-200 border-amber-400/35",
    border: "border-amber-400/25 hover:border-amber-400/55",
  },
  unconsidered_risk: {
    label: "Unconsidered Risk",
    icon: <AlertOctagon className="w-4 h-4 text-rose-300" />,
    badge: "bg-rose-500/15 text-rose-200 border-rose-400/35",
    border: "border-rose-400/25 hover:border-rose-400/55",
  },
  dependency: {
    label: "Dependency",
    icon: <Link2 className="w-4 h-4 text-cyan-300" />,
    badge: "bg-cyan-500/15 text-cyan-200 border-cyan-400/35",
    border: "border-cyan-400/25 hover:border-cyan-400/55",
  },
  uncertain_assumption: {
    label: "Uncertain Assumption",
    icon: <HelpCircle className="w-4 h-4 text-violet-300" />,
    badge: "bg-violet-500/15 text-violet-200 border-violet-400/35",
    border: "border-violet-400/25 hover:border-violet-400/55",
  },
  alternative_solution: {
    label: "Alternative Solution",
    icon: <Lightbulb className="w-4 h-4 text-emerald-300" />,
    badge: "bg-emerald-500/15 text-emerald-200 border-emerald-400/35",
    border: "border-emerald-400/25 hover:border-emerald-400/55",
  },
  long_term_consequence: {
    label: "Long-Term Consequence",
    icon: <Clock className="w-4 h-4 text-blue-300" />,
    badge: "bg-blue-500/15 text-blue-200 border-blue-400/35",
    border: "border-blue-400/25 hover:border-blue-400/55",
  },
};

export function BlindspotDetector({ simulation }: BlindspotDetectorProps) {
  const [activeCategory, setActiveCategory] = useState<BlindspotCategory | "all">("all");

  const optionNameById = useMemo(
    () =>
      Object.fromEntries(simulation.input.options.map((o) => [o.id, o.title])),
    [simulation.input.options]
  );

  const filtered = useMemo(() => {
    if (activeCategory === "all") return simulation.blindspots;
    return simulation.blindspots.filter((b) => b.category === activeCategory);
  }, [activeCategory, simulation.blindspots]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: simulation.blindspots.length };
    for (const b of simulation.blindspots) {
      map[b.category] = (map[b.category] ?? 0) + 1;
    }
    return map;
  }, [simulation.blindspots]);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs font-mono uppercase tracking-wider">
            <ScanEye className="w-3.5 h-3.5" />
            Signature Feature · Blindspot Detector
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
            What You Might Be Missing
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Probes hidden costs, fragile dependencies, unvalidated assumptions, and alternative paths across{" "}
            <span className="text-slate-200 font-medium">&ldquo;{simulation.input.title}&rdquo;</span>.
          </p>
        </div>

        <div className="glass-panel rounded-xl px-4 py-2.5 text-xs font-mono text-slate-300 flex items-center gap-3">
          <span>
            Detected:{" "}
            <strong className="text-cyan-300">{simulation.blindspots.length} Blindspots</strong>
          </span>
          <span className="text-white/20">|</span>
          <span>
            Critical:{" "}
            <strong className="text-rose-300">
              {simulation.blindspots.filter((b) => b.severity === "critical").length}
            </strong>
          </span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
            activeCategory === "all"
              ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-100"
              : "bg-slate-900/60 border-white/10 text-slate-300 hover:text-white"
          }`}
        >
          All Insights ({counts.all ?? 0})
        </button>

        {(Object.keys(CATEGORY_META) as BlindspotCategory[]).map((cat) => {
          const meta = CATEGORY_META[cat];
          const count = counts[cat] ?? 0;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                activeCategory === cat
                  ? "bg-blue-600/25 border-cyan-400/50 text-white"
                  : "bg-slate-900/60 border-white/10 text-slate-300 hover:text-white"
              }`}
            >
              {meta.icon}
              <span>{meta.label}</span>
              <span className="text-[10px] font-mono text-slate-400">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Insight Cards Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((item, idx) => {
          const meta = CATEGORY_META[item.category];
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.04 }}
              className={`glass-panel rounded-2xl p-5 sm:p-6 border flex flex-col justify-between gap-4 transition-all ${meta.border}`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border ${meta.badge}`}
                  >
                    {meta.icon}
                    {meta.label}
                  </span>

                  <div className="flex items-center gap-2">
                    {item.triggeredByWhatIf && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-violet-500/20 text-violet-200 border border-violet-400/35">
                        <Sparkles className="w-3 h-3" />
                        What-If Triggered
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                        item.severity === "critical"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-400/35"
                          : item.severity === "moderate"
                            ? "bg-amber-500/20 text-amber-200 border border-amber-400/35"
                            : "bg-slate-700/60 text-slate-200 border border-white/15"
                      }`}
                    >
                      {item.severity}
                    </span>
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {item.question}
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.explanation}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                {item.affectedOptionIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase text-slate-400 mr-1">
                      Affects:
                    </span>
                    {item.affectedOptionIds.map((oid) => (
                      <span
                        key={oid}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-slate-900/90 border border-white/10 text-slate-300"
                      >
                        {optionNameById[oid] ?? oid}
                      </span>
                    ))}
                  </div>
                )}

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-100/90 leading-relaxed">
                    <strong className="text-emerald-200">Mitigation Probe:</strong>{" "}
                    {item.mitigationIdea}
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
