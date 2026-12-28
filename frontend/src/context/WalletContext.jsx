import { createContext, useCallback, useEffect, useState } from "react";
import { BrowserProvider } from "ethers";
import { api, getAuthToken, setAuthToken } from "../services/api";
import { EXPECTED_CHAIN_ID, switchToHardhatNetwork } from "../services/blockchain";
import { useToast } from "./ToastContext";

export const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const toast = useToast();
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [user, setUser] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [hasMetaMask, setHasMetaMask] = useState(
    typeof window !== "undefined" && Boolean(window.ethereum)
  );
  const [showWalletModal, setShowWalletModal] = useState(false);

  const isCorrectNetwork = chainId !== null && Number(chainId) === EXPECTED_CHAIN_ID;
  const isAuthenticated = Boolean(account && user && getAuthToken());

  const clearSession = useCallback((silent = false) => {
    setAuthToken("");
    setUser(null);
    setAccount("");
    if (!silent) {
      toast.info("Wallet disconnected from ProofWork.", "Disconnected");
    }
  }, [toast]);

  const hydrateAuthSession = useCallback(async (connectedAddress) => {
    const token = getAuthToken();
    if (!token || !connectedAddress) return;
    try {
      const res = await api.getMe();
      if (res.user?.walletAddress?.toLowerCase() === connectedAddress.toLowerCase()) {
        setUser(res.user);
      } else {
        setAuthToken("");
        setUser(null);
      }
    } catch {
      setAuthToken("");
      setUser(null);
    }
  }, []);

  // Detect MetaMask and existing connection on load
  useEffect(() => {
    const ethereum = window.ethereum;
    setHasMetaMask(Boolean(ethereum));
    if (!ethereum) return;

    let mounted = true;

    const init = async () => {
      try {
        const provider = new BrowserProvider(ethereum);
        const [accounts, network] = await Promise.all([
          ethereum.request({ method: "eth_accounts" }),
          provider.getNetwork(),
        ]);

        if (!mounted) return;
        setChainId(Number(network.chainId));

        if (accounts && accounts.length > 0) {
          const addr = accounts[0].toLowerCase();
          setAccount(addr);
          await hydrateAuthSession(addr);
        }
      } catch (err) {
        console.warn("Wallet auto-detect failed:", err);
      }
    };

    init();

    const handleAccountsChanged = (accounts) => {
      if (!accounts || accounts.length === 0) {
        clearSession(true);
        toast.warning("Wallet disconnected in MetaMask.");
      } else {
        const next = accounts[0].toLowerCase();
        setAccount((prev) => {
          if (prev && prev !== next) {
            setAuthToken("");
            setUser(null);
            toast.info("Account changed. Please sign in to verify ownership of the new wallet.");
          }
          return next;
        });
        hydrateAuthSession(next);
      }
    };

    const handleChainChanged = (hexChainId) => {
      const nextChainId = Number.parseInt(hexChainId, 16);
      setChainId(nextChainId);
      if (nextChainId !== EXPECTED_CHAIN_ID) {
        toast.warning(
          `Switched to Chain ID ${nextChainId}. ProofWork uses Chain ID ${EXPECTED_CHAIN_ID} (Hardhat Local).`,
          "Wrong Network"
        );
      } else {
        toast.success("Connected to Hardhat Local Network (Chain ID 31337).", "Network Ready");
      }
    };

    ethereum.on("accountsChanged", handleAccountsChanged);
    ethereum.on("chainChanged", handleChainChanged);

    return () => {
      mounted = false;
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [clearSession, hydrateAuthSession, toast]);

  const signInWithWallet = useCallback(
    async (targetAddress) => {
      const address = (targetAddress || account || "").toLowerCase();
      if (!window.ethereum || !address) {
        throw new Error("Connect your MetaMask wallet first.");
      }

      setIsAuthenticating(true);
      try {
        // 1. Request single-use nonce challenge from backend
        const { message } = await api.requestNonce(address);

        // 2. Ask MetaMask to cryptographically sign the message (free, no gas!)
        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const signature = await signer.signMessage(message);

        // 3. Backend verifies signature and returns JWT token
        const res = await api.verifySignature({ walletAddress: address, signature });
        setAuthToken(res.token);
        setUser(res.user);
        toast.success("Wallet ownership verified via cryptographic signature.", "Signed In");
        return res.user;
      } catch (err) {
        const msg =
          err.code === "ACTION_REJECTED" || err.code === 4001
            ? "Signature request cancelled in MetaMask."
            : err.message || "Failed to authenticate wallet.";
        toast.error(msg, "Sign-In Failed");
        throw err;
      } finally {
        setIsAuthenticating(false);
      }
    },
    [account, toast]
  );

  const connectWallet = useCallback(
    async (autoSignIn = true) => {
      if (!window.ethereum) {
        setShowWalletModal(true);
        toast.warning("MetaMask extension was not detected in your browser.");
        return null;
      }

      setIsConnecting(true);
      try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        const network = await provider.getNetwork();
        const addr = accounts[0]?.toLowerCase() || "";

        setAccount(addr);
        setChainId(Number(network.chainId));

        if (addr && autoSignIn) {
          try {
            await signInWithWallet(addr);
          } catch {
            // Connected even if user declines sign-in temporarily
          }
        }
        setShowWalletModal(false);
        return addr;
      } catch (err) {
        const msg =
          err.code === 4001
            ? "Wallet connection request rejected in MetaMask."
            : err.message || "Could not connect wallet.";
        toast.error(msg, "Connection Failed");
        return null;
      } finally {
        setIsConnecting(false);
      }
    },
    [signInWithWallet, toast]
  );

  const switchNetwork = useCallback(async () => {
    try {
      await switchToHardhatNetwork();
      const provider = new BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      setChainId(Number(network.chainId));
    } catch (err) {
      toast.error(err.message || "Could not switch MetaMask network.", "Network Switch Failed");
    }
  }, [toast]);

  const disconnectWallet = useCallback(() => {
    clearSession(false);
  }, [clearSession]);

  return (
    <WalletContext.Provider
      value={{
        account,
        chainId,
        expectedChainId: EXPECTED_CHAIN_ID,
        user,
        setUser,
        hasMetaMask,
        isCorrectNetwork,
        isAuthenticated,
        isConnecting,
        isAuthenticating,
        showWalletModal,
        setShowWalletModal,
        connectWallet,
        signInWithWallet,
        switchNetwork,
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
