import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import * as fs from "fs";
import * as path from "path";
import "dotenv/config";

const FUNDER_PATH = path.join(
  process.env.HOME || "~",
  ".config/solana/id.json"
);
const AGENT_PATH = path.join(process.cwd(), "agent-keypair.json");
const ENV_PATH = path.join(process.cwd(), ".env");
const TRANSFER_AMOUNT = 1 * LAMPORTS_PER_SOL;

async function main() {
  const rpcUrl =
    process.env.RPC_URL || "https://api.devnet.solana.com";

  // Load funder keypair from ~/.config/solana/id.json
  if (!fs.existsSync(FUNDER_PATH)) {
    console.error(`Funder keypair not found at ${FUNDER_PATH}`);
    process.exit(1);
  }
  const funderSecret = JSON.parse(fs.readFileSync(FUNDER_PATH, "utf8"));
  const funder = Keypair.fromSecretKey(Uint8Array.from(funderSecret));
  console.log(`Funder:  ${funder.publicKey.toBase58()}`);

  // Generate or load agent keypair
  let agent: Keypair;
  if (fs.existsSync(AGENT_PATH)) {
    const agentSecret = JSON.parse(fs.readFileSync(AGENT_PATH, "utf8"));
    agent = Keypair.fromSecretKey(Uint8Array.from(agentSecret));
    console.log(`Agent keypair already exists: ${agent.publicKey.toBase58()}`);
  } else {
    agent = Keypair.generate();
    fs.writeFileSync(AGENT_PATH, JSON.stringify(Array.from(agent.secretKey)));
    console.log(`Generated agent keypair: ${agent.publicKey.toBase58()}`);
  }

  // Transfer 1 SOL from funder to agent
  const connection = new Connection(rpcUrl, "confirmed");

  const funderBalance = await connection.getBalance(funder.publicKey);
  console.log(
    `Funder balance: ${(funderBalance / LAMPORTS_PER_SOL).toFixed(4)} SOL`
  );

  if (funderBalance < TRANSFER_AMOUNT + 5000) {
    console.error("Funder has insufficient balance for 1 SOL transfer + fees");
    process.exit(1);
  }

  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: funder.publicKey,
      toPubkey: agent.publicKey,
      lamports: TRANSFER_AMOUNT,
    })
  );

  const sig = await sendAndConfirmTransaction(connection, tx, [funder]);
  console.log(`Transferred 1 SOL -> ${agent.publicKey.toBase58()}`);
  console.log(`Tx: ${sig}`);

  const agentBalance = await connection.getBalance(agent.publicKey);
  console.log(
    `Agent balance: ${(agentBalance / LAMPORTS_PER_SOL).toFixed(4)} SOL`
  );

  // Write/update .env with the agent's private key (base58)
  const bs58 = await import("bs58");
  const agentPrivateKeyBase58 = bs58.encode(agent.secretKey);

  let envContent = "";
  if (fs.existsSync(ENV_PATH)) {
    envContent = fs.readFileSync(ENV_PATH, "utf8");
  }

  if (envContent.includes("SOLANA_PRIVATE_KEY=")) {
    envContent = envContent.replace(
      /SOLANA_PRIVATE_KEY=.*/,
      `SOLANA_PRIVATE_KEY=${agentPrivateKeyBase58}`
    );
  } else {
    envContent += `\nSOLANA_PRIVATE_KEY=${agentPrivateKeyBase58}\n`;
  }

  fs.writeFileSync(ENV_PATH, envContent);
  console.log(`\nUpdated .env with SOLANA_PRIVATE_KEY`);
  console.log("Done. Add your ANTHROPIC_API_KEY to .env to complete setup.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
