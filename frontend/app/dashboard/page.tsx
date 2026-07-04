"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ShieldCheck, ArrowLeft, RotateCcw } from "lucide-react";

import { useWallet } from "@/hooks/useWallet";
import { WalletConnectButton } from "@/components/wallet/WalletConnectButton";
import { LoanForm, LoanFormValues } from "@/components/dashboard/LoanForm";
import { DecisionCard } from "@/components/dashboard/DecisionCard";
import { StepIndicator } from "@/components/dashboard/StepIndicator";
import { encryptLoanProfile, decryptDecision, DecisionPlaintext } from "@/lib/fhevm";
import { getCipherLendContract, CIPHERLEND_ADDRESS } from "@/lib/contract";

type FlowState = "form" | "submitting" | "computing" | "decrypting" | "done";

export default function DashboardPage() {
  const { address, provider, state: walletState, connect, connectWalletConnect, switchToSepolia } = useWallet();
  const [flow, setFlow] = useState<FlowState>("form");
  const [decision, setDecision] = useState<DecisionPlaintext | null>(null);

  const currentStep =
    walletState !== "connected" ? 0 : flow === "form" ? 1 : flow === "done" ? 3 : 2;

  async function handleSubmit(values: LoanFormValues) {
    if (!provider || !address) {
      toast.error("Connect your wallet first.");
      return;
    }

    try {
      setFlow("submitting");
      const toastId = toast.loading("Encrypting your profile locally…");

      const encrypted = await encryptLoanProfile(CIPHERLEND_ADDRESS, address, {
        monthlySalary: Number(values.monthlySalary),
        monthlyIncome: Number(values.monthlyIncome),
        existingDebt: Number(values.existingDebt),
        savings: Number(values.savings),
        creditScore: Number(values.creditScore),
      });

      toast.loading("Submitting encrypted profile to CipherLend…", { id: toastId });
      const contract = await getCipherLendContract(provider, true);
      const submitTx = await contract.submitProfile(
        encrypted.handles[0],
        encrypted.handles[1],
        encrypted.handles[2],
        encrypted.handles[3],
        encrypted.handles[4],
        encrypted.inputProof
      );
      await submitTx.wait();

      setFlow("computing");
      toast.loading("Computing eligibility on encrypted data…", { id: toastId });
      const computeTx = await contract.computeEligibility();
      await computeTx.wait();

      setFlow("decrypting");
      toast.loading("Decrypting your decision with your wallet signature…", { id: toastId });
      const [eligible, maxLoanAmount, riskCategory, interestTier] = await contract.getDecisionHandles(address);
      const result = await decryptDecision(provider, CIPHERLEND_ADDRESS, {
        eligible,
        maxLoanAmount,
        riskCategory,
        interestTier,
      });

      setDecision(result);
      setFlow("done");
      toast.success("Decision ready.", { id: toastId });
    } catch (err: any) {
      console.error(err);
      toast.error(err?.shortMessage || "Something went wrong. Please try again.");
      setFlow("form");
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-ink-border/60 bg-ink/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="mx-auto max-w-5xl px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display font-semibold text-ash">
            <ShieldCheck className="h-5 w-5 text-cipher" />
            CipherLend
          </Link>
          <WalletConnectButton
            state={walletState}
            address={address}
            onConnect={connect}
            onConnectWalletConnect={connectWalletConnect}
            onSwitchNetwork={switchToSepolia}
          />
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-6 py-16">
        <Link href="/" className="inline-flex items-center gap-1 text-xs text-ash-muted hover:text-ash mb-8">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>

        <StepIndicator currentStep={currentStep} />

        {walletState !== "connected" ? (
          <div className="glass-panel p-10 text-center">
            <ShieldCheck className="h-10 w-10 text-cipher mx-auto mb-4" strokeWidth={1.5} />
            <h2 className="font-display text-xl font-semibold text-ash mb-2">Connect your wallet to begin</h2>
            <p className="text-sm text-ash-muted mb-6 max-w-sm mx-auto">
              CipherLend runs on Sepolia. Your financial data is encrypted locally the
              moment you submit it — nothing is sent in plaintext at any step.
            </p>
            <WalletConnectButton
              state={walletState}
              address={address}
              onConnect={connect}
              onConnectWalletConnect={connectWalletConnect}
              onSwitchNetwork={switchToSepolia}
            />
          </div>
        ) : flow === "done" && decision ? (
          <div className="space-y-6">
            <DecisionCard decision={decision} />
            <button
              className="btn-secondary w-full"
              onClick={() => {
                setFlow("form");
                setDecision(null);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Submit a new profile
            </button>
          </div>
        ) : (
          <LoanForm onSubmit={handleSubmit} isSubmitting={flow !== "form"} />
        )}
      </div>
    </main>
  );
}