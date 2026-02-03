import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { mintLightTokens } from "../tools/mintTo";

export const mintToAction: Action = {
  name: "MINT_LIGHT_TOKENS",
  similes: [
    "mint light tokens",
    "issue rent-free tokens",
    "mint to light account",
  ],
  description:
    "Mint tokens to a Light Token associated token account.",
  examples: [
    [
      {
        input: {
          mint: "7nYX...",
          destination: "3bKm...",
          amount: 1000,
          decimals: 9,
        },
        output: {
          status: "success",
          transactionSignature: "5xK9...",
        },
        explanation: "Mints 1000 tokens to the destination Light Token ATA.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Light Token mint address"),
    destination: z.string().describe("Destination wallet address"),
    amount: z.number().positive().describe("Number of tokens to mint (UI amount)"),
    decimals: z.number().int().min(0).describe("Token decimals"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await mintLightTokens(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
