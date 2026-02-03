import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { extractKeypair } from "./createMint";

export async function burnLightTokens(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    amount: number;
    decimals: number;
  },
): Promise<{ transactionSignature: string }> {
  const _rpc = createRpc(agent.connection.rpcEndpoint);
  const _payer = extractKeypair(agent);
  const _mintPubkey = new PublicKey(params.mint);
  const _rawAmount = params.amount * 10 ** params.decimals;

  // TODO: Burn requires a deployed CPI program (burn instruction via CompressedTokenProgram).
  // The convenience SDK does not export a top-level burn function.
  // Implement when the burn CPI program is deployed on devnet.
  throw new Error(
    "Burn is not yet supported. Requires a deployed CPI burn program on devnet.",
  );
}
