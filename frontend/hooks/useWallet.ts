"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserProvider } from "ethers";
import toast from "react-hot-toast";
import { SEPOLIA_CHAIN_ID, SEPOLIA_CHAIN_ID_HEX } from "@/lib/contract";

export type WalletState = "disconnected" | "connecting" | "connected" | "wrong-network";
export type ConnectionType = "injected" | "walletconnect" | null;

const WALLETCONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "";

export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [state, setState] = useState<WalletState>("disconnected");
  const [connectionType, setConnectionType] = useState<ConnectionType>(null);
  const wcProviderRef = useRef<any>(null);

  const disconnect = useCallback(() => {
    if (connectionType === "walletconnect" && wcProviderRef.current) {
      wcProviderRef.current.disconnect?.();
      wcProviderRef.current = null;
    }
    setAddress(null);
    setProvider(null);
    setConnectionType(null);
    setState("disconnected");
  }, [connectionType]);

  const connect = useCallback(async () => {
    const eth = (window as any).ethereum;
    if (!eth) {
      toast.error("No browser wallet found. On mobile, try 'Connect with WalletConnect' instead.");
      return;
    }
    setState("connecting");
    try {
      const browserProvider = new BrowserProvider(eth);
      const accounts: string[] = await eth.request({ method: "eth_requestAccounts" });
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setAddress(accounts[0]);
      setConnectionType("injected");

      if (`0x${network.chainId.toString(16)}` !== SEPOLIA_CHAIN_ID_HEX) {
        setState("wrong-network");
        toast("Switch to Sepolia to use CipherLend.", { icon: "⚠️" });
      } else {
        setState("connected");
        toast.success("Wallet connected.");
      }
    } catch (err) {
      setState("disconnected");
      toast.error("Connection request was rejected.");
    }
  }, []);

  const connectWalletConnect = useCallback(async () => {
    if (!WALLETCONNECT_PROJECT_ID) {
      toast.error("WalletConnect isn't configured (missing NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID).");
      return;
    }
    setState("connecting");
    try {
      const { EthereumProvider } = await import("@walletconnect/ethereum-provider");
      const wcProvider = await EthereumProvider.init({
        projectId: WALLETCONNECT_PROJECT_ID,
        chains: [SEPOLIA_CHAIN_ID],
        showQrModal: true,
        metadata: {
          name: "CipherLend",
          description: "Confidential lending eligibility, powered by FHE",
          url: typeof window !== "undefined" ? window.location.origin : "https://cipherlend.app",
          icons: [],
        },
      });

      await wcProvider.enable();

      wcProviderRef.current = wcProvider;

      const browserProvider = new BrowserProvider(wcProvider);
      const accounts: string[] = await wcProvider.request({ method: "eth_accounts" });
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setAddress(accounts[0] ?? null);
      setConnectionType("walletconnect");

      if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
        setState("wrong-network");
        toast("Switch to Sepolia to use CipherLend.", { icon: "⚠️" });
      } else {
        setState("connected");
        toast.success("Wallet connected via WalletConnect.");
      }

      wcProvider.on("disconnect", () => disconnect());
      wcProvider.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length === 0) disconnect();
        else setAddress(accounts[0]);
      });
    } catch (err) {
      setState("disconnected");
      toast.error("WalletConnect connection failed or was cancelled.");
    }
  }, [disconnect]);

  const switchToSepolia = useCallback(async () => {
    const eth = connectionType === "walletconnect" ? wcProviderRef.current : (window as any).ethereum;
    if (!eth) return;
    try {
      await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }] });
      setState("connected");
    } catch {
      toast.error("Please switch to Sepolia manually in your wallet.");
    }
  }, [connectionType]);

  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth) return;
    const handleAccountsChanged = (accounts: string[]) => {
      if (connectionType !== "injected") return;
      if (accounts.length === 0) disconnect();
      else setAddress(accounts[0]);
    };
    const handleChainChanged = () => {
      if (connectionType === "injected") window.location.reload();
    };

    eth.on?.("accountsChanged", handleAccountsChanged);
    eth.on?.("chainChanged", handleChainChanged);
    return () => {
      eth.removeListener?.("accountsChanged", handleAccountsChanged);
      eth.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [disconnect, connectionType]);

  return { address, provider, state, connectionType, connect, connectWalletConnect, disconnect, switchToSepolia };
}