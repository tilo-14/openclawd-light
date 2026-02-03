import "dotenv/config";
import { createInterface } from "readline";
import { randomUUID } from "crypto";
import { Keypair } from "@solana/web3.js";
import { decode } from "bs58";
import {
  SolanaAgentKit,
  KeypairWallet,
  createVercelAITools,
} from "solana-agent-kit";
import { createAnthropic } from "@ai-sdk/anthropic";
import { type CoreMessage, streamText } from "ai";
import { LightPlugin } from "../plugin";

// Validate env
const required = ["SOLANA_PRIVATE_KEY", "RPC_URL", "ANTHROPIC_API_KEY"] as const;
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in .env`);
    process.exit(1);
  }
}

const keypair = Keypair.fromSecretKey(decode(process.env.SOLANA_PRIVATE_KEY!));
const wallet = new KeypairWallet(keypair, process.env.RPC_URL!);

const agent = new SolanaAgentKit(wallet, process.env.RPC_URL!, {}).use(
  LightPlugin
);

const tools = createVercelAITools(agent, agent.actions);
const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

const SYSTEM_PROMPT = `You are a Solana AI agent specialized in Light Protocol light tokens.
Your wallet address is ${wallet.publicKey.toBase58()}.

You have these tools available:

CREATE_LIGHT_MINT — Create a new light token mint. Params: decimals (number).
CREATE_LIGHT_ATA — Validate a wallet can receive light tokens. Params: mint (string), owner (string).
MINT_LIGHT_TOKENS — Mint light tokens to a wallet. Params: mint (string), to (string), amount (number), decimals (number).
TRANSFER_LIGHT_TOKENS — Transfer light tokens. Params: mint (string), to (string), amount (number), decimals (number).
WRAP_TO_LIGHT — Wrap SPL tokens into light token format. Params: mint (string), amount (number), decimals (number).
UNWRAP_FROM_LIGHT — Unwrap light tokens back to SPL. Params: mint (string), amount (number), decimals (number).
DELEGATE_LIGHT_TOKENS — Approve a delegate for light tokens. Params: mint (string), delegate (string), amount (number), decimals (number).
LOAD_LIGHT_BALANCES — Check light token balances. Params: owner (string, optional), mint (string, optional).
BURN_LIGHT_TOKENS — Burn light tokens (requires CPI program).
FREEZE_LIGHT_ACCOUNT — Freeze a light token account (requires CPI program).
THAW_LIGHT_ACCOUNT — Thaw a frozen light token account (requires CPI program).

When the user asks to create a token, use CREATE_LIGHT_MINT.
When minting, the "to" address is a wallet public key (light tokens don't use ATAs).
Always confirm actions with transaction signatures.
If an operation fails, report the error clearly.`;

const messages: CoreMessage[] = [];

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  console.log("Light Protocol Agent (type 'exit' to quit)");
  console.log(`Wallet: ${wallet.publicKey.toBase58()}\n`);

  while (true) {
    const input = await question("You: ");
    if (input.trim().toLowerCase() === "exit") break;
    if (!input.trim()) continue;

    messages.push({ role: "user", content: input });

    const response = streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      tools,
      messages,
      system: SYSTEM_PROMPT,
      maxSteps: 10,
    });

    process.stdout.write("Agent: ");
    for await (const chunk of response.textStream) {
      process.stdout.write(chunk);
    }
    console.log();

    messages.push({ role: "assistant", content: await response.text });
  }

  rl.close();
  console.log("Goodbye.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
