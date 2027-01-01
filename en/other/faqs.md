# FAQs❔

## Who is behind Scallop?

The Scallop Project Contributors currently consist of 7 core members who are solely focused on this project. The CEO and founder bring extensive experience in web application security, development, and crypto, having founded Scallop in early 2021 and expanded it to the Sui network in 2022. Under their leadership, the project contributors have achieved numerous milestones, such as receiving the first DeFi project award grants from the Sui Foundation and ranking high in various Hackathon and CTF challenges.

For more Scallop Project Contributor info please visit​ [https://scallop.io/](https://scallop.io/)

## Why do I need to pay more than my debt?

<figure><img src="../.gitbook/assets/image_2024-03-05_12-56-53.png" alt="" width="375"><figcaption><p>Repay Debt</p></figcaption></figure>

In the example above, if you have debts of 0.97 and 0.98, when repaying these debts, we'll add a 1% charge from your account to ensure full debt clearance. Any excess from this 1% charge, after the debt is settled, will be refunded to you. This 1% is not kept by us; it's merely a precaution to guarantee that all debts are fully repaid, and it will be returned to you after repayment.

## Scallop Perps

### What is Scallop Perps?

Scallop Perps is a perpetual futures exchange on Sui. You can open leveraged long or short positions on crypto, gold and tokenized stocks, using USDC as margin. See [Introduction to Scallop Perps](../scallop-perps/README.md).

### Who is on the other side of my trade?

The liquidity pool. If you profit, the pool pays you. If you lose, the pool keeps your loss. Liquidity providers fund the pool and receive SPLP in return. See [Liquidity Pool (SPLP)](../scallop-perps/splp/README.md).

### How much leverage can I use?

Up to 20x on SUI, BTC, ETH and gold (XAUM), and up to 10x on the tokenized stocks. See [Markets](../scallop-perps/markets.md).

### What fees do I pay?

A trading fee when an order fills, a borrow fee while the position is open, and funding, which the bigger side of a market pays each hour. A veSCA holder gets up to 20% off the trading fee. See [Fees](../scallop-perps/trading/fees.md).

### When will I be liquidated?

When your position's equity falls to the maintenance margin of the market (2.5% or 5% of position size). The check uses both the spot price and a 60-minute mark price. Add margin or set a stop-loss to avoid it. See [Liquidation](../scallop-perps/trading/liquidation.md).

### Is Scallop Perps audited?

There is no third-party audit report for the Scallop Perps contracts. Scallop Perps is in Beta, so start with a small amount. See [Risk Management](../scallop-perps/risk-management.md).

### Where can I use Scallop Perps?

From a restricted region, currently Taiwan, you can manage and close open positions, cancel orders and withdraw, but you cannot open positions or deposit into the pool. See [Where it is available](../scallop-perps/README.md#where-it-is-available).

### Can I lose more than my margin?

A position's loss is capped at its margin. If a loss is bigger than the margin, for example after a price gap, the insurance fund covers it first. In a rare extreme event the insurance fund may not be enough. Then the remaining loss is shared across other open positions (a "shared-loss charge") and then liquidity providers. See [Risk Management](../scallop-perps/risk-management.md).

### How long does it take to withdraw from the liquidity pool?

Withdrawing takes two steps. You redeem, wait for the countdown (12 hours), then claim your USDC within the claim window. See [Provide and Withdraw](../scallop-perps/splp/provide-and-withdraw.md).

### Is providing liquidity safe?

No. SPLP is not a stable deposit. Its value rises with fees and trader losses, and falls when traders profit. See [LP Returns and Risks](../scallop-perps/splp/returns-and-risks.md).

### What happens to my order if the market is paused?

New positions and liquidity changes stop. You can still close positions, add margin and cancel orders. Liquidations continue.
