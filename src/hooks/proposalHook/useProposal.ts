import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { getVotingContract } from "./../../contracts/Voting";

export function useProposals() {
  const [proposals, setProposals] = useState<string[]>([]);
  const provider = new ethers.BrowserProvider(
    (globalThis as any).ethereum
  );

  
  async function fetchProposals() {
    const contract = await getVotingContract();
    const count = await contract.proposalCount();
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      const proposalName = await contract.proposals(i); // si tu exposes getter
      list.push(proposalName.title);
    }
    setProposals(list);
  }

  useEffect(() => {
    if (provider) fetchProposals();
  }, [provider]);

  return { proposals, fetchProposals };
}