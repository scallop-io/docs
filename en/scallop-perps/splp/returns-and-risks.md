# LP Returns and Risks

### How LPs earn

* **Trading fees:** 80% of every trading fee stays in the pool.
* **Borrow fees:** 80% of the borrow fee that traders pay stays in the pool.
* **Trader losses:** when a trader loses, the pool keeps the loss.
* **Liquidated collateral:** what is left of a liquidated position's collateral, after the liquidation fee, goes to the pool.

These earnings raise the SPLP share price. There are no separate reward payouts to claim.

### How LPs lose

* **Trader profits:** when traders win, the pool pays them.
* **Uncovered shortfalls:** if a liquidation loses more than the collateral, the insurance fund pays first, then other open positions share the loss, and LPs bear what remains. See [Liquidation](../trading/liquidation.md).
* **Oracle or market gaps:** a price gap, for example when gold reopens after a weekend, can let traders take a profit from the pool. The open interest cap limits it.

### Risks to understand

| Risk | What it means |
| --- | --- |
| **Counterparty risk** | You are on the other side of every trader. Skilled or well-informed traders can take money from the pool. |
| **Unrealized PnL is not priced in** | The SPLP price ignores open profit and loss, so timing of deposits and withdrawals affects results. |
| **Withdrawal delay** | A 12-hour wait, and a limited window to claim. You cannot exit at once. |
| **Limited free liquidity** | Reserved liquidity cannot be withdrawn until positions close. |
| **Smart contract risk** | The code could contain bugs that lead to a loss of funds. Scallop Perps is in Beta and has no third-party audit report. |
| **Oracle risk** | Wrong prices could cause wrong fills or liquidations. See [Risk Management](../risk-management.md). |

### Protections for the pool

* Open interest caps per market and side.
* A cap on how much of the pool one order can reserve.
* A price guard that blocks new exposure during sharp moves.
* The insurance fund, which pays shortfalls before LPs.
* The withdrawal countdown and mint and burn fees.

Never deposit more than you can afford to lose.
