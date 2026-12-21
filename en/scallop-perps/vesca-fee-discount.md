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

1. **Link** your veSCA key to your Scallop Perps account. This is a one-time action in the Perps app.
2. A keeper **refreshes** your voting power regularly, so your discount follows your veSCA balance. Anyone can also refresh it.

### Good to know

* One veSCA key can be linked to one account at a time.
* After you unlink or relink, there is a 24-hour cooldown before you can link again.
* A link proves who held the key when it was linked. If you transfer the key, the new holder must link it, and the old link ends when they do.
* The discount is as fresh as the last refresh. If your veSCA decays or drops a tier, the discount drops at the next refresh.
