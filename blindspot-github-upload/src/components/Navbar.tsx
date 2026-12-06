"use client";

import React, { useState } from "react";
import {
  Activity,
  GitBranch,
  History,
  Layers,
  Menu,
  Radar,
  ScanEye,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

export type LabTab =
  | "overview"
  | "workspace"
  | "tree"
  | "blindspots"
  | "compare"
  | "whatif";

interface NavbarProps {
  activeTab: LabTab;
  hasSimulation: boolean;
  historyCount: number;
  whatIfActive: boolean;
  onSelectTab: (tab: LabTab) => void;
  onRunDemo: () => void;
  onOpenHistory: () => void;
}

export function Navbar({
  activeTab,
  hasSimulation,
  historyCount,
  whatIfActive,
  onSelectTab,
  onRunDemo,
  onOpenHistory,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    id: LabTab;
    label: string;
    icon: React.ReactNode;
    requiresSim?: boolean;
    badge?: string;
  }[] = [
    { id: "overview", label: "Overview", icon: <Activity className="w-4 h-4" /> },
    { id: "workspace", label: "Simulator", icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: "tree", label: "Decision Tree", icon: <GitBranch className="w-4 h-4" />, requiresSim: true },
    {
      id: "blindspots",
      label: "Blindspots",
      icon: <ScanEye className="w-4 h-4" />,
      requiresSim: true,
    },
    {
      id: "compare",
      label: "Compare",
      icon: <Radar className="w-4 h-4" />,
      requiresSim: true,
    },
    {
      id: "whatif",
      label: "What-If & Butterfly",
      icon: <Layers className="w-4 h-4" />,
      requiresSim: true,
      badge: whatIfActive ? "LIVE" : undefined,
    },
  ];

  const handleNav = (id: LabTab, disabled?: boolean) => {
    if (disabled) return;
    onSelectTab(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050814]/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab("overview")}
          className="flex items-center gap-2.5 group text-left cursor-pointer"
        >
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400/20 via-blue-500/20 to-violet-500/30 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.28)] group-hover:shadow-[0_0_28px_rgba(34,211,238,0.5)] transition-shadow">
            <ScanEye className="w-5 h-5 text-cyan-300" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-[0.18em] text-white">
              BLINDSPOT
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300/80 hidden sm:block">
              Decision Intelligence Lab
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-white/10">
          {navItems.map((item) => {
            const disabled = Boolean(item.requiresSim && !hasSimulation);
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => handleNav(item.id, disabled)}
                title={disabled ? "Run a simulation or explore demo first" : item.label}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? "bg-gradient-to-r from-blue-600/80 to-violet-600/80 text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-white/15"
                    : disabled
                      ? "text-slate-600 cursor-not-allowed"
                      : "text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && !disabled && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[9px] font-mono rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/40">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800/80 text-slate-200 border border-white/10 transition-colors cursor-pointer"
            title="View saved simulation history"
          >
            <History className="w-3.5 h-3.5 text-violet-300" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-violet-500/25 text-violet-200 font-mono text-[10px]">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onRunDemo}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Explore Demo</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl bg-slate-900/80 border border-white/10 text-slate-200 cursor-pointer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#070c1c]/95 backdrop-blur-xl px-4 py-3 space-y-1.5">
          {navItems.map((item) => {
            const disabled = Boolean(item.requiresSim && !hasSimulation);
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => handleNav(item.id, disabled)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-blue-600/30 text-white border border-blue-400/30"
                    : disabled
                      ? "text-slate-600 cursor-not-allowed"
                      : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {disabled && <span className="text-[10px] font-mono text-slate-600">Run first</span>}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRunDemo();
            }}
            className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950"
          >
            <Sparkles className="w-4 h-4" />
            Explore Demo (College Event Budget)
          </button>
        </div>
      )}
    </header>
  );
}
