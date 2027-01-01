# How to Trade Perps

Trade long or short with leverage on the **Perps** page of the Scallop app (`/perps/trade`). Read [Introduction to Scallop Perps](../scallop-perps/README.md) first if you are new to perpetual futures.

{% hint style="info" %}
Scallop Perps is in **Beta**. Start with a small amount.
{% endhint %}

### Before you start

* Connect your wallet.
* Hold **USDC** for margin (collateral).
* Hold a little **SUI** for gas fees.
* Check that your region is supported. From a restricted region, currently Taiwan, you can close positions but not open them. See [Where it is available](../scallop-perps/README.md#where-it-is-available).

### Open a position

1. Choose a market in the market selector, such as SUI, BTC or ETH. Use **Search Market** to find one.
2. Pick **Long** if you expect the price to rise, or **Short** if you expect it to fall.
3. Choose the order type: **Market**, **Limit** or **Stop**.
   * **Market** fills at the oracle price when a keeper executes it, within your slippage limit. The page shows a **Slippage** setting you can edit.
   * **Limit** and **Stop** ask for a **Trigger Price**. They wait until the price reaches it.
4. Enter the amount in **Pay**. This is your margin. Use **Max** or **Half** for quick amounts.
5. Use **Adjust Leverage** to set your leverage. The page warns you: high leverage increases liquidation risk.
6. Check the order summary before you confirm:
   * **Entry Price**
   * **Est. Liq. Price**, the price at which you would be liquidated
   * **Opening Fee**
   * **Borrow Fee**, shown as a daily and yearly cost
   * **Fee Discount**, if you hold veSCA. See [veSCA Fee Discount](../scallop-perps/vesca-fee-discount.md).
7. Optionally turn on **Take Profit / Stop Loss** to close the position automatically at your profit target or loss limit. Enter a **TP Price** and an **SL Price**, or switch between price and %.
8. Click **Open Long** or **Open Short** (**Place Limit Long**, **Place Stop Short** and so on for other order types) and confirm in your wallet.

The button shows why it is disabled when something is wrong, for example **Insufficient balance**, **Market Paused**, **Price Feed Stale**, **Insufficient Liquidity** or **Minimum Size**.

{% hint style="info" %}
A keeper fills your order, usually within about 30 seconds. Until it fills, you can see it under the **Orders** tab. You can only add TP/SL to a position that already exists. For a new position, add it from the **Positions** tab after the order fills.
{% endhint %}

### Manage your positions

Use the panel below the chart. It has four tabs: **Positions**, **Orders**, **History** and **Claims**.

**Positions** shows each position's size, margin, **Entry Price**, **Est. Liq. Price** and **PnL / ROE**. Click a row's details to see the breakdown: price PnL, closing fee, borrow fee owed, funding, net PnL, equity and maintenance margin.

From a position you can:

* **Set TP/SL.** Add or edit take-profit and stop-loss orders. You can add up to 5 per position. The page warns you if a stop-loss is past your liquidation price, because it would never trigger.
* **Adjust Margin.** Choose **Increase** to add margin and move the liquidation price away, or **Decrease** to take some out.
* **Close.** Choose how much to close with **Close Qty**, and check the estimated PnL, fees and slippage. If the price moves outside your slippage range first, the close stays open as an order with no expiry. Cancel it under **Orders** if you no longer want it.
* **Share** your position or PnL as an image.

**Orders** lists your open limit, stop, take-profit and stop-loss orders. Cancel one to get its margin back. Orders that open or add to a position expire after 7 days. Closing orders do not expire.

**History** lists fills, closes, liquidations and cancelled or expired orders.

**Claims** shows profit that is held for a short time after a close, where a market uses that feature. No market uses it as of 2027-01-01. It appears as **Frozen** until it is released, then **Ready**, and you can withdraw it. Your margin returns right away.

### Tips

* Watch the **Est. Liq. Price**. If the price comes close, add margin or reduce the position.
* Set a stop-loss. See [How to Avoid Liquidation](how-to-avoid-liquidation.md) for general ideas.
* Funding is paid hourly by the bigger side. The market header shows the **Funding Rate** and **Next Funding**. A positive rate means longs pay.
* You can connect Telegram or email to get liquidation alerts.
* If a market shows **Price Feed Stale**, wait. New positions are blocked until the price is fresh.

Learn more: [Orders](../scallop-perps/trading/orders.md), [Fees](../scallop-perps/trading/fees.md), [Liquidation](../scallop-perps/trading/liquidation.md).
