import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { compress } from "@lightprotocol/compressed-token";
import {
  getAssociatedTokenAddress,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token";
import { extractKeypair } from "./createMint";

export async function wrapToLight(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    amount: number;
    decimals: number;
  },
): Promise<{ transactionSignature: string }> {
  const rpc = createRpc(agent.connection.rpcEndpoint);
  const payer = extractKeypair(agent);

  const mintPubkey = new PublicKey(params.mint);
  const rawAmount = params.amount * 10 ** params.decimals;

  const splAta = await getAssociatedTokenAddress(
    mintPubkey,
    payer.publicKey,
    false,
    TOKEN_2022_PROGRAM_ID,
  );

  const transactionSignature = await compress(
    rpc,
    payer,
    mintPubkey,
    rawAmount,
    payer,
    splAta,
    payer.publicKey,
  );

  return { transactionSignature };
}
