import { Action, SolanaAgentKit } from "solana-agent-kit";
import { z } from "zod";
import { loadLightBalances } from "../tools/loadBalances";

export const loadBalancesAction: Action = {
  name: "LOAD_LIGHT_BALANCES",
  similes: [
    "check light balance",
    "load light tokens",
    "get light token balance",
    "load ata",
  ],
  description: "Load light token balances for a given mint and owner.",
  examples: [
    [
      {
        input: { mint: "7nYX..." },
        output: { status: "success", total: "1000000000" },
        explanation: "Loads light token balances for the agent wallet.",
      },
    ],
  ],
  schema: z.object({
    mint: z.string().describe("Token mint address"),
    owner: z.string().optional().describe("Wallet to check. Defaults to agent wallet."),
  }),
  handler: async (agent: SolanaAgentKit, input: Record<string, any>) => {
    try {
      const result = await loadLightBalances(agent, input as any);
      return { status: "success", ...result };
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  },
};
