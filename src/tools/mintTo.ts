import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { mintTo } from "@lightprotocol/compressed-token";
import { extractKeypair } from "./createMint";

export async function mintLightTokens(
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

  const transactionSignature = await mintTo(
    rpc,
    payer,
    mintPubkey,
    destPubkey,
    payer,
    rawAmount,
  );

  return { transactionSignature };
}
