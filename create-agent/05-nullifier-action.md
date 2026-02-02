# Phase 5: Nullifier Action

## Objective

Implement 1 tool + 1 action: CREATE_NULLIFIER for rent-free replay prevention.

## Source of Truth

Read ALL before writing code:

| File | Path |
|------|------|
| Rust program | `/home/tilo/Workspace/program-examples/zk/nullifier/programs/nullifier/src/lib.rs` |
| TS test | `/home/tilo/Workspace/program-examples/zk/nullifier/ts-tests/nullifier.test.ts` |
| README | `/home/tilo/Workspace/program-examples/zk/nullifier/README.md` |
| Action mapping | `/home/tilo/.claude/skills/sendai-agent/references/light-protocol-actions.md` |

## Agents: 1

## Key SDK Details

The nullifier program creates compressed PDAs as one-time flags. Submitting the same nullifier value twice fails because the address already exists in the address tree.

From `nullifier.test.ts`:

1. Import from `@lightprotocol/stateless.js`: `bn`, `deriveAddressSeedV2`, `deriveAddressV2`, `batchAddressTree`, `PackedAccounts`, `SystemAccountMetaConfig`, `defaultTestStateTreeAccounts`, `featureFlags`, `VERSION`
2. Set `featureFlags.version = VERSION.V2`
3. Derive address from seed: `["nullifier", nullifierBytes]`
4. Get validity proof: `rpc.getValidityProofV0([], addressesWithTree)`
5. Build `PackedAccounts` with system accounts
6. Construct Anchor instruction via program IDL

Program ID: `Bw8aty8LJY5Kg2b6djghjWGwt6cBc1tVQUoreUehvVq4`

### Architecture

The nullifier program must be deployed on devnet. The tool:
1. Accepts a `seed` string
2. SHA-256 hashes it to 32 bytes
3. Derives the nullifier address via Light SDK v2
4. Gets validity proof (proves address does NOT exist)
5. Constructs and sends the Anchor instruction

**Dependency**: Requires `@coral-xyz/anchor`. Add to package.json.

## Files

### src/tools/createNullifier.ts

Params: `{ seed: string, programId?: string }`
Returns: `{ transactionSignature: string, nullifierAddress: string }`

Steps:
1. `createRpc(agent.connection.rpcEndpoint)`, `extractKeypair(agent)`
2. SHA-256 hash seed to 32-byte nullifier value
3. `deriveAddressSeedV2(["nullifier", nullifierBytes])`
4. `deriveAddressV2(addressSeed, addressTree, programId)`
5. `rpc.getValidityProofV0([], [{ tree, queue, address }])`
6. Build `PackedAccounts` with `SystemAccountMetaConfig.new(programId)`
7. Fetch program IDL: `Program.fetchIdl(programId, provider)`
8. Build instruction: `program.methods.createNullifier(data, [nullifierBytes]).accounts({ signer }).remainingAccounts(metas).instruction()`
9. Send transaction

### src/actions/createNullifier.ts

Action name: `CREATE_NULLIFIER`
Similes: `["create nullifier", "prevent duplicate", "replay protection", "one-time claim", "deduplication"]`
Description: "Create a rent-free nullifier to prevent replay attacks. If the same seed is used twice, the transaction fails."
Schema: `{ seed: string (min 1), programId?: string }`

## After Agent Completes

Add `@coral-xyz/anchor` to package.json, run `npm install`.
Update `src/plugin.ts`: add createNullifier to methods and actions.
Update `src/index.ts`: add createNullifier export.

## Verification

### Build

```bash
cd /home/tilo/Workspace/openclawd-light && npm install && npm run build
```

### Devnet Test

Write `tests/nullifier.test.ts`:

1. Create nullifier with unique seed (use `test-nullifier-${Date.now()}`)
2. Attempt duplicate with same seed
3. Expect failure with address-already-exists error

Run: `npx ts-node tests/nullifier.test.ts`

**Note**: Nullifier program must be deployed on devnet at `Bw8aty8LJY5Kg2b6djghjWGwt6cBc1tVQUoreUehvVq4`. If not deployed, log blocker and proceed to Phase 6.

## Next Phase

Proceed to Phase 6 when build passes and nullifier test demonstrates creation + duplicate rejection.
