# Phase 2: Core Token Actions

## Objective

Implement 4 tools + 4 actions: CREATE_LIGHT_MINT, CREATE_LIGHT_ATA, MINT_LIGHT_TOKENS, TRANSFER_LIGHT_TOKENS.

## Source of Truth

Read BEFORE writing code:

| Action | Source File |
|--------|------------|
| CREATE_LIGHT_MINT | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/create-mint.ts` |
| CREATE_LIGHT_ATA | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/create-ata.ts` |
| MINT_LIGHT_TOKENS | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/mint-to.ts` |
| TRANSFER_LIGHT_TOKENS | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/transfer-interface.ts` |
| Action mapping | `/home/tilo/.claude/skills/sendai-agent/references/light-protocol-actions.md` |
| Plugin interface | `/home/tilo/.claude/skills/sendai-agent/references/plugin-system.md` |

## Agents: 2

- Agent 1: createMint (tool+action), createAta (tool+action)
- Agent 2: mintTo (tool+action), transfer (tool+action)

## Architecture

Each action has two files:

1. **Tool** (`src/tools/<name>.ts`): Pure function receiving `SolanaAgentKit` + typed params. Calls Light SDK. Returns typed result.
2. **Action** (`src/actions/<name>.ts`): Exports `Action` object with name, similes, description, examples, Zod schema, handler. Handler wraps tool call with try/catch.

### Keypair Extraction

Light SDK convenience functions (`createMintInterface`, `transferInterface`, etc.) require a `Keypair` for signing. `SolanaAgentKit.wallet` is a `BaseWallet`, not a `Keypair`.

Create a shared helper `extractKeypair(agent)`:

```typescript
import { Keypair } from "@solana/web3.js";
import { SolanaAgentKit } from "solana-agent-kit";

export function extractKeypair(agent: SolanaAgentKit): Keypair {
  const wallet = agent.wallet as any;
  if (wallet.payer) return wallet.payer;
  if (wallet.keypair) return wallet.keypair;
  if (wallet._keypair) return wallet._keypair;
  if (wallet.secretKey) return Keypair.fromSecretKey(wallet.secretKey);
  throw new Error("Cannot extract Keypair from agent wallet.");
}
```

Place in `src/tools/createMint.ts` and re-export for other tools.

### RPC Connection

Always use `createRpc(agent.connection.rpcEndpoint)` from `@lightprotocol/stateless.js` instead of `agent.connection` directly. Light SDK requires its own Rpc wrapper for compression-specific RPC methods.

## Files

### src/tools/createMint.ts

Read source: `/home/tilo/Workspace/examples-light-token/typescript-client/actions/create-mint.ts`

SDK call: `createMintInterface(rpc, payer, mintAuthority, freezeAuthority, decimals, keypair, confirmOptions, programId, tokenMetadata)`

Params:
- `decimals`: number (required)
- `mintAuthority`: string (optional, defaults to agent wallet)
- `freezeAuthority`: string | null (optional)
- `name`, `symbol`, `uri`: string (optional, for metadata)

Returns: `{ mint: string, transactionSignature: string }`

### src/actions/createMint.ts

Action name: `CREATE_LIGHT_MINT`
Similes: `["create rent-free mint", "create light token", "new light mint", "create compressed token mint"]`
Schema: `{ decimals, mintAuthority?, freezeAuthority?, name?, symbol?, uri? }`

### src/tools/createAta.ts

Read source: `/home/tilo/Workspace/examples-light-token/typescript-client/actions/create-ata.ts`

SDK call: `createAtaInterface(rpc, payer, mint, owner)` or `getOrCreateAtaInterface(rpc, payer, mint, owner)`

Params:
- `mint`: string (required)
- `owner`: string (optional, defaults to agent wallet)

Returns: `{ ata: string, transactionSignature: string }`

### src/actions/createAta.ts

Action name: `CREATE_LIGHT_ATA`
Similes: `["create light token account", "create rent-free ata", "open light account"]`
Schema: `{ mint, owner? }`

### src/tools/mintTo.ts

Read source: `/home/tilo/Workspace/examples-light-token/typescript-client/actions/mint-to.ts`

SDK calls:
1. `getAssociatedTokenAddressInterface(mint, destination)` to derive ATA
2. `mintToInterface(rpc, payer, mint, destinationAta, authority, rawAmount)` where `rawAmount = amount * 10^decimals`

Params:
- `mint`: string (required)
- `destination`: string (required, wallet address)
- `amount`: number (required, UI amount)
- `decimals`: number (required)

Returns: `{ transactionSignature: string }`

### src/actions/mintTo.ts

Action name: `MINT_LIGHT_TOKENS`
Similes: `["mint light tokens", "issue rent-free tokens", "mint to light account"]`
Schema: `{ mint, destination, amount, decimals }`

### src/tools/transfer.ts

Read source: `/home/tilo/Workspace/examples-light-token/typescript-client/actions/transfer-interface.ts`

SDK calls:
1. Derive sender ATA: `getAssociatedTokenAddressInterface(mint, payer.publicKey)`
2. Derive recipient ATA: `getAssociatedTokenAddressInterface(mint, destination)`
3. `transferInterface(rpc, payer, senderAta, mint, recipientAta, owner, rawAmount)`

Params:
- `mint`: string (required)
- `destination`: string (required, wallet address)
- `amount`: number (required, UI amount)
- `decimals`: number (required)

Returns: `{ transactionSignature: string }`

### src/actions/transfer.ts

Action name: `TRANSFER_LIGHT_TOKENS`
Similes: `["send light tokens", "transfer rent-free tokens", "move light tokens"]`
Schema: `{ mint, destination, amount, decimals }`

## After Both Agents Complete

### Update src/plugin.ts

Import all 4 tools into `methods` and all 4 actions into `actions`.

### Update src/index.ts

Add exports for all 4 tool functions.

## Verification

### Build

```bash
cd /home/tilo/Workspace/openclawd-light && npm run build
```

### Devnet Test

Write `tests/core-tokens.test.ts`:

1. Create mint (9 decimals)
2. Create ATA for agent wallet
3. Mint 1000 tokens
4. Create ATA for a random recipient
5. Transfer 100 tokens to recipient

Run: `npx ts-node tests/core-tokens.test.ts`

All operations complete with transaction signatures printed.

## Next Phase

Proceed to Phase 3 when build passes and devnet test completes all 4 operations.
