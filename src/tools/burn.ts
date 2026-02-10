import { SolanaAgentKit } from "solana-agent-kit";

export async function burnLightTokens(
  _agent: SolanaAgentKit,
  _params: {
    mint: string;
    amount: number;
    decimals: number;
  },
): Promise<{ transactionSignature: string }> {
  throw new Error(
    "[NOT IMPLEMENTED] burnLightTokens requires a deployed Anchor CPI program.\n" +
    "\n" +
    "@lightprotocol/compressed-token v0.22.0 does not export a burn() function.\n" +
    "Burning compressed tokens requires:\n" +
    "  1. Deploy an Anchor program that invokes BurnCpi from light_token::instruction\n" +
    "  2. Reference: examples-light-token/programs/anchor/basic-instructions/burn/\n" +
    "  3. Call the deployed program from this tool with the token account and proof\n" +
    "\n" +
    "See: https://github.com/Lightprotocol/program-examples",
  );
}
