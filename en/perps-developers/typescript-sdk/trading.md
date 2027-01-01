# Trading

All examples assume the `perp` client from the [setup page](README.md) and:

```ts
const SUI = '0x2::sui::SUI';
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
```

### Open a position

Read the market and price in one call, then place a market order:

```ts
import { parseScaled } from '@scallop-io/scallop-perp-sdk';

const snap = await perp.snapshot(SUI);
const price = BigInt(snap.prices[SUI]!.value); // 9 decimals

// A long with 10 SUI of exposure. For 10x, the USDC coin is worth one tenth of the position.
const tx = await perp.tx.createMarketOrder({
  collateralType: USDC,
  baseType: SUI,
  side: 'long',
  size: parseScaled('10', snap.market.info.sizeDecimal),
  collateral: '<USDC coin object id>',
  oraclePrice: price,
  slippageBp: 50
});
await sui.signAndExecuteTransaction({ transaction: tx, signer });
```

* `collateralType` is the coin you pay with. Mainnet accepts only USDC. `baseType` is the traded asset.
* `size` is in the asset's units and must be a multiple of the market's lot size.
* `slippageBp` sets how far the price may move before the order stops being fillable. A "market order" is a limit order whose trigger is the current price, nudged by `slippageBp` in your direction.

{% hint style="info" %}
Orders never fill at their trigger. They fill at the **oracle price at match time**. The trigger only decides whether a keeper may fill the order. If the price runs past your band before a keeper matches it, the order rests as a limit order. An order that opens or adds to a position expires after 7 days. A market close does not expire, so cancel it if you no longer want it.
{% endhint %}

### Wait for the fill

A keeper fills the order, usually within about 30 seconds. Wait for it, and offer a cancel if it is still open:

```ts
import { waitForFill, coreFillSource, eventPackageIds } from '@scallop-io/scallop-perp-sdk';

const fill = await waitForFill({
  orderId,
  user: myAddress,
  baseType: SUI, // required: order ids start from zero in every market
  source: coreFillSource(sui, config),
  packageIds: eventPackageIds(config)
});
```

### Limit and stop orders

`createOrder` takes the order `kind`: `'limit'`, `'market'` or `'stop'`.

* A **limit** order fills when the price comes to the trigger.
* A **stop** order fills when the price runs away from the trigger.
* A **market** order must already be fillable when you place it, or it is refused with `EMarketOrderNotFillable`.

```ts
const tx = await perp.tx.createOrder({
  collateralType: USDC,
  baseType: SUI,
  side: 'long',
  kind: 'limit',
  size: parseScaled('10', snap.market.info.sizeDecimal),
  triggerPrice: (price * 98n) / 100n, // buy 2% lower
  collateral: '<USDC coin object id>'
});
```

Orders that can open or grow a position carry one more call in front: `refresh_market_price`, which feeds the current price to the symbol's price guard. The builder adds it for you (`refreshGuard`, on by default). Without it, an order on a quiet market fails with `EPriceGuardStale`.

One exact trigger price holds at most 256 resting orders per order type (`EOrderLevelFull`). A price one tick away is a different level.

### Take-profit and stop-loss

These are reduce-only orders linked to a position. They need no collateral.

```ts
const stop = new Transaction();
await oracleUpdater(stop, [USDC, SUI]); // the oracle update must come BEFORE the order

perp.builder.trading.createStopLoss(
  {
    collateralType: USDC,
    baseType: SUI,
    positionSide: 'long',
    size: p.size,
    triggerPrice: (BigInt(p.averagePrice) * 95n) / 100n, // 5% below entry
    linkedPositionId: p.positionId
  },
  { tx: stop }
);
```

Use `createTakeProfit` the same way. A position can have up to 5 linked orders, and they do not expire.

### Add or release collateral

```ts
await perp.tx.increaseCollateral({ collateralType: USDC, baseType: SUI, positionId: p.positionId, collateral: coin });
await perp.tx.releaseCollateral({ collateralType: USDC, baseType: SUI, positionId: p.positionId, amount, recipient: me });
```

`releaseCollateral` never pays out unrealized profit. What you can release is capped at the position's own collateral. `maxReleasingCollateral` computes the cap.

### Close a position

```ts
const close = await perp.tx.closePosition({
  collateralType: USDC,
  baseType: SUI,
  positionId: p.positionId,
  positionSide: 'long',
  size: p.size,
  oraclePrice: price
});
```

Close part of a position by passing a smaller `size`. A close is a reduce-only order, so it needs no collateral.

### Cancel an order

```ts
const cancel = perp.tx.cancelOrder({
  collateralType: USDC,
  baseType: SUI,
  orderId,
  triggerPrice,
  recipient: me // the collateral refund goes here
});
```

Cancel one order per call, with its ID and trigger price.

### Limits to know

* Fills happen at the oracle price at match time. Stops have no limit price.
* A new order needs its own collateral to be active in the pool. Check `isTradingOpen(snap, guardAllowed, collateralType)` before you enable a trade button. The price guard result is required, and only `true` opens the market.
* A symbol with no price guard refuses new exposure.
* Simulate the full transaction before you act on a result that depends on timing. Snapshots are stitched from several reads and judged with your clock.
