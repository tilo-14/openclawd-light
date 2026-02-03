import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { transferLightTokens } from "../tools/transfer";

export const transferAction: Action = {
  name: "TRANSFER_LIGHT_TOKENS",
  similes: [
    "send light tokens",
    "transfer rent-free tokens",
    "move light tokens",
  ],
  description:
    "Transfer Light Tokens. Uses transferInterface for cross-format compatibility (Light, SPL, Token-2022).",
  examples: [
    [
      {
        input: {
          mint: "7nYX...",
          destination: "9kPq...",
          amount: 100,
          decimals: 9,
        },
        output: {
          status: "success",
          transactionSignature: "4xM2...",
        },
        explanation: "Transfers 100 tokens to the destination wallet.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    destination: z.string().describe("Destination wallet address"),
    amount: z.number().positive().describe("Number of tokens (UI amount)"),
    decimals: z.number().int().min(0).describe("Token decimals"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await transferLightTokens(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
