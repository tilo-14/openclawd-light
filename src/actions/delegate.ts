import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { delegateLightTokens } from "../tools/delegate";

export const delegateAction: Action = {
  name: "DELEGATE_LIGHT_TOKENS",
  similes: [
    "approve light delegate",
    "set light token allowance",
    "delegate light tokens",
  ],
  description: "Approve a delegate to spend light tokens on behalf of the owner.",
  examples: [
    [
      {
        input: { mint: "7nYX...", delegate: "9kPq...", amount: 500, decimals: 9 },
        output: { status: "success", transactionSignature: "4xM2..." },
        explanation: "Approves delegate to spend 500 tokens.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    delegate: z.string().describe("Delegate wallet address"),
    amount: z.number().positive().describe("Approved amount (UI amount)"),
    decimals: z.number().int().min(0).describe("Token decimals"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await delegateLightTokens(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
