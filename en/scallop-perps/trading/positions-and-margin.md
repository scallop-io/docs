# Positions and Margin

### Opening a position

A position has a **side** (long or short), a **size**, and **collateral**.

* **Notional** = size × price.
* **Leverage** = notional ÷ collateral.
* **Maintenance margin** is the minimum equity the position must keep, as a share of notional. See [Markets](../markets.md).

**Example.** You open a 10x long on SUI with 1,000 USDC collateral. Notional is 10,000 USDC. The pool reserves the other 9,000 USDC for the position.

### Profit and loss

* **Long:** you gain when the price rises and lose when it falls.
* **Short:** you gain when the price falls and lose when it rises.

PnL = size × (current price − entry price) for a long, and the reverse for a short. In the example above, a 5% rise in SUI makes a profit of 500 USDC, and a 5% fall makes a loss of 500 USDC.

Profit is paid in USDC from the pool when you close.

### Equity

Your position's **equity** is what decides liquidation:

```
equity = collateral + unrealized PnL + funding received − funding paid − borrow fee owed − fees owed
```

Equity falling to the maintenance margin triggers liquidation. See [Liquidation](liquidation.md).

### Managing margin

* **Add collateral** to a position at any time. This lowers leverage and moves the liquidation price away.
* **Release collateral** to take some back, as long as the position stays within the maximum leverage. Unrealized profit does not raise how much you can release.
* Adding collateral and reducing a position keep working even when the market is paused.

### Closing

Close part or all of a position with a market order, or let a take-profit or stop-loss order do it. On close, the pool pays any profit or keeps any loss, and the remaining collateral returns to your wallet.

### Rules

* One side per position. Closing through zero to the other side is refused; close first, then open the other way.
* The position size must meet the market's lot size and minimum order.
* After any change, a position has a 10-second cool-down.
