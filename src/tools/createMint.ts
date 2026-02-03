import { Keypair, PublicKey } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";
import { createRpc } from "@lightprotocol/stateless.js";
import { createMint } from "@lightprotocol/compressed-token";

export function extractKeypair(agent: SolanaAgentKit): Keypair {
  const wallet = agent.wallet as any;
  if (wallet.payer) return wallet.payer;
  if (wallet.keypair) return wallet.keypair;
  if (wallet._keypair) return wallet._keypair;
  if (wallet.secretKey) return Keypair.fromSecretKey(wallet.secretKey);
  throw new Error("Cannot extract Keypair from agent wallet.");
}

export async function createLightMint(
  agent: SolanaAgentKit,
  params: {
    decimals: number;
    mintAuthority?: string;
    freezeAuthority?: string | null;
  },
): Promise<{ mint: string; transactionSignature: string }> {
  const rpc = createRpc(agent.connection.rpcEndpoint);
  const payer = extractKeypair(agent);

  const mintAuth = params.mintAuthority
    ? new PublicKey(params.mintAuthority)
    : payer;
  const freezeAuth = params.freezeAuthority
    ? new PublicKey(params.freezeAuthority)
    : undefined;

  const { mint, transactionSignature } = await createMint(
    rpc,
    payer,
    mintAuth,
    params.decimals,
    undefined, // keypair
    undefined, // confirmOptions
    undefined, // tokenProgramId
    freezeAuth,
  );

  return { mint: mint.toBase58(), transactionSignature };
}
