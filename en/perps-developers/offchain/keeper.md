# Keeper

The keeper is a long-running service. Every cycle (about every 30 seconds) it checks each market and sends the transactions that are due. Market orders are also matched as soon as they appear on chain, so they do not wait for the next cycle.

### Duties

| Duty | When | Contract call | What it does |
| --- | --- | --- | --- |
| **Refresh prices** | Every cycle | Oracle update, then `refresh_market_price` | Writes fresh Pyth prices for all markets and pool tokens, and records them in the price guard and TWAP buffer. |
| **Funding** | Each funding interval (1 hour) | `update_funding_rate` | Advances the funding index. |
| **Liquidate** | Every cycle, before any order is filled, and again after any fill | `liquidate` | Checks positions against the liquidation rule at both the spot price and the TWAP mark price, and liquidates those that qualify. The spot price alone is enough when a position has nothing left. Skips positions whose price is too old. |
| **Match orders** | Every cycle | `update_liquidity_value`, `vesca_link::refresh`, `match_trading_order` | Fills orders at price levels the oracle price has crossed. Orders that reduce a position go first. |
| **Market orders** | As events arrive | `match_trading_order` | Matches each new market order right after it is created. |
| **Expire orders** | Every few minutes | `cancel_expired_order` | Removes expired orders. Collateral returns to the owners. |
| **Borrow index** | Every 15 minutes | `update_borrow_info` | Updates the borrow fee index for each pool. |
| **Settle fees** | Every 30 minutes | `settle_insurance`, `settle_liquidator_fees`, `settle_vesca` | Moves accrued fees to the insurance fund and the veSCA revenue vault. The veSCA share is 0% as of 2027-01-02, so nothing goes to that vault now. |
| **veSCA refresh** | Daily | `vesca_link::refresh` | Updates the voting power of linked veSCA keys, so fee discounts stay current. |

### How it picks work

* **Orders:** it looks at one price level at a time and sends one transaction per crossed level. Orders that close or shrink positions get most of each call's turns, so stop-losses are not blocked by crowds of new orders.
* **Positions:** it recomputes each position's liquidation status from the same formula the contract uses.
* **Fairness:** an order that could not fill goes to the back of its level, so one stuck order cannot block the ones behind it.

### Failures and safety

* One failing duty or market does not stop the others.
* Transactions are simulated first. A call that would abort is not sent, so it costs no gas, and the abort reason is logged.
* Transactions are sent one at a time from a single wallet.
* The keeper checks at start-up that its call shapes match the deployed contracts, and refuses to run if they differ.
* If the keeper keeps failing, it exits and restarts, and an alert is raised.

### Who can run a keeper

Some calls are limited to the **keeper role**, which the protocol authority gives to specific addresses:

* `match_trading_order`
* `liquidate`
* `update_funding_rate`

Everything else is **open to anyone**: price refresh, expired order cleanup, borrow index updates, fee settlement, and veSCA refresh. Anyone may send these, and the contract does the same checks regardless of who calls.

The keeper role cannot change settings, pause markets, or move funds. Those need the protocol authority.

### Monitoring

The keeper exposes health and metrics endpoints. The team watches transaction success, gas use, data age and pending work, and gets alerts when a duty stops making progress.
