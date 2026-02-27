import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import VotingAbi from "../../contracts/abi/VotingAbi.json";
import { useWallet } from "../../hooks/walletHook/useWallet";
import { Proposal } from "../../types/types";

const CONTRACT_ADDRESS = process.env.REACT_APP_VOTING_ADDRESS || "";

const VotingPage = () => {
  const { account, connect } = useWallet();
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  async function init() {
    if ((globalThis as any).ethereum) {
      const browserProvider = new ethers.BrowserProvider(
        (globalThis as any).ethereum,
      );
      const provider = new ethers.BrowserProvider((globalThis as any).ethereum);
      const network = await provider.getNetwork();
      console.log("ChainId:", network);

      const address = process.env.REACT_APP_VOTING_ADDRESS!;
      const code = await provider.getCode(address);
      console.log("Code:", code);

      setProvider(browserProvider);

      const signer = await browserProvider.getSigner();
      const votingContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        VotingAbi.abi,
        signer,
      );

      setContract(votingContract);
    }
  }

  // 🔹 Charger les propositions
  async function loadProposals() {
    if (!contract) return;

    setLoading(true);

    try {
      const proposalCount: bigint = await contract.proposalCount();
      console.log("Nombre de propositions:", proposalCount.toString());
      const loadedProposals: Proposal[] = [];

      for (let i = 0; i < proposalCount; i++) {
        const proposal = await contract.proposals(i);

        loadedProposals.push({
          id: i,
          title: proposal.title,
          inFavor: proposal.inFavor,
          against: proposal.against,
        });
      }

      setProposals(loadedProposals);
    } catch (error) {
      console.error("Erreur chargement propositions:", error);
    }

    setLoading(false);
  }

  // 🔹 Charger au montage si contract dispo
  useEffect(() => {
    // 🔹 Initialiser provider + contract
    init();
    if (contract) {
      loadProposals();
    }
  }, [contract]);

  // 🔹 Voter
  async function vote(proposalId: number, choice: number) {
    if (!contract) return;

    try {
      setLoading(true);

      const tx = await contract.castVote(proposalId, choice);
      await tx.wait();
      await loadProposals();
      alert("Vote enregistré !");
    } catch (error: any) {
      console.error(error);
      alert(error?.reason || "Erreur lors du vote");
    }
    console.log(loading)
    setLoading(false);
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Voting dApp</h1>

      {!account && <button onClick={connect}>Connecter MetaMask</button>}

      {account && <p>Connecté : {account}</p>}

      <hr />

      {loading && <p>Chargement...</p>}

      {proposals.map((proposal) => (
        <div
          key={proposal.id}
          style={{
            border: "1px solid #ccc",
            padding: "1rem",
            marginBottom: "1rem",
          }}
        >
          <h3>{proposal.title}</h3>
          <p>👍 In Favor: {proposal.inFavor.toString()}</p>
          <p>👎 Against: {proposal.against.toString()}</p>

          <button onClick={() => vote(proposal.id, 1)}>Voter POUR</button>

          <button
            onClick={() => vote(proposal.id, 2)}
            style={{ marginLeft: "1rem" }}
          >
            Voter CONTRE
          </button>
        </div>
      ))}
    </div>
  );
};

export default VotingPage;
