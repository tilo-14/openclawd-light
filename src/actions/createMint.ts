import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { createLightMint } from "../tools/createMint";

export const createMintAction: Action = {
  name: "CREATE_LIGHT_MINT",
  similes: [
    "create rent-free mint",
    "create light token",
    "new light mint",
    "create light token mint",
  ],
  description:
    "Create a rent-free Light Token mint. Costs ~0.00001 SOL vs ~0.0015 SOL for SPL.",
  examples: [
    [
      {
        input: { decimals: 9 },
        output: {
          status: "success",
          mint: "7nYX...",
          transactionSignature: "5xK9...",
        },
        explanation: "Creates a Light Token mint with 9 decimals.",
      },
    ],
  ],
  schema: z.object({
    decimals: z
      .number()
      .int()
      .min(0)
      .max(9)
      .describe("Token decimals (0-9)"),
    mintAuthority: z
      .string()
      .optional()
      .describe("Mint authority pubkey. Defaults to agent wallet."),
    freezeAuthority: z
      .string()
      .optional()
      .describe("Freeze authority pubkey. Null for no freeze."),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await createLightMint(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
