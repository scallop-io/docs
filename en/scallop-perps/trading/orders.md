# Orders

### Order types

| Type | Fills when | Use it to |
| --- | --- | --- |
| **Market** | Usually within about 30 seconds, at the oracle price when it fills | Enter or exit now |
| **Limit** | The price reaches your limit price or better | Buy lower or sell higher than the current price |
| **Stop** | The price moves through your trigger price | Enter on a breakout, or limit a loss |
| **Take-profit / Stop-loss** | The price reaches the trigger | Close part or all of a position automatically |

A market order must be fillable at the moment you place it. If it is not, it is refused. If the price then moves past your slippage limit before the order fills, the order stays open. It can still fill later, when the price comes back. Cancel it under **Orders** if you no longer want it.

### Collateral is locked with the order

When you place an order that opens or increases a position, the collateral is locked with it. It stays locked until the order fills or you cancel it. Cancelling returns the full collateral.

### Take-profit and stop-loss

Take-profit (TP) and stop-loss (SL) orders are **reduce-only** and linked to a position. They can only shrink the position, never grow it or flip it.

* Up to **5** linked orders per position.
* They **do not expire**.
* Reduce-only orders are served ahead of orders that open positions at the same price, so a stop-loss is not stuck behind a crowd of new orders.

### Expiry and cancelling

* Orders that open or add to a position expire **7 days** after they are placed.
* A market close that has not filled does **not expire**. It stays open until it fills or you cancel it.
* You can cancel an open order at any time and get your collateral back.
* Anyone can remove an expired order. The collateral is returned to the order's owner.

### How an order gets filled

A keeper checks resting orders against the oracle price and fills those that qualify, at the oracle price at that moment. The contract checks again when it fills, so an order only fills if the position is still valid at the fill price, with fees included.

An order placed right at the leverage cap can cross the price and still not fill, because the fee at the fill price pushes it over the cap. The collateral stays with the order and you can cancel.

### Limits

* A price level holds at most 256 orders.
* A position cannot be updated again for 10 seconds after a change.
* Each fill is checked against the market's open interest cap and the pool's available liquidity.
