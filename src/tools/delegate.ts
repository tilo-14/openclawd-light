import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc, bn } from "@lightprotocol/stateless.js";
import { approve } from "@lightprotocol/compressed-token";
import { extractKeypair } from "./createMint";

export async function delegateLightTokens(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    delegate: string;
    amount: number;
    decimals: number;
  },
): Promise<{ transactionSignature: string }> {
  const rpc = createRpc(agent.connection.rpcEndpoint);
  const payer = extractKeypair(agent);

  const mintPubkey = new PublicKey(params.mint);
  const delegatePubkey = new PublicKey(params.delegate);
  const rawAmount = params.amount * 10 ** params.decimals;

  const transactionSignature = await approve(
    rpc,
    payer,
    mintPubkey,
    rawAmount,
    payer,
    delegatePubkey,
  );

  return { transactionSignature };
}
