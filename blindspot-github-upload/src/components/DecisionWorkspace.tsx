"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  DollarSign,
  Plus,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { DecisionInput, PriorityItem, RiskTolerance } from "@/types/blindspot";
import { COLLEGE_EVENT_DEMO, EXTRA_PRESETS, PRIORITY_SUGGESTIONS } from "@/lib/presets";

interface DecisionWorkspaceProps {
  draft: DecisionInput;
  onChangeDraft: (next: DecisionInput) => void;
  onSubmitSimulation: (input: DecisionInput) => void;
}

export function DecisionWorkspace({
  draft,
  onChangeDraft,
  onSubmitSimulation,
}: DecisionWorkspaceProps) {
  const [newPriority, setNewPriority] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const updateField = <K extends keyof DecisionInput>(key: K, val: DecisionInput[K]) => {
    onChangeDraft({ ...draft, [key]: val });
    if (errors.length > 0) setErrors([]);
  };

  const addOption = () => {
    if (draft.options.length >= 4) return;
    const nextLetter = String.fromCharCode(65 + draft.options.length);
    onChangeDraft({
      ...draft,
      options: [
        ...draft.options,
        {
          id: `opt-${Date.now()}`,
          title: `Option ${nextLetter}: `,
          summary: "",
          focusTag: "",
        },
      ],
    });
  };

  const removeOption = (id: string) => {
    if (draft.options.length <= 2) return;
    onChangeDraft({
      ...draft,
      options: draft.options.filter((o) => o.id !== id),
    });
  };

  const updateOption = (
    id: string,
    patch: Partial<DecisionInput["options"][number]>
  ) => {
    onChangeDraft({
      ...draft,
      options: draft.options.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    });
    if (errors.length > 0) setErrors([]);
  };

  const addPriority = (labelText: string) => {
    const clean = labelText.trim();
    if (!clean) return;
    if (draft.priorities.some((p) => p.label.toLowerCase() === clean.toLowerCase())) return;
    const item: PriorityItem = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: clean,
      weight: 4,
    };
    onChangeDraft({ ...draft, priorities: [...draft.priorities, item] });
    setNewPriority("");
  };

  const removePriority = (id: string) => {
    onChangeDraft({
      ...draft,
      priorities: draft.priorities.filter((p) => p.id !== id),
    });
  };

  const updatePriorityWeight = (id: string, weight: number) => {
    onChangeDraft({
      ...draft,
      priorities: draft.priorities.map((p) => (p.id === id ? { ...p, weight } : p)),
    });
  };

  const resetBlank = () => {
    setErrors([]);
    onChangeDraft({
      id: `custom-${Date.now()}`,
      title: "",
      description: "",
      budget: undefined,
      budgetUnit: "$",
      timeConstraintDays: undefined,
      riskTolerance: "balanced",
      priorities: [
        { id: "p-1", label: "Staying within budget", weight: 4 },
        { id: "p-2", label: "Maximum participation / reach", weight: 4 },
      ],
      options: [
        { id: "opt-1", title: "", summary: "", focusTag: "" },
        { id: "opt-2", title: "", summary: "", focusTag: "" },
      ],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors: string[] = [];
    if (!draft.title.trim()) {
      validationErrors.push("Enter a clear Decision Title to frame the simulation.");
    }
    const validOptions = draft.options.filter((o) => o.title.trim().length > 0);
    if (validOptions.length < 2) {
      validationErrors.push("Provide at least 2 distinct Options with titles (maximum 4).");
    }
    if (draft.priorities.length === 0) {
      validationErrors.push("Select or add at least 1 Priority so BLINDSPOT can weight suitability.");
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmitSimulation({
      ...draft,
      id: draft.id || `sim-input-${Date.now()}`,
      options: validOptions.map((o) => ({
        ...o,
        title: o.title.trim(),
        summary: o.summary.trim() || `Execute "${o.title.trim()}" within stated constraints.`,
      })),
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-300">
            <Sliders className="w-3.5 h-3.5" />
            Decision Input Workspace
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Configure Your Decision & Constraints
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Define 2–4 options, weight your priorities, and simulate multiple futures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {EXTRA_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setErrors([]);
                onChangeDraft(structuredClone(preset.data));
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                draft.title === preset.data.title
                  ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-100"
                  : "bg-slate-900/70 border-white/10 text-slate-300 hover:border-cyan-400/35 hover:text-white"
              }`}
            >
              <span className="text-[10px] font-mono text-cyan-300 mr-1.5">[{preset.tag}]</span>
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetBlank}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/60 border border-white/10 text-slate-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Blank
          </button>
        </div>
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/15 border border-rose-400/40 p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-rose-100">
            <div className="font-semibold text-sm">Check required simulation inputs:</div>
            <ul className="list-disc pl-4 space-y-0.5">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Situation & Options */}
        <div className="lg:col-span-7 space-y-6">
          {/* Decision Framing */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
              1. Decision Framing
            </h3>

            <div>
              <label
                htmlFor="decision-title"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Decision Title <span className="text-cyan-400">*</span>
              </label>
              <input
                id="decision-title"
                type="text"
                value={draft.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g., How should we spend our college event budget?"
                className="w-full rounded-xl bg-slate-950/75 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="decision-desc"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Situation Context & Constraints
              </label>
              <textarea
                id="decision-desc"
                rows={3}
                value={draft.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe the context, stakeholders, external pressures, or dependencies..."
                className="w-full rounded-xl bg-slate-950/75 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Options Builder */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
                  2. Available Options ({draft.options.length}/4)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Minimum 2 options, maximum 4 options.
                </p>
              </div>
              <button
                type="button"
                disabled={draft.options.length >= 4}
                onClick={addOption}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-500/20 hover:bg-blue-500/30 disabled:opacity-40 disabled:cursor-not-allowed text-blue-200 border border-blue-400/35 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Option
              </button>
            </div>

            <div className="space-y-3.5">
              {draft.options.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="p-4 rounded-xl bg-slate-950/65 border border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                      Branch {String.fromCharCode(65 + idx)}
                    </span>
                    {draft.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(opt.id)}
                        className="text-xs text-slate-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={opt.title}
                      onChange={(e) => updateOption(opt.id, { title: e.target.value })}
                      placeholder={`Option ${String.fromCharCode(65 + idx)} title`}
                      className="sm:col-span-2 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      type="text"
                      value={opt.focusTag ?? ""}
                      onChange={(e) => updateOption(opt.id, { focusTag: e.target.value })}
                      placeholder="Tag (optional)"
                      className="rounded-lg bg-slate-900/90 border border-white/10 px-3 py-2 text-xs text-cyan-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={opt.summary}
                    onChange={(e) => updateOption(opt.id, { summary: e.target.value })}
                    placeholder="What does this option allocate or change in practice?"
                    className="w-full rounded-lg bg-slate-900/90 border border-white/10 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Constraints, Priorities, Risk Tolerance */}
        <div className="lg:col-span-5 space-y-6">
          {/* Optional Constraints */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
              3. Resource & Time Constraints (Optional)
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="budget-input"
                  className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5"
                >
                  <DollarSign className="w-3.5 h-3.5 text-cyan-300" />
                  Available Budget
                </label>
                <div className="flex">
                  <select
                    aria-label="Budget currency or unit"
                    value={draft.budgetUnit ?? "$"}
                    onChange={(e) => updateField("budgetUnit", e.target.value)}
                    className="rounded-l-xl bg-slate-900 border border-r-0 border-white/15 px-2.5 text-xs text-cyan-200 focus:outline-none"
                  >
                    <option value="$">$</option>
                    <option value="₹">₹</option>
                    <option value="€">€</option>
                    <option value="hrs">hrs</option>
                  </select>
                  <input
                    id="budget-input"
                    type="number"
                    min={0}
                    value={draft.budget ?? ""}
                    onChange={(e) =>
                      updateField(
                        "budget",
                        e.target.value === "" ? undefined : Number(e.target.value)
                      )
                    }
                    placeholder="5000"
                    className="w-full rounded-r-xl bg-slate-950/75 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="timeline-input"
                  className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5"
                >
                  <CalendarClock className="w-3.5 h-3.5 text-violet-300" />
                  Time Horizon (Days)
                </label>
                <input
                  id="timeline-input"
                  type="number"
                  min={1}
                  value={draft.timeConstraintDays ?? ""}
                  onChange={(e) =>
                    updateField(
                      "timeConstraintDays",
                      e.target.value === "" ? undefined : Number(e.target.value)
                    )
                  }
                  placeholder="21"
                  className="w-full rounded-xl bg-slate-950/75 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Risk Tolerance */}
            <div className="pt-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-300 mb-2">
                <Shield className="w-3.5 h-3.5 text-blue-300" />
                Risk Tolerance
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "conservative", label: "Conservative", sub: "Protect downside" },
                    { id: "balanced", label: "Balanced", sub: "Risk-adjusted" },
                    { id: "bold", label: "Bold", sub: "Favor upside" },
                  ] as { id: RiskTolerance; label: string; sub: string }[]
                ).map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => updateField("riskTolerance", rt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      draft.riskTolerance === rt.id
                        ? "bg-blue-600/25 border-cyan-400/60 text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                        : "bg-slate-950/60 border-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="text-xs font-semibold">{rt.label}</div>
                    <div className="text-[10px] text-slate-400">{rt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Priorities */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
                4. Weighted Priorities
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                BLINDSPOT weights every option against what you care about most.
              </p>
            </div>

            <div className="space-y-2.5">
              {draft.priorities.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-slate-950/65 border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-100">{p.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-cyan-300">
                        Weight {p.weight}/5
                      </span>
                      <button
                        type="button"
                        onClick={() => removePriority(p.id)}
                        aria-label={`Remove priority ${p.label}`}
                        className="text-slate-500 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={p.weight}
                    onChange={(e) => updatePriorityWeight(p.id, Number(e.target.value))}
                    className="w-full lab-slider"
                    aria-label={`Weight for ${p.label}`}
                  />
                </div>
              ))}
            </div>

            {/* Add custom priority */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPriority(newPriority);
                  }
                }}
                placeholder="Add custom priority..."
                className="flex-1 rounded-xl bg-slate-950/75 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => addPriority(newPriority)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white border border-white/15 cursor-pointer"
              >
                Add
              </button>
            </div>

            {/* Quick Priority Suggestions */}
            <div className="flex flex-wrap gap-1.5">
              {PRIORITY_SUGGESTIONS.map((s) => {
                const exists = draft.priorities.some(
                  (p) => p.label.toLowerCase() === s.toLowerCase()
                );
                if (exists) return null;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addPriority(s)}
                    className="px-2.5 py-1 rounded-full text-[11px] bg-slate-900/70 hover:bg-cyan-500/15 text-slate-300 hover:text-cyan-200 border border-white/10 transition-colors cursor-pointer"
                  >
                    + {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="space-y-2.5">
            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white shadow-[0_0_32px_rgba(34,211,238,0.35)] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Run Multi-Scenario Simulation</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const demo = structuredClone(COLLEGE_EVENT_DEMO);
                onChangeDraft(demo);
                onSubmitSimulation(demo);
              }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800/80 text-cyan-200 border border-cyan-400/25 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Quick-Run Official College Event Demo</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
