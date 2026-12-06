"use client";

import React from "react";
import { Cpu, Edit3, GitBranch, Layers, Radar, ScanEye } from "lucide-react";
import { SimulationResult } from "@/types/blindspot";
import { LabTab } from "./Navbar";

interface SimulationBannerProps {
  simulation: SimulationResult;
  activeTab: LabTab;
  onSelectTab: (tab: LabTab) => void;
}

export function SimulationBanner({
  simulation,
  activeTab,
  onSelectTab,
}: SimulationBannerProps) {
  const topOption = simulation.evaluations.find(
    (e) => e.optionId === simulation.topAlignedOptionId
  );

  const subTabs: { id: LabTab; label: string; icon: React.ReactNode }[] = [
    { id: "tree", label: "Decision Tree", icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: "blindspots", label: "What You Might Be Missing", icon: <ScanEye className="w-3.5 h-3.5" /> },
    { id: "compare", label: "Comparison & Charts", icon: <Radar className="w-3.5 h-3.5" /> },
    { id: "whatif", label: "What-If & Butterfly Lab", icon: <Layers className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="border-b border-white/10 bg-slate-950/65 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/12 border border-cyan-400/30 text-[11px] font-mono text-cyan-200">
            <Cpu className="w-3.5 h-3.5" />
            {simulation.engineMode === "ai-augmented"
              ? "AI-Augmented + Causal Engine"
              : "Causal & Weighted Engine"}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
            {simulation.input.title}
          </span>
          {topOption && (
            <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 rounded-full">
              Leading Fit: {topOption.optionTitle.replace(/^Option [A-Z]:\s*/i, "")} (
              {topOption.overallSuitabilityScore}/100)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {subTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === t.id
                  ? "bg-blue-600/30 border-cyan-400/55 text-white"
                  : "bg-slate-900/60 border-white/10 text-slate-300 hover:text-white"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => onSelectTab("workspace")}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900/60 hover:bg-slate-800 text-slate-300 border border-white/10 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Inputs
          </button>
        </div>
      </div>
    </div>
  );
}
