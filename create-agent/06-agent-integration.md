# Phase 6: Agent Integration

## Objective

Wire up a Vercel AI SDK chatbot that registers LightPlugin, responds to natural language, and executes Light Token operations end-to-end.

## Source of Truth

- Framework adapters: `/home/tilo/.claude/skills/sendai-agent/references/framework-adapters.md`
- Plugin interface: `/home/tilo/.claude/skills/sendai-agent/references/plugin-system.md`

## Agents: 1

## Files

### src/agent/chatbot.ts

Interactive streaming chatbot using Vercel AI SDK:

1. Load `.env`, validate SOLANA_PRIVATE_KEY, RPC_URL, OPENAI_API_KEY
2. Initialize `SolanaAgentKit` with `KeypairWallet`
3. Register `LightPlugin` via `.use()`
4. Create tools: `createVercelAITools(agent, agent.actions)`
5. Initialize OpenAI model: `createOpenAI({ apiKey })`
6. Interactive readline loop with `streamText()`
7. `maxSteps: 10` for multi-tool chains (create mint -> create ATA -> mint -> transfer)

System prompt covers all 12 actions with usage guidance:
- CREATE_LIGHT_MINT: when user wants to create a new token
- CREATE_LIGHT_ATA: before minting to a new wallet
- MINT_LIGHT_TOKENS: to issue tokens
- TRANSFER_LIGHT_TOKENS: to send tokens
- WRAP_TO_LIGHT / UNWRAP_FROM_LIGHT: format conversion
- DELEGATE/BURN/FREEZE/THAW/LOAD_LIGHT_BALANCES: management
- CREATE_NULLIFIER: one-time operations

### tests/agent.test.ts

Programmatic test using `generateText()` (non-streaming) with 3 scenarios:

1. **Create Mint**: "Create a new Light Token mint with 6 decimals called 'Agent Test Token' with symbol 'ATT'"
2. **Create ATA + Mint**: Extract mint address from test 1, ask to create ATA and mint 500 tokens
3. **Transfer**: Create recipient wallet, ask to create ATA and transfer 50 tokens

Each test verifies the response contains transaction signatures.

## After Agent Completes

### Final src/plugin.ts

Ensure ALL 12 tools in `methods` and ALL 12 actions in `actions` array.

### Final src/index.ts

Export `LightPlugin` and all 12 tool functions.

## Verification

### Build

```bash
cd /home/tilo/Workspace/openclawd-light && npm run build
```

### Interactive Test

```bash
npx ts-node src/agent/chatbot.ts
```

Manual prompts:
1. "Create a new token called Test Coin with symbol TST and 9 decimals"
2. "Create a token account for my wallet for that mint"
3. "Mint 1000 tokens to my account"
4. "Transfer 100 tokens to [random pubkey]"

### Programmatic Test

```bash
npx ts-node tests/agent.test.ts
```

All 3 scenarios complete with transaction signatures.

## Final Checklist

- [ ] `npm run build` exits 0
- [ ] `agent.actions.length === 12`
- [ ] `Object.keys(agent.methods).length === 12`
- [ ] `src/index.ts` exports LightPlugin + 12 tool functions
- [ ] `.env.example` documents all environment variables
- [ ] Interactive chatbot responds to Light Token commands
- [ ] Programmatic agent test passes all 3 scenarios
