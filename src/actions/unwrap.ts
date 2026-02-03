import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { unwrapFromLight } from "../tools/unwrap";

export const unwrapAction: Action = {
  name: "UNWRAP_FROM_LIGHT",
  similes: [
    "unwrap light to spl",
    "decompress light tokens",
    "convert from light",
    "unwrap to spl tokens",
  ],
  description:
    "Unwrap light tokens back to SPL or Token 2022 format.",
  examples: [
    [
      {
        input: { mint: "7nYX...", amount: 100, decimals: 9 },
        output: {
          status: "success",
          transactionSignature: "5kP7...",
        },
        explanation: "Unwraps 100 light tokens back to SPL format.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    amount: z.number().positive().describe("Amount to unwrap (UI amount)"),
    decimals: z.number().int().min(0).describe("Token decimals"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await unwrapFromLight(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
