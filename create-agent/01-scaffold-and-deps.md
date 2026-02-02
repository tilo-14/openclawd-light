# Phase 1: Scaffold and Dependencies

## Objective

Create the project skeleton with all dependencies, TypeScript config, environment template, barrel export, and empty plugin scaffold that compiles cleanly.

## Source of Truth

- Plugin interface: `/home/tilo/.claude/skills/sendai-agent/references/plugin-system.md`
- Framework adapters: `/home/tilo/.claude/skills/sendai-agent/references/framework-adapters.md`

## Agents: 1

## Tasks

### 1. package.json

```json
{
  "name": "openclawd-light",
  "version": "0.1.0",
  "description": "Light Protocol plugin for SendAI Solana Agent Kit v2",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "npx ts-node tests/core-tokens.test.ts",
    "test:interop": "npx ts-node tests/interop.test.ts",
    "test:management": "npx ts-node tests/management.test.ts",
    "test:nullifier": "npx ts-node tests/nullifier.test.ts",
    "test:agent": "npx ts-node tests/agent.test.ts",
    "chatbot": "npx ts-node src/agent/chatbot.ts"
  },
  "dependencies": {
    "solana-agent-kit": "^2.0.0",
    "@lightprotocol/compressed-token": "^0.22.0",
    "@lightprotocol/stateless.js": "^0.22.0",
    "@solana/web3.js": "^1.95.0",
    "@solana/spl-token": "^0.4.0",
    "zod": "^3.23.0",
    "bs58": "^5.0.0",
    "dotenv": "^16.0.0",
    "ai": "^4.0.0",
    "@ai-sdk/openai": "^1.0.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "@types/node": "^22.0.0",
    "ts-node": "^10.9.0"
  }
}
```

**If `solana-agent-kit` is not on npm**: Use `"solana-agent-kit": "github:sendaifun/solana-agent-kit#main"`. Check `npm view solana-agent-kit versions` first.

### 2. tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### 3. .env.example

```
SOLANA_PRIVATE_KEY=
RPC_URL=https://devnet.helius-rpc.com?api-key=YOUR_KEY
OPENAI_API_KEY=
```

### 4. src/index.ts

```typescript
export { LightPlugin } from "./plugin";
```

### 5. src/plugin.ts (empty scaffold)

```typescript
import { Plugin, SolanaAgentKit } from "solana-agent-kit";

export const LightPlugin: Plugin = {
  name: "light-protocol",
  methods: {},
  actions: [],
  initialize(_agent: SolanaAgentKit): void {},
};
```

### 6. Create directories

```bash
mkdir -p src/tools src/actions src/agent tests
```

## Verification

```bash
cd /home/tilo/Workspace/openclawd-light
npm install
npm run build
```

Exit code 0. `dist/` contains `index.js`, `index.d.ts`, `plugin.js`, `plugin.d.ts`.

**If build fails on type imports**: Read `node_modules/solana-agent-kit/dist/types/index.d.ts` to find the actual exported types and adjust import paths.

## Next Phase

Proceed to Phase 2 when `npm run build` exits 0.
