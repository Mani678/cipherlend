"use client";

import { Loader2, Wallet, AlertTriangle, QrCode } from "lucide-react";
import { WalletState } from "@/hooks/useWallet";

export function WalletConnectButton({
  state,
  address,
  onConnect,
  onConnectWalletConnect,
  onSwitchNetwork,
}: {
  state: WalletState;
  address: string | null;
  onConnect: () => void;
  onConnectWalletConnect: () => void;
  onSwitchNetwork: () => void;
}) {
  if (state === "connected" && address) {
    return (
      <div className="glass-panel px-4 py-2 flex items-center gap-2 font-mono text-sm text-ash">
        <span className="h-2 w-2 rounded-full bg-cipher" />
        {address.slice(0, 6)}…{address.slice(-4)}
      </div>
    );
  }

  if (state === "wrong-network") {
    return (
      <button onClick={onSwitchNetwork} className="btn-secondary border-risk-high/40 text-risk-high">
        <AlertTriangle className="h-4 w-4" /> Switch to Sepolia
      </button>
    );
  }

  if (state === "connecting") {
    return (
      <button className="btn-primary" disabled>
        <Loader2 className="h-4 w-4 animate-spin" /> Connecting…
      </button>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
      <button onClick={onConnect} className="btn-primary">
        <Wallet className="h-4 w-4" /> Connect Wallet
      </button>
      <button onClick={onConnectWalletConnect} className="btn-secondary text-xs sm:text-sm">
        <QrCode className="h-4 w-4" /> WalletConnect (mobile)
      </button>
    </div>
  );
}