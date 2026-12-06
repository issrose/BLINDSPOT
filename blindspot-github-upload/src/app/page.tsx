"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Navbar, LabTab } from "@/components/Navbar";
import { LandingSection } from "@/components/LandingSection";
import { DecisionWorkspace } from "@/components/DecisionWorkspace";
import { InteractiveDecisionTree } from "@/components/InteractiveDecisionTree";
import { BlindspotDetector } from "@/components/BlindspotDetector";
import { ComparisonDashboard } from "@/components/ComparisonDashboard";
import { WhatIfButterflyLab } from "@/components/WhatIfButterflyLab";
import { SimulationLoadingOverlay } from "@/components/SimulationLoadingOverlay";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { SimulationBanner } from "@/components/SimulationBanner";
import { COLLEGE_EVENT_DEMO, DEFAULT_WHAT_IF } from "@/lib/presets";
import { runDeterministicSimulation } from "@/lib/simulationEngine";
import {
  clearSimulationHistory,
  deleteHistoryItem,
  loadSimulationHistory,
  saveSimulationToHistory,
} from "@/lib/storage";
import { DecisionInput, SimulationResult, WhatIfModifiers } from "@/types/blindspot";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<LabTab>("overview");
  const [draft, setDraft] = useState<DecisionInput>(() =>
    structuredClone(COLLEGE_EVENT_DEMO)
  );
  const [whatIf, setWhatIf] = useState<WhatIfModifiers>(DEFAULT_WHAT_IF);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<SimulationResult[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistory(loadSimulationHistory());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const executeSimulation = useCallback(
    async (input: DecisionInput, modifiers: WhatIfModifiers = DEFAULT_WHAT_IF, targetTab: LabTab = "tree") => {
      setIsSimulating(true);
      const minDelay = new Promise((res) => setTimeout(res, 1100));

      let result: SimulationResult;
      try {
        const apiPromise = fetch("/api/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input, whatIf: modifiers }),
        }).then((r) => (r.ok ? (r.json() as Promise<SimulationResult>) : null));

        const [apiResult] = await Promise.all([apiPromise, minDelay]);
        result = apiResult ?? runDeterministicSimulation(input, modifiers);
      } catch {
        await minDelay;
        result = runDeterministicSimulation(input, modifiers);
      }

      setSimulation(result);
      setWhatIf(modifiers);
      const nextHistory = saveSimulationToHistory(result);
      setHistory(nextHistory);
      setIsSimulating(false);
      setActiveTab(targetTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const handleExploreDemo = useCallback(() => {
    const demo = structuredClone(COLLEGE_EVENT_DEMO);
    setDraft(demo);
    void executeSimulation(demo, DEFAULT_WHAT_IF, "tree");
  }, [executeSimulation]);

  const handleWhatIfChange = useCallback(
    (nextModifiers: WhatIfModifiers) => {
      setWhatIf(nextModifiers);
      if (!simulation) return;
      const updated = runDeterministicSimulation(simulation.input, nextModifiers);
      setSimulation({
        ...updated,
        id: simulation.id,
        engineMode: simulation.engineMode,
      });
    },
    [simulation]
  );

  const whatIfActive =
    whatIf.budgetDeltaPct !== 0 ||
    whatIf.demandMultiplier !== 1 ||
    whatIf.timelineDeltaPct !== 0 ||
    whatIf.resourceUnavailable;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        hasSimulation={Boolean(simulation)}
        historyCount={history.length}
        whatIfActive={whatIfActive}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onRunDemo={handleExploreDemo}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      {simulation && activeTab !== "overview" && activeTab !== "workspace" && (
        <SimulationBanner
          simulation={simulation}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />
      )}

      <main className="flex-1">
        {activeTab === "overview" && (
          <LandingSection
            onStartSimulate={() => setActiveTab("workspace")}
            onExploreDemo={handleExploreDemo}
          />
        )}

        {activeTab === "workspace" && (
          <DecisionWorkspace
            draft={draft}
            onChangeDraft={setDraft}
            onSubmitSimulation={(input) => executeSimulation(input, DEFAULT_WHAT_IF, "tree")}
          />
        )}

        {activeTab === "tree" && simulation && (
          <InteractiveDecisionTree
            simulation={simulation}
            onJumpToWhatIf={() => setActiveTab("whatif")}
          />
        )}

        {activeTab === "blindspots" && simulation && (
          <BlindspotDetector simulation={simulation} />
        )}

        {activeTab === "compare" && simulation && (
          <ComparisonDashboard simulation={simulation} />
        )}

        {activeTab === "whatif" && simulation && (
          <WhatIfButterflyLab
            simulation={simulation}
            whatIf={whatIf}
            onChangeWhatIf={handleWhatIfChange}
          />
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#040712]/90 py-6 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-wider text-white">BLINDSPOT</span>
            <span>·</span>
            <span>See Beyond the Obvious. Decide With Clarity.</span>
          </div>
          <div className="font-mono text-[11px] text-slate-500">
            All scenario estimates include stated assumptions & uncertainty bounds.
          </div>
        </div>
      </footer>

      {isSimulating && <SimulationLoadingOverlay title={draft.title} />}

      <HistoryDrawer
        open={historyOpen}
        history={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={(item) => {
          setDraft(item.input);
          setWhatIf(item.whatIf);
          setSimulation(item);
          setActiveTab("tree");
        }}
        onDelete={(id) => setHistory(deleteHistoryItem(id))}
        onClearAll={() => {
          clearSimulationHistory();
          setHistory([]);
        }}
      />
    </div>
  );
}
