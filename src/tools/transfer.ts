import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { transfer } from "@lightprotocol/compressed-token";
import { extractKeypair } from "./createMint";

export async function transferLightTokens(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    destination: string;
    amount: number;
    decimals: number;
  },
): Promise<{ transactionSignature: string }> {
  const rpc = createRpc(agent.connection.rpcEndpoint);
  const payer = extractKeypair(agent);

  const mintPubkey = new PublicKey(params.mint);
  const destPubkey = new PublicKey(params.destination);
  const rawAmount = params.amount * 10 ** params.decimals;

  const transactionSignature = await transfer(
    rpc,
    payer,
    mintPubkey,
    rawAmount,
    payer,
    destPubkey,
  );

  return { transactionSignature };
}
