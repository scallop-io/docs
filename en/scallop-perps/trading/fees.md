# Fees

Trading on Scallop Perps has three ongoing costs: the trading fee, the borrow fee and funding.

### Trading fee

Charged on the notional value each time an order fills. The rate depends on whether the order makes the pool's net exposure in that market bigger or smaller. This applies to opening and closing orders.

* An order that **reduces** the pool's net exposure pays the **base fee** (0.06%).
* An order that **increases** it pays more, rising linearly up to the **maximum fee** (0.30%) as the order grows relative to the pool.

```
fee rate = base + (max − base) × min(exposure added ÷ (pool value × allocated exposure), 1)
```

The current values are base = 0.06%, max = 0.30%, and allocated exposure = 20% of pool value.

**Example.** The pool holds 100,000 USDC, so the allocated exposure is 20,000 USDC. You open a long that adds 2,000 USDC of net exposure. The ratio is 2,000 ÷ 20,000 = 0.1, so the rate is 0.06% + 0.24% × 0.1 = **0.084%**, or 1.68 USDC on 2,000 USDC. A trade of the same size that reduces exposure pays 0.06%, or 1.20 USDC.

The veSCA [fee discount](../vesca-fee-discount.md) lowers the rate by up to 20%.

### Borrow fee

The pool reserves part of its liquidity for every open position. You pay a borrow fee on that reserved amount (`notional − collateral`) for as long as the position is open. The rate rises with the pool's **utilization**, the share of the pool that is reserved.

The rate is built from three stacked segments:

| Utilization | Annualized rate |
| --- | --- |
| 30% | about 0.88% |
| 60% | about 2.63% |
| 100% | about 5.26% |

The fee accrues continuously, not in jumps at the end of each hour.

**Example.** A position reserves 900 USDC while pool utilization is 60%. At about 2.63% a year, the fee is about 24 USDC a year, or about 0.065 USDC a day.

### Funding

Funding balances the two sides of a market. Each hour, the side with more open interest (long or short) pays a funding rate, and the other side receives the same rate. Each position pays or receives on its own notional. Funding is settled through the pool, which keeps the difference between what one side pays and the other receives.

```
funding rate per hour = base rate × (|long size − short size| in USD ÷ pool value)
```

The base rate is 0.01% per hour, and the rate is capped at 1% per hour. The more lopsided a market is relative to the pool, the higher the rate. When the market is balanced, funding is close to zero.

**Example.** Longs exceed shorts by 2,000 USDC in a pool worth 100,000 USDC. The rate is 0.01% × 0.02 = 0.0002% per hour. Each long pays that rate on its notional, and each short receives it on its notional.

### Where fees go

* **Trading and borrow fees:** 80% stay in the pool for LPs. 20% go to the protocol.
* **Protocol share:** 70% to the treasury and 30% to the [insurance fund](../risk-management.md).
* **LP mint and burn fees:** go to the protocol and are split the same way. See [Provide and Withdraw](../splp/provide-and-withdraw.md).
* **Liquidation fee:** goes to the insurance fund.

All values are on the [Parameters](../parameters.md) page.
