# How It Works

### The pool is the counterparty

When you go long, the pool takes the other side. If your position makes a profit, the pool pays it. If you lose, the pool keeps the loss. LPs fund the pool, so LPs earn when traders lose and pay when traders win, plus a share of all fees.

For each position the pool **reserves** the part that is not your own collateral (`notional − collateral`). The more of the pool that is reserved, the higher the **utilization**, and the higher the borrow fee. The pool refuses new positions it cannot back.

### Order lifecycle

1. **Place the order.** You choose a market, side, size, collateral and leverage. Your USDC collateral is locked with the order. A market order must be fillable at the current price, or it is refused.
2. **Wait for a match.** Limit and stop orders rest until the price reaches their trigger. Orders that open or add to a position expire after 7 days. Closing orders do not expire.
3. **A keeper fills it.** The keeper updates the oracle price and fills the order at that price, in the same transaction. Market orders are usually filled within about 30 seconds.
4. **The position is open.** Borrow fees and funding build up while it is open. You can add or release collateral, and set take-profit and stop-loss orders.
5. **The position closes.** You close it, a take-profit or stop-loss order closes it, or it is liquidated.

If an order is never filled, you can cancel it and get your collateral back. Anyone can cancel an expired order on your behalf; the collateral returns to you.

### Prices

All prices come from Scallop X Oracle, fed by Pyth. The contract accepts a price only if it was written in the same second, so every trade carries a price update in the same transaction. When an underlying market is closed, the published price does not move. See [Markets](markets.md).

Liquidation uses two prices: the spot price and a **mark price**, the average of the spot price and a 60-minute time-weighted average (TWAP). This protects positions from short price spikes, as long as the collateral still covers the loss at the spot price. See [Liquidation](trading/liquidation.md).

### What you pay

| Fee | When | Where it goes |
| --- | --- | --- |
| Trading fee | When an order fills (open or close) | Mostly to the pool; a share to the protocol |
| Borrow fee | Continuously while a position is open | Mostly to the pool; a share to the protocol |
| Funding | Each hour; the side with more open interest pays | Settled through the pool, which pays the other side |
| Liquidation fee | Only if you are liquidated | The insurance fund |

Details and worked examples are on the [Fees](trading/fees.md) page.

### What can pause trading

* **Price guard.** If a price moves too far too fast, new positions in that market are blocked for 30 minutes or longer. Closing positions and liquidations still work.
* **Pause switches.** The protocol authority can pause a market, a symbol or the pool. Closing, adding collateral and liquidations keep working while paused. When the pool is paused, LP deposits and withdrawals stop.
* **Open interest caps.** Each market has a limit on total long and total short size.

See [Risk Management](risk-management.md).
