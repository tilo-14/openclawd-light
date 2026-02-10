import { Plugin, SolanaAgentKit } from "solana-agent-kit";
import { createLightMint } from "./tools/createMint";
import { createLightAta } from "./tools/createAta";
import { mintLightTokens } from "./tools/mintTo";
import { transferLightTokens } from "./tools/transfer";
import { wrapToLight } from "./tools/wrap";
import { unwrapFromLight } from "./tools/unwrap";
import { delegateLightTokens } from "./tools/delegate";
import { loadLightBalances } from "./tools/loadBalances";
import { burnLightTokens } from "./tools/burn";
import { freezeLightAccount } from "./tools/freeze";
import { thawLightAccount } from "./tools/thaw";
import { createNullifier } from "./tools/createNullifier";
import { createMintAction } from "./actions/createMint";
import { createAtaAction } from "./actions/createAta";
import { mintToAction } from "./actions/mintTo";
import { transferAction } from "./actions/transfer";
import { wrapAction } from "./actions/wrap";
import { unwrapAction } from "./actions/unwrap";
import { delegateAction } from "./actions/delegate";
import { loadBalancesAction } from "./actions/loadBalances";
import { burnAction } from "./actions/burn";
import { freezeAction } from "./actions/freeze";
import { thawAction } from "./actions/thaw";
import { createNullifierAction } from "./actions/createNullifier";

export const LightPlugin: Plugin = {
  name: "light-protocol",
  methods: {
    createLightMint,
    createLightAta,
    mintLightTokens,
    transferLightTokens,
    wrapToLight,
    unwrapFromLight,
    delegateLightTokens,
    loadLightBalances,
    burnLightTokens,
    freezeLightAccount,
    thawLightAccount,
    createNullifier,
  },
  actions: [
    createMintAction,
    createAtaAction,
    mintToAction,
    transferAction,
    wrapAction,
    unwrapAction,
    delegateAction,
    loadBalancesAction,
    burnAction,
    freezeAction,
    thawAction,
    createNullifierAction,
  ],
  initialize(_agent: SolanaAgentKit): void {},
};
