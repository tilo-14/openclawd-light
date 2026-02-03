import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { createLightAta } from "../tools/createAta";

export const createAtaAction: Action = {
  name: "CREATE_LIGHT_ATA",
  similes: [
    "create light token account",
    "create rent-free ata",
    "open light account",
  ],
  description:
    "Validate a wallet address for receiving light tokens. Light tokens do not require a separate ATA creation step.",
  examples: [
    [
      {
        input: { mint: "7nYX..." },
        output: { status: "success", ata: "3bKm..." },
        explanation:
          "Creates a Light Token ATA for the agent wallet.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Light Token mint address"),
    owner: z
      .string()
      .optional()
      .describe("Account owner pubkey. Defaults to agent wallet."),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await createLightAta(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
