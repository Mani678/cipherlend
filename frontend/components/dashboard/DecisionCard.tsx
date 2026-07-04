"use client";

import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Gauge, Landmark, Percent } from "lucide-react";
import { DecisionPlaintext, RISK_LABELS, TIER_LABELS } from "@/lib/fhevm";

const RISK_COLORS = ["text-risk-low", "text-risk-medium", "text-risk-high", "text-ash-faint"];

export function DecisionCard({ decision }: { decision: DecisionPlaintext }) {
  const riskLabel = RISK_LABELS[decision.riskCategory] ?? "Unknown";
  const tierLabel = TIER_LABELS[decision.interestTier] ?? "Unknown";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`glass-panel p-8 text-center ${decision.eligible ? "border-cipher/40 shadow-cipher" : "border-risk-high/30"}`}
    >
      {decision.eligible ? (
        <CheckCircle2 className="h-14 w-14 text-cipher mx-auto mb-4" strokeWidth={1.5} />
      ) : (
        <XCircle className="h-14 w-14 text-risk-high mx-auto mb-4" strokeWidth={1.5} />
      )}

      <h2 className="font-display text-2xl font-semibold text-ash">
        {decision.eligible ? "You're eligible" : "Not eligible right now"}
      </h2>
      <p className="text-sm text-ash-muted mt-2 max-w-sm mx-auto">
        {decision.eligible
          ? "Your encrypted profile met the debt-to-income, savings and credit thresholds."
          : "Your encrypted profile didn't clear the eligibility thresholds this time. No details beyond this are shared with anyone."}
      </p>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="glass-panel p-4 bg-ink/40">
          <Landmark className="h-4 w-4 text-cipher mx-auto mb-2" />
          <div className="font-mono text-lg text-ash">${decision.maxLoanAmount.toLocaleString()}</div>
          <div className="text-[11px] text-ash-muted mt-1">Max loan</div>
        </div>
        <div className="glass-panel p-4 bg-ink/40">
          <Gauge className={`h-4 w-4 mx-auto mb-2 ${RISK_COLORS[decision.riskCategory]}`} />
          <div className={`font-mono text-lg ${RISK_COLORS[decision.riskCategory]}`}>{riskLabel}</div>
          <div className="text-[11px] text-ash-muted mt-1">Risk category</div>
        </div>
        <div className="glass-panel p-4 bg-ink/40">
          <Percent className="h-4 w-4 text-gold mx-auto mb-2" />
          <div className="font-mono text-lg text-gold">{tierLabel}</div>
          <div className="text-[11px] text-ash-muted mt-1">Interest tier</div>
        </div>
      </div>

      <p className="mt-6 text-[11px] text-ash-faint">
        This decision was decrypted locally with your wallet signature. Your salary,
        income, debt and savings were never revealed on-chain.
      </p>
    </motion.div>
  );
}
