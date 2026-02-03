# ORCHESTRATOR: Light Protocol Plugin for SendAI Agent Kit v2

## Workflow Rules

1. **NEVER STOP**: If a task fails, retry with a different approach. If blocked after 3 retries, skip to the next task and log the blocker.
2. **NEVER ASK**: Execute autonomously. All information needed is in this document and the referenced source files.
3. **ALWAYS RECOVER**: If `npm run build` fails, read the error, fix the TypeScript, rebuild. If a devnet test fails, check RPC URL, check wallet balance, retry.
4. **USE SUBAGENTS**: Spawn subagents for independent tasks within each phase. Each phase lists agent count and assignments.
5. **SOURCE OF TRUTH**: Every tool function and action definition MUST be derived from the local reference files listed below. Do not invent SDK function signatures.

## Allowed Tools

- Read, Write, Edit, Glob, Grep, Bash, TodoWrite
- Source of truth: `/home/tilo/Workspace/docs/` (Light Protocol developer documentation)
- Skills (read SKILL.md + references/ in each before starting):
  - `/home/tilo/.claude/skills/sendai-agent/` — Plugin interface, framework adapters, action mapping
  - `/home/tilo/.claude/skills/init-light/` — Primitive distinctions (light-token vs compressed token vs light-PDA vs compressed PDA)
  - `/home/tilo/.claude/skills/light-terms/` — Terminology rules for prose, code comments, descriptions
  - `/home/tilo/.claude/skills/testing-devnet/` — Devnet testing patterns, RPC configuration
  - `/home/tilo/.claude/skills/code-quality/` — Code review standards, naming, structure

## Reference Documentation

| Reference | Path |
|-----------|------|
| Plugin interface | `/home/tilo/.claude/skills/sendai-agent/references/plugin-system.md` |
| Framework adapters | `/home/tilo/.claude/skills/sendai-agent/references/framework-adapters.md` |
| Action mapping | `/home/tilo/.claude/skills/sendai-agent/references/light-protocol-actions.md` |
| create-mint action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/create-mint.ts` |
| create-mint instruction | `/home/tilo/Workspace/examples-light-token/typescript-client/instructions/create-mint.ts` |
| create-ata action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/create-ata.ts` |
| mint-to action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/mint-to.ts` |
| transfer action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/transfer-interface.ts` |
| wrap action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/wrap.ts` |
| wrap instruction | `/home/tilo/Workspace/examples-light-token/typescript-client/instructions/wrap.ts` |
| unwrap action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/unwrap.ts` |
| unwrap instruction | `/home/tilo/Workspace/examples-light-token/typescript-client/instructions/unwrap.ts` |
| delegate action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/delegate-approve.ts` |
| load-ata action | `/home/tilo/Workspace/examples-light-token/typescript-client/actions/load-ata.ts` |
| burn program | `/home/tilo/Workspace/examples-light-token/programs/anchor/basic-instructions/burn/` |
| freeze program | `/home/tilo/Workspace/examples-light-token/programs/anchor/basic-instructions/freeze/` |
| thaw program | `/home/tilo/Workspace/examples-light-token/programs/anchor/basic-instructions/thaw/` |
| nullifier program | `/home/tilo/Workspace/program-examples/zk/nullifier/programs/nullifier/src/lib.rs` |
| nullifier TS test | `/home/tilo/Workspace/program-examples/zk/nullifier/ts-tests/nullifier.test.ts` |
| nullifier README | `/home/tilo/Workspace/program-examples/zk/nullifier/README.md` |

## Progress Logging

Each phase has a progress file in `create-agent/progress.txts/phase-NN.txt`.

**Agents MUST log every meaningful step** by appending lines to the file for their phase. Use Bash `echo >>` to append (never overwrite).

### Format

```
[HH:MM] STATUS target — detail
```

### STATUS values

| Status | Use when |
|--------|----------|
| START  | Beginning a file or task |
| DONE   | File written, test passed, build succeeded |
| FAIL   | Build error, test failure, SDK import missing |
| SKIP   | Task skipped (not needed or deferred) |
| NOTE   | Decision made, approach chosen, SDK detail discovered |
| BLOCK  | Stuck after 3 retries, logged to BLOCKERS.md |

### Rules

1. Log START before writing each file
2. Log DONE immediately after each file compiles or test passes
3. Log FAIL with the error message (one line, truncated)
4. Update the `# Status:` header line to IN_PROGRESS when starting, DONE or PARTIAL when finishing
5. Keep entries one line each — skimmable, not prose

### Example

```
[14:02] START src/tools/createMint.ts — writing tool function
[14:03] NOTE createMintInterface requires Keypair not Wallet — added extractKeypair helper
[14:04] DONE src/tools/createMint.ts — compiles clean
[14:04] START src/actions/createMint.ts — writing Action definition
[14:05] DONE src/actions/createMint.ts — compiles clean
[14:06] START npm run build — full build check
[14:06] DONE npm run build — exit 0, dist/ has 4 new files
[14:07] START devnet test — create mint with 9 decimals
[14:08] DONE devnet test — tx 4xK9...mNp confirmed
```

## When Stuck Protocol

1. Re-read the source file listed in the reference table for that action.
2. Search Light Protocol docs: `mcp__zkcompression__SearchLightProtocol` with the SDK function name.
3. Ask DeepWiki: `mcp__deepwiki__ask_question("Lightprotocol/light-protocol", "<your question>")`.
4. If still stuck after all three, write a `// TODO: <description>` comment, log the blocker in `BLOCKERS.md`, and continue.

## Project Structure (Final)

```
openclawd-light/
├── package.json
├── tsconfig.json
├── .env.example
├── src/
│   ├── index.ts                 # Barrel export
│   ├── plugin.ts                # LightPlugin definition
│   ├── tools/
│   │   ├── createMint.ts
│   │   ├── createAta.ts
│   │   ├── mintTo.ts
│   │   ├── transfer.ts
│   │   ├── wrap.ts
│   │   ├── unwrap.ts
│   │   ├── delegate.ts
│   │   ├── burn.ts
│   │   ├── freeze.ts
│   │   ├── thaw.ts
│   │   ├── loadBalances.ts
│   │   └── createNullifier.ts
│   ├── actions/
│   │   ├── createMint.ts
│   │   ├── createAta.ts
│   │   ├── mintTo.ts
│   │   ├── transfer.ts
│   │   ├── wrap.ts
│   │   ├── unwrap.ts
│   │   ├── delegate.ts
│   │   ├── burn.ts
│   │   ├── freeze.ts
│   │   ├── thaw.ts
│   │   ├── loadBalances.ts
│   │   └── createNullifier.ts
│   └── agent/
│       └── chatbot.ts
└── tests/
    ├── core-tokens.test.ts
    ├── interop.test.ts
    ├── management.test.ts
    ├── nullifier.test.ts
    └── agent.test.ts
```

## Phases

### Phase 1: Scaffold and Dependencies

- **Spec**: `01-scaffold-and-deps.md`
- **Agents**: 1
- **Files**: package.json, tsconfig.json, .env.example, src/index.ts, src/plugin.ts
- **Verification**: `npm install && npm run build` exits 0
- **Next**: Build passes with zero errors

### Phase 2: Core Token Actions

- **Spec**: `02-core-token-actions.md`
- **Agents**: 2
  - Agent 1: createMint tool+action, createAta tool+action
  - Agent 2: mintTo tool+action, transfer tool+action
- **Files**: 8 (4 tools, 4 actions)
- **Verification**: Build passes. Devnet: create mint -> create ATA -> mint 1000 -> transfer 100
- **Next**: All 4 actions registered, devnet test passes

### Phase 3: Interop Actions

- **Spec**: `03-interop-actions.md`
- **Agents**: 1
- **Files**: 4 (2 tools, 2 actions)
- **Verification**: Build passes. Devnet: wrap SPL -> verify Light balance -> unwrap -> verify SPL
- **Next**: Build passes, interop test passes

### Phase 4: Management Actions

- **Spec**: `04-management-actions.md`
- **Agents**: 3
  - Agent 1: delegate tool+action, loadBalances tool+action
  - Agent 2: burn tool+action
  - Agent 3: freeze tool+action, thaw tool+action
- **Files**: 10 (5 tools, 5 actions)
- **Verification**: Build passes. Each operation tested independently on devnet
- **Next**: All 5 management actions tested

### Phase 5: Nullifier Action

- **Spec**: `05-nullifier-action.md`
- **Agents**: 1
- **Files**: 2 (1 tool, 1 action)
- **Verification**: Build passes. Create nullifier -> duplicate fails
- **Next**: Nullifier test passes

### Phase 6: Agent Integration

- **Spec**: `06-agent-integration.md`
- **Agents**: 1
- **Files**: 2 (chatbot.ts, agent.test.ts)
- **Verification**: Interactive chatbot executes Light Token commands via natural language
- **Next**: End-to-end agent test passes
