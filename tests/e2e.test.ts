import "dotenv/config";
import { Keypair } from "@solana/web3.js";
import { decode } from "bs58";
import { SolanaAgentKit, KeypairWallet } from "solana-agent-kit";
import { LightPlugin } from "../src/plugin";
import { createLightMint } from "../src/tools/createMint";
import { mintLightTokens } from "../src/tools/mintTo";
import { loadLightBalances } from "../src/tools/loadBalances";
import { transferLightTokens } from "../src/tools/transfer";
import { delegateLightTokens } from "../src/tools/delegate";
import { createLightAta } from "../src/tools/createAta";

const required = ["SOLANA_PRIVATE_KEY", "RPC_URL"] as const;
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in .env`);
    process.exit(1);
  }
}

const keypair = Keypair.fromSecretKey(decode(process.env.SOLANA_PRIVATE_KEY!));
const wallet = new KeypairWallet(keypair, process.env.RPC_URL!);
const agent = new SolanaAgentKit(wallet, process.env.RPC_URL!, {}).use(
  LightPlugin,
);

const results: { name: string; passed: boolean; detail: string }[] = [];

function pass(name: string, detail: string) {
  results.push({ name, passed: true, detail });
  console.log(`  PASS  ${name} — ${detail}`);
}

function fail(name: string, detail: string) {
  results.push({ name, passed: false, detail });
  console.log(`  FAIL  ${name} — ${detail}`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log("=== E2E Direct Tool Test (devnet) ===\n");
  console.log(`Wallet: ${wallet.publicKey.toBase58()}`);
  console.log();

  let mint = "";

  // 1. Create mint
  try {
    const res = await createLightMint(agent, { decimals: 6 });
    mint = res.mint;
    pass("createLightMint", `mint=${mint} tx=${res.transactionSignature}`);
  } catch (e: any) {
    fail("createLightMint", e.message);
    console.error("\nCannot continue without a mint. Exiting.");
    process.exit(1);
  }

  await sleep(2000);

  // 2. Mint tokens
  try {
    const res = await mintLightTokens(agent, {
      mint,
      destination: wallet.publicKey.toBase58(),
      amount: 1000,
      decimals: 6,
    });
    pass("mintLightTokens", `tx=${res.transactionSignature}`);
  } catch (e: any) {
    fail("mintLightTokens", e.message);
  }

  await sleep(2000);

  // 3. Load balances (post-mint)
  try {
    const res = await loadLightBalances(agent, { mint });
    const expected = "1000000000";
    if (res.total === expected) {
      pass("loadBalances (post-mint)", `total=${res.total}`);
    } else {
      fail("loadBalances (post-mint)", `expected ${expected}, got ${res.total}`);
    }
  } catch (e: any) {
    fail("loadBalances (post-mint)", e.message);
  }

  // 4. Transfer tokens
  const recipient = Keypair.generate().publicKey.toBase58();
  try {
    const res = await transferLightTokens(agent, {
      mint,
      destination: recipient,
      amount: 100,
      decimals: 6,
    });
    pass("transferLightTokens", `to=${recipient.slice(0, 8)}... tx=${res.transactionSignature}`);
  } catch (e: any) {
    fail("transferLightTokens", e.message);
  }

  await sleep(2000);

  // 5. Load balances (post-transfer)
  try {
    const res = await loadLightBalances(agent, { mint });
    const expected = "900000000";
    if (res.total === expected) {
      pass("loadBalances (post-transfer)", `total=${res.total}`);
    } else {
      fail("loadBalances (post-transfer)", `expected ${expected}, got ${res.total}`);
    }
  } catch (e: any) {
    fail("loadBalances (post-transfer)", e.message);
  }

  // 6. Delegate tokens
  const delegate = Keypair.generate().publicKey.toBase58();
  try {
    const res = await delegateLightTokens(agent, {
      mint,
      delegate,
      amount: 50,
      decimals: 6,
    });
    pass("delegateLightTokens", `delegate=${delegate.slice(0, 8)}... tx=${res.transactionSignature}`);
  } catch (e: any) {
    fail("delegateLightTokens", e.message);
  }

  // 7. Create ATA (validation-only for compressed tokens)
  try {
    const res = await createLightAta(agent, { mint });
    if (res.owner === wallet.publicKey.toBase58() && res.mint === mint) {
      pass("createLightAta", `owner=${res.owner.slice(0, 8)}... mint=${res.mint.slice(0, 8)}...`);
    } else {
      fail("createLightAta", `unexpected return: ${JSON.stringify(res)}`);
    }
  } catch (e: any) {
    fail("createLightAta", e.message);
  }

  // Summary
  console.log();
  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  console.log(`=== ${passed}/${total} PASSED ===`);

  // Note: wrap/unwrap require pre-existing SPL tokens in an ATA (separate setup)
  if (passed < total) process.exit(1);
}

main().catch((err) => {
  console.error("E2E test crashed:", err);
  process.exit(1);
});
