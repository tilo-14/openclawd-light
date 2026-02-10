import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { createNullifier } from "../tools/createNullifier";

export const createNullifierAction: Action = {
  name: "CREATE_NULLIFIER",
  similes: [
    "create nullifier",
    "prevent duplicate",
    "replay protection",
  ],
  description:
    "Create a rent-free nullifier to prevent duplicate operations. Requires a deployed nullifier program.",
  examples: [
    [
      {
        input: { seed: "claim-12345" },
        output: {
          status: "success",
          nullifier: "7nYX...",
          transactionSignature: "5xK9...",
        },
        explanation: "Creates a nullifier from the given seed to prevent duplicate claims.",
      },
    ],
  ],
  schema: z.object({
    seed: z.string().min(1).describe("Unique seed for nullifier derivation"),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await createNullifier(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
