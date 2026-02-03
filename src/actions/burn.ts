import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { burnLightTokens } from "../tools/burn";

export const burnAction: Action = {
  name: "BURN_LIGHT_TOKENS",
  similes: [
    "burn light tokens",
    "destroy light tokens",
    "reduce light supply",
  ],
  description: "Permanently burn light tokens. Requires a deployed CPI burn program.",
  examples: [
    [
      {
        input: { mint: "7nYX...", amount: 250, decimals: 9 },
        output: { status: "success", transactionSignature: "5xK9..." },
        explanation: "Burns 250 light tokens.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    amount: z.number().positive().describe("Amount to burn (UI amount)"),
    decimals: z.number().int().min(0).describe("Token decimals"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await burnLightTokens(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
