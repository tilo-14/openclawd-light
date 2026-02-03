# Phase 3: Interop Actions

## Objective

Implement 2 tools + 2 actions: WRAP_TO_LIGHT (SPL/T22 -> Light Token), UNWRAP_FROM_LIGHT (Light Token -> SPL/T22).

## Source of Truth

Read BEFORE writing code:

| Action | Action-level API | Instruction-level API |
|--------|-----------------|----------------------|
| WRAP_TO_LIGHT | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/wrap.ts` | `/home/tilo/Workspace/examples-light-token/typescript-client/instructions/wrap.ts` |
| UNWRAP_FROM_LIGHT | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/unwrap.ts` | `/home/tilo/Workspace/examples-light-token/typescript-client/instructions/unwrap.ts` |
| Action mapping | `/home/tilo/.claude/skills/sendai-agent/references/light-protocol-actions.md` |

## Agents: 1

## Key SDK Details

### Wrap

`wrap(rpc, payer, splAta, lightTokenAta, authority, mint, amount)`

From `actions/wrap.ts`:
- Wraps SPL/Token 2022 tokens into Light Token format
- SPL tokens must exist in a Token 2022 ATA
- Light Token ATA must exist (create idempotently first)
- Derives SPL ATA via `getAssociatedTokenAddress(mint, owner, false, TOKEN_2022_PROGRAM_ID)`
- Derives Light Token ATA via `getAssociatedTokenAddressInterface(mint, owner)`

### Unwrap

`unwrap(rpc, payer, splAta, authority, mint, amount)`

From `actions/unwrap.ts`:
- Unwraps Light Tokens back to SPL/Token 2022 format
- SPL ATA must exist (create if needed)
- Import path may differ: check for `@lightprotocol/compressed-token` or `@lightprotocol/compressed-token/unified`

## Files

### src/tools/wrap.ts

Params: `{ mint: string, amount: number, decimals: number }`
Returns: `{ transactionSignature: string }`

Steps:
1. `createRpc(agent.connection.rpcEndpoint)`
2. `extractKeypair(agent)`
3. Ensure Light Token ATA exists: `createAtaInterfaceIdempotent(rpc, payer, mint, owner)`
4. Derive SPL ATA: `getAssociatedTokenAddress(mint, owner, false, TOKEN_2022_PROGRAM_ID)`
5. Derive Light Token ATA: `getAssociatedTokenAddressInterface(mint, owner)`
6. `wrap(rpc, payer, splAta, lightAta, payer, mint, rawAmount)`

### src/actions/wrap.ts

Action name: `WRAP_TO_LIGHT`
Similes: `["wrap spl to light", "convert to light token", "compress spl tokens", "wrap tokens to rent-free"]`
Description: "Wrap SPL or Token 2022 tokens into rent-free Light Token format."
Schema: `{ mint, amount, decimals }`

### src/tools/unwrap.ts

Params: `{ mint: string, amount: number, decimals: number }`
Returns: `{ transactionSignature: string }`

Steps:
1. `createRpc(agent.connection.rpcEndpoint)`
2. `extractKeypair(agent)`
3. Derive SPL ATA, create if not exists
4. `unwrap(rpc, payer, splAta, payer, mint, rawAmount)`

### src/actions/unwrap.ts

Action name: `UNWRAP_FROM_LIGHT`
Similes: `["unwrap light to spl", "decompress light tokens", "convert from light", "unwrap to spl tokens"]`
Description: "Unwrap Light Tokens back to SPL or Token 2022 format."
Schema: `{ mint, amount, decimals }`

## After Agent Completes

Update `src/plugin.ts`: add wrap/unwrap to methods and actions.
Update `src/index.ts`: add wrap/unwrap exports.

## Verification

### Build

```bash
cd /home/tilo/Workspace/openclawd-light && npm run build
```

### Devnet Test

Write `tests/interop.test.ts`:

1. Create mint and mint 200 tokens to Light Token ATA (reuse Phase 2 tools)
2. Unwrap 100 to SPL
3. Wrap 50 back to Light
4. Verify transaction signatures

Run: `npx ts-node tests/interop.test.ts`

## Next Phase

Proceed to Phase 4 when build passes and interop test completes wrap + unwrap.
