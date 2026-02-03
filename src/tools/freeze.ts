import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { extractKeypair } from "./createMint";

export async function freezeLightAccount(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    account: string;
  },
): Promise<{ transactionSignature: string }> {
  const _rpc = createRpc(agent.connection.rpcEndpoint);
  const _payer = extractKeypair(agent);
  const _mintPubkey = new PublicKey(params.mint);
  const _accountPubkey = new PublicKey(params.account);

  // TODO: Freeze requires a deployed CPI program (freeze instruction via CompressedTokenProgram).
  // The convenience SDK does not export a top-level freeze function.
  throw new Error(
    "Freeze is not yet supported. Requires a deployed CPI freeze program on devnet.",
  );
}
