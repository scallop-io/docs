# veSCA Fee Discount

Holders of [veSCA](../token/vesca.md) get a discount on trading fees. The more veSCA you hold, the larger the discount.

### Tiers

| veSCA held | Trading fee discount |
| --- | --- |
| 10,000 | 5% |
| 50,000 | 10% |
| 250,000 | 15% |
| 1,000,000 | 20% |

The discount lowers your trading fee rate. It does not change the borrow fee or funding. The maximum discount is 20%.

**Example.** The trading fee on an order is 0.12%. With a 10% discount you pay 0.108%.

### How to get the discount

1. **Link** your veSCA key to your Scallop Perps account. The Perps app does this for you when you place an order.
2. A keeper **refreshes** your voting power before it fills your order, so your discount follows your veSCA balance. Anyone can also refresh it.

### Good to know

* One veSCA key can be linked to one account at a time.
* A key can move to a different wallet only 24 hours after it was last linked to a new wallet. Unlinking does not shorten this wait. You can link the key to the same wallet again at any time.
* A link proves who held the key when it was linked. If you transfer the key, the new holder must link it after the 24-hour wait, and the old link ends when they do.
* The discount is as fresh as the last refresh. If your veSCA decays or drops a tier, the discount drops at the next refresh.
