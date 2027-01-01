# Introduction to Scallop Perps

**Scallop Perps** is a perpetual futures exchange on Sui. Traders open leveraged long or short positions on crypto, gold and tokenized stocks, using USDC as collateral. There is no expiry date: a position stays open until the trader closes it or it is liquidated.

{% hint style="info" %}
Scallop Perps is in **Beta**. Limits are small, and settings can change. Start with a small amount.
{% endhint %}

Scallop Perps has no order book of other traders to match against. Every trade is made against one shared **liquidity pool**, and every price comes from [Scallop X Oracle](../protocol/oracles.md), which is fed by Pyth.

### Who takes part

| Role | What they do |
| --- | --- |
| **Trader** | Deposits USDC as collateral and opens a long or short position, up to the market's maximum leverage. |
| **Liquidity provider (LP)** | Deposits USDC into the pool and receives **SPLP** tokens. The pool pays traders' profits and keeps their losses and fees. |
| **Keeper** | An automated service that fills orders, liquidates unsafe positions and keeps prices and fees up to date. |
| **Insurance fund** | A reserve that pays first if a liquidated position cannot cover its loss. |

### How a trade works, in short

1. You place an order and your collateral is locked with it.
2. A keeper fills the order at the current oracle price.
3. While the position is open you pay a **borrow fee** and a **funding fee** (or receive funding), and your profit or loss follows the price.
4. You close the position, or a take-profit / stop-loss order does, or it is liquidated if your remaining collateral falls too low.

Read [How It Works](how-it-works.md) for the full flow.

### Key features

* **Up to 20x leverage** on SUI, BTC, ETH and gold; up to 10x on stock tokens.
* **USDC collateral and USDC profit.** Profit is paid out in USDC.
* **Market, limit and stop orders**, plus take-profit and stop-loss orders linked to a position.
* **Skew-based fees.** Orders that make the pool's exposure more balanced pay the lowest trading fee. See [Fees](trading/fees.md).
* **Safety layers.** Price spike guard, per-market open interest caps, an insurance fund and pause switches. See [Risk Management](risk-management.md).
* **veSCA fee discount** of up to 20%. See [veSCA Fee Discount](vesca-fee-discount.md).

### Where it is available

Scallop Perps follows the region rules of the Scallop app. From a restricted region, currently Taiwan, you can view the Perps pages, close positions, add or remove margin, set take-profit and stop-loss orders on an open position, cancel orders and withdraw. You cannot open positions or deposit into the SPLP pool. Regions that the app blocks completely cannot use Scallop Perps either.

### Where to go next

{% content-ref url="how-it-works.md" %}
[how-it-works.md](how-it-works.md)
{% endcontent-ref %}

{% content-ref url="markets.md" %}
[markets.md](markets.md)
{% endcontent-ref %}

{% content-ref url="trading/" %}
[trading](trading/)
{% endcontent-ref %}

{% content-ref url="splp/" %}
[splp](splp/)
{% endcontent-ref %}

{% hint style="warning" %}
Perpetual futures are leveraged products. You can lose all the collateral in a position, and a liquidation can happen quickly in a fast market. Read [Risk Management](risk-management.md) before you trade or provide liquidity.
{% endhint %}
