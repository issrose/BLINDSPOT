"use client";

import React, { useEffect, useRef } from "react";
import { Clock, FolderOpen, Trash2, X } from "lucide-react";
import { SimulationResult } from "@/types/blindspot";

interface HistoryDrawerProps {
  open: boolean;
  history: SimulationResult[];
  onClose: () => void;
  onSelect: (sim: SimulationResult) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  open,
  history,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    // Light-dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="history-dialog-title"
      className="m-auto w-[min(92vw,560px)] rounded-2xl glass-panel text-slate-100 p-0 border border-white/15 shadow-2xl"
    >
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <h1
              id="history-dialog-title"
              className="text-base font-bold text-white flex items-center gap-2"
            >
              <Clock className="w-4 h-4 text-cyan-300" />
              Saved Simulation History
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Stored locally in your browser via localStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close simulation history"
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {history.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm text-slate-300">No saved simulations yet.</p>
            <p className="text-xs text-slate-500">
              Run a custom decision or launch the demo to save snapshots automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
            {history.map((item) => {
              const topOpt = item.evaluations.find(
                (e) => e.optionId === item.topAlignedOptionId
              );
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-950/75 border border-white/10 hover:border-cyan-400/40 transition-colors flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      dialogRef.current?.close();
                    }}
                    className="text-left flex-1 space-y-1 cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-white line-clamp-1">
                      {item.input.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                      <span>{item.input.options.length} options</span>
                      <span>·</span>
                      <span className="text-cyan-300">
                        Top fit: {topOpt?.overallSuitabilityScore ?? "--"}/100
                      </span>
                      <span>·</span>
                      <span>{new Date(item.simulatedAt).toLocaleString()}</span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(item);
                        dialogRef.current?.close();
                      }}
                      title="Load simulation"
                      className="p-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/30 cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      title="Delete simulation"
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-400/25 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {history.length > 0 && (
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
            >
              Clear All History
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 text-white cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
