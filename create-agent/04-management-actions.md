# Phase 4: Management Actions

## Objective

Implement 5 tools + 5 actions: DELEGATE_LIGHT_TOKENS, BURN_LIGHT_TOKENS, FREEZE_LIGHT_ACCOUNT, THAW_LIGHT_ACCOUNT, LOAD_LIGHT_BALANCES.

## Source of Truth

| Action | Source File |
|--------|------------|
| DELEGATE_LIGHT_TOKENS | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/delegate-approve.ts` |
| BURN_LIGHT_TOKENS | `/home/tilo/Workspace/examples-light-token/programs/anchor/basic-instructions/burn/` |
| FREEZE_LIGHT_ACCOUNT | `/home/tilo/Workspace/examples-light-token/programs/anchor/basic-instructions/freeze/` |
| THAW_LIGHT_ACCOUNT | `/home/tilo/Workspace/examples-light-token/programs/anchor/basic-instructions/thaw/` |
| LOAD_LIGHT_BALANCES | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/load-ata.ts` |
| Action mapping | `/home/tilo/.claude/skills/sendai-agent/references/light-protocol-actions.md` |

## Agents: 3

- Agent 1: delegate tool+action, loadBalances tool+action
- Agent 2: burn tool+action
- Agent 3: freeze tool+action, thaw tool+action

## Key SDK Details

### Delegate

From `delegate-approve.ts`:
- `approve(rpc, payer, mint, amount, owner, delegate)`
- Import: `import { approve } from "@lightprotocol/compressed-token"`

### Burn, Freeze, Thaw

These exist as Anchor CPI programs in the source. For the TS client:

1. First try: `import { burn } from "@lightprotocol/compressed-token"` (same for freeze, thaw)
2. If not exported, search: `mcp__zkcompression__SearchLightProtocol("burn compressed token typescript")`
3. If still unavailable, construct instruction manually from the Anchor program pattern

From Rust sources:
- burn: `BurnCpi { source, mint, amount, authority, system_program }.invoke()`
- freeze: `FreezeCpi { token_account, mint, freeze_authority }.invoke()`
- thaw: `ThawCpi { token_account, mint, freeze_authority }.invoke()`

### Load Balances

From `load-ata.ts`:
- `loadAta(rpc, lightTokenAta, payer, mint, authority)` loads compressed tokens into the Light Token ATA
- Derive ATA: `getAssociatedTokenAddressInterface(mint, owner)`

## Files

### Agent 1

#### src/tools/delegate.ts

Params: `{ mint, delegate, amount, decimals }`
Returns: `{ transactionSignature: string }`
Call: `approve(rpc, payer, mint, rawAmount, payer, delegatePubkey)`

#### src/actions/delegate.ts

Action name: `DELEGATE_LIGHT_TOKENS`
Similes: `["approve light delegate", "set light token allowance", "delegate light tokens"]`
Schema: `{ mint, delegate, amount, decimals }`

#### src/tools/loadBalances.ts

Params: `{ mint, owner? }`
Returns: `{ transactionSignature: string, lightTokenAta: string }`
Call: `loadAta(rpc, lightTokenAta, payer, mint, payer)`

#### src/actions/loadBalances.ts

Action name: `LOAD_LIGHT_BALANCES`
Similes: `["check light balance", "load light tokens", "activate compressed tokens", "load ata"]`
Schema: `{ mint, owner? }`

### Agent 2

#### src/tools/burn.ts

Params: `{ mint, amount, decimals }`
Returns: `{ transactionSignature: string }`
First try: `burn(rpc, payer, mint, rawAmount, authority)`
Fallback: search Light docs, then manual instruction

#### src/actions/burn.ts

Action name: `BURN_LIGHT_TOKENS`
Similes: `["burn light tokens", "destroy light tokens", "reduce light supply"]`
Schema: `{ mint, amount, decimals }`

### Agent 3

#### src/tools/freeze.ts

Params: `{ mint, account }`
Returns: `{ transactionSignature: string }`
First try: `freeze(rpc, payer, mint, account, freezeAuthority)`

#### src/actions/freeze.ts

Action name: `FREEZE_LIGHT_ACCOUNT`
Similes: `["freeze light account", "lock light tokens", "freeze light token account"]`
Schema: `{ mint, account }`

#### src/tools/thaw.ts

Params: `{ mint, account }`
Returns: `{ transactionSignature: string }`
First try: `thaw(rpc, payer, mint, account, freezeAuthority)`

#### src/actions/thaw.ts

Action name: `THAW_LIGHT_ACCOUNT`
Similes: `["thaw light account", "unfreeze light tokens", "unlock light account"]`
Schema: `{ mint, account }`

## After All Agents Complete

Update `src/plugin.ts`: add all 5 tools to methods, all 5 actions to actions array.
Update `src/index.ts`: add all 5 tool exports.

## Verification

### Build

```bash
cd /home/tilo/Workspace/openclawd-light && npm run build
```

### Devnet Test

Write `tests/management.test.ts`:

1. **Delegate**: Create mint -> mint tokens -> approve delegate for 500 -> verify tx
2. **Burn**: Create mint -> mint tokens -> burn 250 -> verify tx
3. **Freeze/Thaw**: Create mint with freeze authority -> create ATA -> mint -> freeze -> thaw -> verify
4. **LoadBalances**: Create mint -> mint compressed tokens -> loadAta -> verify tx

Run: `npx ts-node tests/management.test.ts`

## Next Phase

Proceed to Phase 5 when build passes and management tests pass.
