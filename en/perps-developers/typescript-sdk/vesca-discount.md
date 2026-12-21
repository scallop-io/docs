# veSCA Fee Discount

A wallet that holds veSCA pays a lower trading fee. See [veSCA Fee Discount](../../scallop-perps/vesca-fee-discount.md) for the tiers.

The wallet links **one** veSCA key. Nothing is deposited and the key never leaves the wallet. Your app does not need to ask the user for a key: the SDK finds it.

```ts
import { Transaction } from '@mysten/sui/transactions';
import { tierDiscountBp } from '@scallop-io/scallop-perp-sdk';

const link = perp.query.vescaLink;                     // throws unless `config.vescaLink` is set
const registry = await perp.query.rewards.getVeScaRegistry();
const linked = await link.linkedKeyOf(myAddress);      // the key linked now, or null
const best = await link.bestKey(myAddress, registry);  // the wallet's biggest usable key, or null

const tx = new Transaction();
// Link (or move to a bigger key) in the SAME transaction as the order.
if (best && best.keyId !== linked) {
  await perp.tx.linkVeSca({ keyId: best.keyId, signer: myAddress }, { tx });
}
// Every order of a linked trader rewrites their discount first.
await perp.tx.createMarketOrder({ /* … */ refreshDiscountOf: myAddress }, { tx });
```

### Read the discount

```ts
await perp.query.rewards.discountBpOf(myAddress);   // what fills are charged with now, in basis points
tierDiscountBp(BigInt(best.veScaAmount), registry); // what a link would grant; `nextTier` shows the next step
```

### Refresh and unlink

```ts
await perp.tx.refreshVeSca({ user: myAddress });  // anyone may send this for anyone
await perp.tx.unlinkVeSca({ signer: myAddress });
```

### Things to know

* veSCA decays as its lock runs down, so the stored discount is rewritten by `refresh`. Anyone may send it for anyone, and the keeper sends it before it fills a user's orders.
* A key linked by one wallet can be linked by another only after a cooldown. `bestKey` skips a key that is still inside it (`relinkAllowedAtMs`).
* `linkVeSca` aborts with `ENoVotingPower` for a key whose lock has ended.
* These recipes read the registry's revenue coins themselves. If you use `perp.builder.vescaLink` directly, pass `registry.revenueCoins`, read just now.
