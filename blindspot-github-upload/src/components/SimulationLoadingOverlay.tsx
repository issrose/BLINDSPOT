"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, GitBranch, Layers, ScanEye } from "lucide-react";

const STAGES = [
  { icon: Cpu, label: "Normalizing constraints & priority weights..." },
  { icon: GitBranch, label: "Branching Best, Most-Likely & Worst-Case futures..." },
  { icon: ScanEye, label: "Probing hidden costs & unconsidered blindspots..." },
  { icon: Layers, label: "Mapping Butterfly Effect causal ripple chains..." },
];

export function SimulationLoadingOverlay({ title }: { title: string }) {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStageIdx((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 260);
    return () => clearInterval(id);
  }, []);

  const CurrentIcon = STAGES[stageIdx].icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030611]/85 backdrop-blur-lg p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel rounded-2xl max-w-md w-full p-6 sm:p-7 space-y-5 border-cyan-400/35"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
            <CurrentIcon className="w-5 h-5 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-300">
              BLINDSPOT Telemetry
            </div>
            <div className="text-sm font-semibold text-white line-clamp-1">
              {title || "Simulating decision futures"}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {STAGES.map((stage, i) => {
            const done = i < stageIdx;
            const active = i === stageIdx;
            return (
              <div
                key={stage.label}
                className={`flex items-center gap-2.5 text-xs px-3 py-2 rounded-lg border transition-colors ${
                  active
                    ? "bg-cyan-500/10 border-cyan-400/40 text-cyan-100"
                    : done
                      ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-200"
                      : "bg-slate-900/40 border-white/5 text-slate-500"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    active
                      ? "bg-cyan-400 animate-ping"
                      : done
                        ? "bg-emerald-400"
                        : "bg-slate-700"
                  }`}
                />
                <span>{stage.label}</span>
              </div>
            );
          })}
        </div>

        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <motion.div
            initial={{ width: "12%" }}
            animate={{ width: `${((stageIdx + 1) / STAGES.length) * 100}%` }}
            transition={{ duration: 0.25 }}
            className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
          />
        </div>
      </motion.div>
    </div>
  );
}
