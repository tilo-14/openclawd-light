import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { freezeLightAccount } from "../tools/freeze";

export const freezeAction: Action = {
  name: "FREEZE_LIGHT_ACCOUNT",
  similes: [
    "freeze light account",
    "lock light tokens",
    "freeze light token account",
  ],
  description: "Freeze a light token account. Requires freeze authority and a deployed CPI program.",
  examples: [
    [
      {
        input: { mint: "7nYX...", account: "3bKm..." },
        output: { status: "success", transactionSignature: "2kP9..." },
        explanation: "Freezes the specified light token account.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    account: z.string().describe("Account to freeze"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await freezeLightAccount(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
