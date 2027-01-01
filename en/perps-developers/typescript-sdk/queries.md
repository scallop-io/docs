# Queries and Calculations

### Snapshot and user state

Two calls cover most of a trading screen:

```ts
// Market, pool, prices, TWAP and the mark price for one symbol.
const snap = await perp.snapshot(SUI);

// The same, plus a user's positions and open orders.
const { positions, orders } = await perp.userState(SUI, myAddress);

// Every symbol at once, plus unclaimed profit.
const all = await perp.userStateAll(myAddress);
```

Pollers that only display data can reuse a recent read:

```ts
await perp.snapshot(SUI, undefined, { maxAgeMs: 2_000 }); // default: always fresh
```

`snap.markPairPrice` is the TWAP mark price that liquidation uses. `snap.prices` holds spot prices.

### Query classes

For finer control, use `perp.query`:

| Class | Reads |
| --- | --- |
| `market` | Market registry, markets, symbol markets, TWAP buffer |
| `position` | All positions, by user, by ID |
| `order` | Order books, crossed levels, orders by user or position |
| `pool` | Pools, LP tickets (`getDeactivatingShares`), pool liquidity |
| `oracle` | Oracle prices |
| `guard` | A symbol's price guard |
| `rewards` | veSCA registry, fee discount (`discountBpOf`), revenue |
| `vescaLink` | Linked keys and a wallet's veSCA keys |
| `profitVault`, `insurance` | Parked profit and the insurance fund |

### Value a position like the contract does

```ts
import {
  ScallopPerpClient,
  settledView,
  estimatedLiquidationPrice,
  liquidationVerdict
} from '@scallop-io/scallop-perp-sdk';

const p = positions[0]!;
const prices = ScallopPerpClient.pricesFor(snap, p.collateralToken);
const ctx = ScallopPerpClient.contextFor(snap, p, await perp.query.rewards.discountBpOf(myAddress));

// Accrued borrow fee, funding and loss share folded in.
const settled = settledView(p, prices, ctx);

// Liquidation price.
const liqPrice = estimatedLiquidationPrice(
  settled,
  false, // true only when the collateral coin is also the traded asset
  prices.collateralPrice, prices.collateralPriceDecimal, prices.pairPriceDecimal,
  ctx.closingFeeRateMbp, ctx.maintenanceMarginRateBp
);

// The contract judges at spot AND at the TWAP mark.
const verdict = liquidationVerdict(p, prices, snap.markPairPrice ?? prices.pairPrice, ctx);
console.log(verdict.liquidatable);
```

### Helper functions

| Function | Returns |
| --- | --- |
| `settledView` | A position with borrow, funding and loss share applied |
| `estimatedLiquidationPrice` | The price at which the position is liquidated |
| `liquidationVerdict` | Whether the position can be liquidated now |
| `liquidationOutcome` | The liquidation fee and any shortfall |
| `liquidationWaterfall(event)` | How a liquidation loss was split: insurance, other positions, LPs |
| `maxReleasingCollateral` | How much collateral can be released |
| `previewMint`, `previewBurn` | LP mint and burn quotes |
| `tierDiscountBp` | The fee discount a veSCA amount grants |
| `parseScaled`, `usdToNumber`, `leverageToMbp` | Unit conversion |

### Notes on accuracy

* `markPriceUsd` is the TWAP-blended price the liquidation check uses. `indexPriceUsd` is spot. Fills and PnL settle at spot.
* Every trading entry advances the borrow index first. `contextFor` projects that to the evaluation time, so a verdict matches what the next transaction would find.
* A liquidation of a position that is already under water pays no liquidation fee. `liquidationOutcome` shows the fee and the shortfall.
* Borrow fee and funding are priced when a position is touched.

### Adapter for apps

`toPerpMarket`, `toPerpPosition`, `toPerpOrder` and `toHistory` turn chain state into UI-friendly shapes for a trading page. They fail closed: a market with no price guard, no guard read or no price is shown as paused.
