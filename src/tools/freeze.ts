import { SolanaAgentKit } from "solana-agent-kit";

export async function freezeLightAccount(
  _agent: SolanaAgentKit,
  _params: {
    mint: string;
    account: string;
  },
): Promise<{ transactionSignature: string }> {
  throw new Error(
    "[NOT IMPLEMENTED] freezeLightAccount requires a deployed Anchor CPI program.\n" +
    "\n" +
    "@lightprotocol/compressed-token v0.22.0 does not export a freeze() function.\n" +
    "Freezing compressed token accounts requires:\n" +
    "  1. Deploy an Anchor program that invokes FreezeCpi from light_token::instruction\n" +
    "  2. The mint must have been created with a freezeAuthority\n" +
    "  3. Reference: examples-light-token/programs/anchor/basic-instructions/freeze/\n" +
    "\n" +
    "See: https://github.com/Lightprotocol/program-examples",
  );
}
