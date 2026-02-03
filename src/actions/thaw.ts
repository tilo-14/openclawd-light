import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { thawLightAccount } from "../tools/thaw";

export const thawAction: Action = {
  name: "THAW_LIGHT_ACCOUNT",
  similes: [
    "thaw light account",
    "unfreeze light tokens",
    "unlock light account",
  ],
  description: "Thaw a frozen light token account. Requires freeze authority and a deployed CPI program.",
  examples: [
    [
      {
        input: { mint: "7nYX...", account: "3bKm..." },
        output: { status: "success", transactionSignature: "7mN3..." },
        explanation: "Thaws the specified frozen light token account.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    account: z.string().describe("Account to thaw"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await thawLightAccount(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
