"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  GitBranch,
  Layers,
  Pause,
  Play,
  Radar,
  ScanEye,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";

interface LandingSectionProps {
  onStartSimulate: () => void;
  onExploreDemo: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Define your decision",
    desc: "Frame the real-life choice, constraints, budget ceiling, and risk posture.",
  },
  {
    step: "02",
    title: "Explore available choices",
    desc: "Compare 2 to 4 concrete paths side-by-side without committing prematurely.",
  },
  {
    step: "03",
    title: "Simulate possible outcomes",
    desc: "Inspect Best-Case, Most-Likely, and Worst-Case futures with stated assumptions.",
  },
  {
    step: "04",
    title: "Discover hidden risks",
    desc: "Uncover blindspots, unpriced dependencies, and second-order Butterfly cascades.",
  },
  {
    step: "05",
    title: "Make an informed decision",
    desc: "Select the option aligned with your true priorities—not blind averages.",
  },
];

const FEATURES = [
  {
    icon: <GitBranch className="w-5 h-5 text-cyan-300" />,
    title: "Multi-Scenario Simulation",
    desc: "Generates Best, Most-Likely, and Worst-Case branches for every option with confidence ranges and uncertainty labels.",
    accent: "from-cyan-500/20 to-blue-500/10 border-cyan-400/25",
  },
  {
    icon: <ShieldAlert className="w-5 h-5 text-rose-300" />,
    title: "Risk Detection",
    desc: "Quantifies downside exposure, fixed-cost traps, and operational bottlenecks before you commit real capital.",
    accent: "from-rose-500/20 to-violet-500/10 border-rose-400/25",
  },
  {
    icon: <Radar className="w-5 h-5 text-blue-300" />,
    title: "Decision Comparison",
    desc: "Transparent priority-weighted scoring with interactive bar & radar charts showing exact trade-offs.",
    accent: "from-blue-500/20 to-indigo-500/10 border-blue-400/25",
  },
  {
    icon: <Layers className="w-5 h-5 text-violet-300" />,
    title: "What-If & Butterfly Lab",
    desc: "Stress-test budget cuts, doubled demand, or lost vendors and trace cascading causal ripples live.",
    accent: "from-violet-500/20 to-fuchsia-500/10 border-violet-400/25",
  },
  {
    icon: <ScanEye className="w-5 h-5 text-emerald-300" />,
    title: "Blindspot Discovery",
    desc: "Surfaces hidden costs, fragile assumptions, and overlooked alternatives you might be missing.",
    accent: "from-emerald-500/20 to-cyan-500/10 border-emerald-400/25",
  },
];

export function LandingSection({
  onStartSimulate,
  onExploreDemo,
}: LandingSectionProps) {
  const [motionPaused, setMotionPaused] = useState(false);

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Background Animated Branching Decision-Tree SVG */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-60"
        >
          <svg
            viewBox="0 0 1200 620"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="branchCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="branchViolet" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.45" />
              </linearGradient>
            </defs>

            {/* Branching Paths */}
            {[
              "M 120 310 C 320 310, 380 150, 620 150 C 800 150, 920 90, 1120 90",
              "M 120 310 C 320 310, 400 310, 640 310 C 820 310, 940 260, 1120 260",
              "M 120 310 C 320 310, 390 470, 630 470 C 820 470, 940 520, 1120 520",
              "M 620 150 C 780 150, 880 200, 1080 200",
              "M 640 310 C 800 310, 900 385, 1100 385",
            ].map((d, idx) => (
              <motion.path
                key={d}
                d={d}
                fill="none"
                stroke={idx % 2 === 0 ? "url(#branchCyan)" : "url(#branchViolet)"}
                strokeWidth={idx < 3 ? 2 : 1.4}
                strokeDasharray={idx >= 3 ? "6 6" : undefined}
                initial={{ pathLength: 0.25, opacity: 0.35 }}
                animate={
                  motionPaused
                    ? { pathLength: 1, opacity: 0.5 }
                    : { pathLength: [0.35, 1, 0.35], opacity: [0.3, 0.85, 0.3] }
                }
                transition={{
                  duration: 7 + idx * 1.3,
                  repeat: motionPaused ? 0 : Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}

            {/* Glowing Nodes */}
            {[
              { cx: 120, cy: 310, r: 7, color: "#22d3ee" },
              { cx: 620, cy: 150, r: 6, color: "#3b82f6" },
              { cx: 640, cy: 310, r: 6, color: "#22d3ee" },
              { cx: 630, cy: 470, r: 6, color: "#8b5cf6" },
              { cx: 1120, cy: 90, r: 5, color: "#34d399" },
              { cx: 1080, cy: 200, r: 5, color: "#3b82f6" },
              { cx: 1120, cy: 260, r: 5, color: "#22d3ee" },
              { cx: 1100, cy: 385, r: 5, color: "#f59e0b" },
              { cx: 1120, cy: 520, r: 5, color: "#f43f5e" },
            ].map((n, i) => (
              <g key={i}>
                <circle cx={n.cx} cy={n.cy} r={n.r * 2.5} fill={n.color} opacity="0.14" />
                <circle cx={n.cx} cy={n.cy} r={n.r} fill={n.color} opacity="0.85" />
              </g>
            ))}
          </svg>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-xs font-mono tracking-wide">
              <Zap className="w-3.5 h-3.5 text-cyan-300" />
              <span>See Beyond the Obvious. Decide With Clarity.</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              Every Decision Creates a{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                Different Future.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              BLINDSPOT is a decision intelligence laboratory that lets you test
              choices across Best, Most-Likely, and Worst-Case futures—exposing
              hidden costs, fragile assumptions, and Butterfly Effect ripples
              before you commit.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStartSimulate}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-[0_0_30px_rgba(59,130,246,0.45)] transition-all cursor-pointer"
              >
                <span>Simulate a Decision</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreDemo}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold glass-panel hover:border-cyan-400/50 text-cyan-200 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-cyan-300" />
                <span>Explore Demo</span>
              </button>

              <button
                type="button"
                onClick={() => setMotionPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 border border-white/10 bg-slate-900/50 cursor-pointer"
                aria-label={motionPaused ? "Play background tree animation" : "Pause background tree animation"}
              >
                {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{motionPaused ? "Resume motion" : "Pause motion"}</span>
              </button>
            </div>

            {/* 5 Core Diagnostic Questions */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-4">
              {[
                "What could go right?",
                "What could go wrong?",
                "What are the hidden risks?",
                "What opportunities are missed?",
                "What if conditions shift?",
              ].map((q) => (
                <div
                  key={q}
                  className="px-3 py-2 rounded-xl bg-slate-900/55 border border-white/10 text-xs text-slate-300 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span>{q}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 relative">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                    Simulation Preview · Live Case
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    College Event Budget Allocation
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-violet-500/20 text-violet-200 border border-violet-400/30">
                  3 Branches · 9 Futures
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    label: "Option A · Decorations-Focused",
                    fit: 58,
                    risk: "High Sunk Cost",
                    color: "bg-rose-400",
                    bar: "w-[58%]",
                  },
                  {
                    label: "Option B · Publicity-Focused",
                    fit: 76,
                    risk: "Ops Strain Risk",
                    color: "bg-cyan-400",
                    bar: "w-[76%]",
                  },
                  {
                    label: "Option C · Balanced + 10% Buffer",
                    fit: 84,
                    risk: "Resilient Fit",
                    color: "bg-emerald-400",
                    bar: "w-[84%]",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="p-3 rounded-xl bg-slate-950/60 border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-100">{row.label}</span>
                      <span className="font-mono text-cyan-300">{row.fit}/100</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${row.color} ${row.bar}`} />
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">{row.risk}</div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                  <ScanEye className="w-4 h-4 text-amber-300" />
                  Blindspot Detected
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  &ldquo;What if student participation is lower than expected while 65% of funds are locked into custom decor?&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={onExploreDemo}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors cursor-pointer"
              >
                Launch Full Interactive Demo →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-cyan-300">
              Methodology
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              How BLINDSPOT Works
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Structured causal modeling instead of gut instinct—every estimate clearly labels its assumptions.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="glass-panel glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <span className="text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-1 rounded-lg w-fit">
                STEP {item.step}
              </span>
              <div>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 pb-24 border-t border-white/10">
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-violet-300">
            Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Built Like a Decision Intelligence Laboratory
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={`rounded-2xl p-6 bg-gradient-to-br ${f.accent} border backdrop-blur-xl glass-card-hover`}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">{f.desc}</p>
            </div>
          ))}

          {/* Signature Butterfly Effect Feature Callout */}
          <div className="rounded-2xl p-6 bg-gradient-to-br from-cyan-500/15 via-blue-600/15 to-violet-600/20 border border-cyan-400/35 backdrop-blur-xl glass-card-hover flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-400/15 text-cyan-200 text-[11px] font-mono mb-3">
                <Sparkles className="w-3 h-3" /> Signature Feature
              </div>
              <h3 className="text-lg font-semibold text-white">The Butterfly Effect</h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Cut budget by 30% or double turnout—and trace the multi-step domino chain separating structural facts from uncertain assumptions.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreDemo}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              Try Butterfly Simulation <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
