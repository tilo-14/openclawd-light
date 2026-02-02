# openclawd-light

Light Protocol plugin for the SendAI Solana Agent Kit v2. Exposes rent-free token operations, SPL/T22 interop, token management, and nullifiers as AI-agent-callable actions.

## Architecture

```
Agent (SolanaAgentKit)
  └── .use(LightPlugin)
        ├── methods: 12 tool functions (programmatic API)
        ├── actions: 12 Action definitions (AI-facing, Zod-validated)
        └── Vercel AI SDK / LangChain / OpenAI Agents adapter
```

## Actions

| Action | Category | Light SDK Function |
|--------|----------|--------------------|
| CREATE_LIGHT_MINT | Token | `createMintInterface()` |
| CREATE_LIGHT_ATA | Token | `getOrCreateAtaInterface()` |
| MINT_LIGHT_TOKENS | Token | `mintToInterface()` |
| TRANSFER_LIGHT_TOKENS | Token | `transferInterface()` |
| WRAP_TO_LIGHT | Interop | `wrap()` |
| UNWRAP_FROM_LIGHT | Interop | `unwrap()` |
| DELEGATE_LIGHT_TOKENS | Management | `approve()` |
| BURN_LIGHT_TOKENS | Management | `burn()` |
| FREEZE_LIGHT_ACCOUNT | Management | `freeze()` |
| THAW_LIGHT_ACCOUNT | Management | `thaw()` |
| LOAD_LIGHT_BALANCES | Management | `loadAta()` |
| CREATE_NULLIFIER | Security | Nullifier program CPI |

## Implementation Phases

| Phase | Spec | Status |
|-------|------|--------|
| 1. Scaffold | [01-scaffold-and-deps.md](01-scaffold-and-deps.md) | Pending |
| 2. Core tokens | [02-core-token-actions.md](02-core-token-actions.md) | Pending |
| 3. Interop | [03-interop-actions.md](03-interop-actions.md) | Pending |
| 4. Management | [04-management-actions.md](04-management-actions.md) | Pending |
| 5. Nullifier | [05-nullifier-action.md](05-nullifier-action.md) | Pending |
| 6. Agent | [06-agent-integration.md](06-agent-integration.md) | Pending |

Orchestrator: [ORCHESTRATOR.md](ORCHESTRATOR.md)

## Source of Truth

| Resource | Path |
|----------|------|
| Light Token TS examples | `/home/tilo/Workspace/examples-light-token/typescript-client/` |
| Nullifier program | `/home/tilo/Workspace/program-examples/zk/nullifier/` |
| SendAI skill references | `/home/tilo/.claude/skills/sendai-agent/references/` |
