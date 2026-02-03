import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { wrapToLight } from "../tools/wrap";

export const wrapAction: Action = {
  name: "WRAP_TO_LIGHT",
  similes: [
    "wrap spl to light",
    "convert to light token",
    "wrap spl tokens",
    "wrap tokens to rent-free",
  ],
  description:
    "Wrap SPL or Token 2022 tokens into light token format.",
  examples: [
    [
      {
        input: { mint: "7nYX...", amount: 500, decimals: 9 },
        output: {
          status: "success",
          transactionSignature: "3xM2...",
        },
        explanation: "Wraps 500 SPL tokens into light token format.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("SPL/T22 token mint address"),
    amount: z.number().positive().describe("Amount to wrap (UI amount)"),
    decimals: z.number().int().min(0).describe("Token decimals"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await wrapToLight(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
