import { SolanaAgentKit } from "solana-agent-kit";

export async function thawLightAccount(
  _agent: SolanaAgentKit,
  _params: {
    mint: string;
    account: string;
  },
): Promise<{ transactionSignature: string }> {
  throw new Error(
    "[NOT IMPLEMENTED] thawLightAccount requires a deployed Anchor CPI program.\n" +
    "\n" +
    "@lightprotocol/compressed-token v0.22.0 does not export a thaw() function.\n" +
    "Thawing compressed token accounts requires:\n" +
    "  1. Deploy an Anchor program that invokes ThawCpi from light_token::instruction\n" +
    "  2. The mint must have been created with a freezeAuthority\n" +
    "  3. Reference: examples-light-token/programs/anchor/basic-instructions/thaw/\n" +
    "\n" +
    "See: https://github.com/Lightprotocol/program-examples",
  );
}
