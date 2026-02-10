import { SolanaAgentKit } from "solana-agent-kit";

export async function createNullifier(
  _agent: SolanaAgentKit,
  _params: {
    seed: string;
  },
): Promise<{ nullifier: string; transactionSignature: string }> {
  throw new Error(
    "[NOT IMPLEMENTED] createNullifier requires a deployed nullifier program on devnet.\n" +
    "\n" +
    "Nullifiers prevent duplicate operations using compressed accounts.\n" +
    "Implementation requires:\n" +
    "  1. Deploy the nullifier Anchor program (ID: Bw8aty8LJY5Kg2b6djghjWGwt6cBc1tVQUoreUehvVq4)\n" +
    "  2. Derive nullifier address with deriveAddressSeedV2() and deriveAddressV2()\n" +
    "     from @lightprotocol/stateless.js\n" +
    "  3. Get validity proof via rpc.getValidityProofV0()\n" +
    "  4. Submit transaction with PackedAccounts remaining accounts\n" +
    "\n" +
    "Reference: program-examples/zk/nullifier/\n" +
    "See: https://github.com/Lightprotocol/program-examples",
  );
}
