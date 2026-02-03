import { PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { extractKeypair } from "./createMint";

export async function loadLightBalances(
  agent: SolanaAgentKit,
  params: {
    mint: string;
    owner?: string;
  },
): Promise<{ balances: Array<{ amount: string }>; total: string }> {
  const rpc = createRpc(agent.connection.rpcEndpoint);
  const payer = extractKeypair(agent);

  const mintPubkey = new PublicKey(params.mint);
  const ownerPubkey = params.owner
    ? new PublicKey(params.owner)
    : payer.publicKey;

  const result = await rpc.getCompressedTokenBalancesByOwner(ownerPubkey, {
    mint: mintPubkey,
  });

  const balances = result.items.map((item: any) => ({
    amount: item.balance.toString(),
  }));

  const total = result.items
    .reduce((sum: bigint, item: any) => sum + BigInt(item.balance.toString()), 0n)
    .toString();

  return { balances, total };
}
