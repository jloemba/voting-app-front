import { useState } from "react";
import { ethers } from "ethers";

export function useWallet() {
  const [account, setAccount] = useState<string>("");

  async function connect() {
    if (!(globalThis as any).ethereum) {
      alert("MetaMask non installé");
      return;
    }

    const provider = new ethers.BrowserProvider((globalThis as any).ethereum);

    // demande la connexion et récupère les adresses
    const accounts: string[] = await provider.send("eth_requestAccounts", []);
    if (accounts.length > 0) {
        console.log("Connected account:", accounts[0]);
      setAccount(accounts[0]);
    }

    // facultatif : vérifier qu’on est sur le bon réseau
    const network = await provider.getNetwork();
    if (network.chainId !== BigInt(31337)) {
      console.warn(
        `Attention : MetaMask est sur chainId ${network.chainId}, ` +
        `attendu 31337 (localhost)`
      );
    }

    return provider;
  }

  return { account, connect };
}