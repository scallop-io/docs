# Liquidation

A position is **liquidated** when its equity falls to the market's maintenance margin. Liquidation closes the position so the pool is not exposed to a loss bigger than the collateral.

### When does it happen?

A position can be liquidated when both of these are true:

* At the **spot price**, equity ≤ maintenance margin × notional (the closing fee counts).
* At the **mark price**, the same holds. The mark price is the average of the spot price and a 60-minute time-weighted average, so a brief price spike cannot liquidate a healthy position.

A position can also be liquidated at the spot price alone if it is already insolvent there: its collateral no longer covers its loss.

**Example.** A 10x long with 1,000 USDC collateral on SUI (notional 10,000 USDC, maintenance 2.5% = 250 USDC). Liquidation comes when equity drops to about 250 USDC, after a price fall of about 7.5%. Fees and funding owed bring it slightly earlier.

### What you lose

* A **liquidation fee** of up to 5% of notional is taken from what is left of your collateral and goes to the [insurance fund](../risk-management.md).
* Anything left after that goes to the pool.
* You get nothing back from a liquidated position.

### Who liquidates?

Keepers. The contract only accepts liquidation calls from the keeper role. See [Keeper](../../perps-developers/offchain/keeper.md). The keeper checks every position each cycle and acts when a position meets the conditions above.

### If the collateral is not enough

When the price gaps through the liquidation line, the position's loss can be bigger than its collateral. The shortfall is covered in this order:

1. The **insurance fund** pays first.
2. If it runs out, the remaining loss is **shared across other open positions' reserves** in the same collateral.
3. Whatever is still uncovered is borne by **LPs**.

### How to avoid liquidation

* Use lower leverage.
* Add collateral before the price gets close to your liquidation price.
* Set a stop-loss so the position closes before it reaches the liquidation line.
* Watch positions over market closes, when prices can jump at reopening. See [Markets](../markets.md).

Closing, adding collateral and reducing orders keep working when a market is paused, so you can always defend a position.
