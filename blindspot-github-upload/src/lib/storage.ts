import { SimulationResult } from "@/types/blindspot";

const STORAGE_KEY = "blindspot_simulation_history_v1";
const MAX_ITEMS = 12;

export function loadSimulationHistory(): SimulationResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSimulationToHistory(result: SimulationResult): SimulationResult[] {
  if (typeof window === "undefined") return [];
  try {
    const existing = loadSimulationHistory();
    const filtered = existing.filter((item) => item.input.title !== result.input.title || item.id !== result.id);
    const updated = [result, ...filtered].slice(0, MAX_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function deleteHistoryItem(id: string): SimulationResult[] {
  if (typeof window === "undefined") return [];
  try {
    const updated = loadSimulationHistory().filter((item) => item.id !== id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearSimulationHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
