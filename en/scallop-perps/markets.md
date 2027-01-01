# Markets

All markets are quoted in USD and settled in USDC. USDC is the only collateral and the only pool asset.

| Market | Asset | Max leverage | Maintenance margin |
| --- | --- | --- | --- |
| SUI | SUI | 20x | 2.5% |
| BTC | Bitcoin | 20x | 2.5% |
| ETH | Ethereum | 20x | 2.5% |
| XAUM | Gold | 20x | 2.5% |
| NVDAX | NVIDIA stock token | 10x | 5% |
| SPCXX | SPCX stock token | 10x | 5% |
| ANTX | Anthropic stock token | 10x | 5% |

{% hint style="info" %}
Stock tokens have a higher maintenance margin, and their maximum leverage is set at 10x. The contract only allows a leverage `L` if `1 / L` is above the maintenance margin plus the highest trading fee.
{% endhint %}

### Limits per market

* **Open interest cap.** Each market limits the total size of all long positions and all short positions. When a side is full, new positions on that side are refused. Reducing a position is always allowed. Current caps are in [Parameters](parameters.md).
* **Minimum order.** The smallest order is about 5 USD.
* **Position cool-down.** After a position changes, it cannot be updated again for 10 seconds.
* **Long or short, never both.** A position cannot flip from long to short in one step. Close it and open a new one.

### Prices outside trading hours

Prices come from Pyth. When the underlying market is closed, for example gold on weekends, the on-chain price keeps being published but does not move. During that time:

* Orders fill at the last price.
* The price guard does not fire, because the price is not changing.
* Someone who knows the price at reopening can trade against the pool. The open interest cap limits how much the pool can lose this way.

Keep this in mind when you hold a position over a market close.

### Tokenized stocks

NVDAX, SPCXX and ANTX markets follow the price of stock tokens, not the shares themselves. Holding a perp position gives you price exposure only. You do not receive the shares, dividends or voting rights.
