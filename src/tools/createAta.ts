import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { extractKeypair } from "./createMint";

/**
 * Compressed tokens do not require a separate ATA creation step.
 * mintTo accepts a wallet PublicKey directly. This tool validates the
 * owner address and returns it for use in subsequent operations.
 */
export async function createLightAta(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    owner?: string;
  },
): Promise<{ owner: string; mint: string }> {
  const payer = extractKeypair(agent);

  const mintPubkey = new PublicKey(params.mint);
  const ownerPubkey = params.owner
    ? new PublicKey(params.owner)
    : payer.publicKey;

  return {
    owner: ownerPubkey.toBase58(),
    mint: mintPubkey.toBase58(),
  };
}
