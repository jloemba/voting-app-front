import { ethers } from "ethers";
import VotingAbi from "./abi/VotingAbi.json";

const CONTRACT_ADDRESS = process.env.REACT_APP_VOTING_ADDRESS || "";

// export async function getVotingContract() {
//   if (!(globalThis as any).ethereum) {
//     throw new Error("MetaMask non installé");
//   }

//   const provider = new ethers.BrowserProvider(
//     (globalThis as any).ethereum
//   );

//   const signer = await provider.getSigner();

//   return new ethers.Contract(
//     CONTRACT_ADDRESS,
//     VotingAbi.abi,
//     signer
//   );
// }

export async function getVotingContract() {
  const provider = new ethers.BrowserProvider((globalThis as any).ethereum);
  const signer = await provider.getSigner(); // OK si déjà connecté
  return new ethers.Contract(
    CONTRACT_ADDRESS,
    VotingAbi.abi,
    signer
  );}