import "dotenv/config";
import { Keypair } from "@solana/web3.js";
import { decode } from "bs58";
import {
  SolanaAgentKit,
  KeypairWallet,
  createVercelAITools,
} from "solana-agent-kit";
import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { LightPlugin } from "../src/plugin";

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

const SYSTEM = `You are a Solana AI agent with Light Protocol light token tools.
Your wallet: ${wallet.publicKey.toBase58()}.
When you create a mint, always report the mint address.
When you mint or transfer tokens, always report the transaction signature.`;

async function ask(prompt: string): Promise<string> {
  const result = await generateText({
    model: anthropic("claude-sonnet-4-20250514"),
    tools,
    system: SYSTEM,
    prompt,
    maxSteps: 10,
  });
  return result.text;
}

async function main() {
  console.log("=== Agent Integration Test ===\n");
  console.log(`Wallet: ${wallet.publicKey.toBase58()}`);
  console.log(`Actions registered: ${agent.actions.length}`);
  console.log();

  // Test 1: Create a mint
  console.log("--- Test 1: Create Mint ---");
  const createResult = await ask(
    "Create a new light token mint with 6 decimals."
  );
  console.log("Response:", createResult);

  // Extract mint address from response (base58 public key pattern)
  const mintMatch = createResult.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/);
  if (!mintMatch) {
    console.error("FAIL: No mint address found in response");
    process.exit(1);
  }
  const mintAddress = mintMatch[0];
  console.log(`Extracted mint: ${mintAddress}\n`);

  // Test 2: Mint tokens
  console.log("--- Test 2: Mint Tokens ---");
  const mintResult = await ask(
    `Mint 500 tokens (6 decimals) of mint ${mintAddress} to my wallet ${wallet.publicKey.toBase58()}.`
  );
  console.log("Response:", mintResult);

  if (!mintResult.toLowerCase().includes("success") && !mintResult.match(/[1-9A-HJ-NP-Za-km-z]{64,}/)) {
    console.warn("WARN: Response may not contain a transaction signature");
  }
  console.log();

  // Test 3: Transfer tokens
  console.log("--- Test 3: Transfer Tokens ---");
  const recipient = Keypair.generate().publicKey.toBase58();
  const transferResult = await ask(
    `Transfer 50 tokens (6 decimals) of mint ${mintAddress} to ${recipient}.`
  );
  console.log("Response:", transferResult);

  if (!transferResult.toLowerCase().includes("success") && !transferResult.match(/[1-9A-HJ-NP-Za-km-z]{64,}/)) {
    console.warn("WARN: Response may not contain a transaction signature");
  }
  console.log();

  console.log("=== All 3 tests completed ===");
}

main().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
