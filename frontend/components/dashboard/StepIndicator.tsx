"use client";

import { Check } from "lucide-react";
import clsx from "clsx";

const STEPS = ["Connect", "Encrypt Profile", "Compute Eligibility", "Decision"];

export function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-10">
      {STEPS.map((step, i) => {
        const isDone = i < currentStep;
        const isActive = i === currentStep;
        return (
          <div key={step} className="flex items-center gap-2">
            <div
              className={clsx(
                "h-7 w-7 rounded-full flex items-center justify-center text-xs font-mono border transition-colors",
                isDone && "bg-cipher border-cipher text-ink",
                isActive && !isDone && "border-cipher text-cipher",
                !isDone && !isActive && "border-ink-border text-ash-faint"
              )}
            >
              {isDone ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </div>
            <span
              className={clsx(
                "hidden sm:inline text-xs font-mono",
                isActive || isDone ? "text-ash" : "text-ash-faint"
              )}
            >
              {step}
            </span>
            {i < STEPS.length - 1 && <div className="w-6 sm:w-10 h-px bg-ink-border mx-1" />}
          </div>
        );
      })}
    </div>
  );
}
