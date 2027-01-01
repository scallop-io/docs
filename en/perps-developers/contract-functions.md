# Contract Functions

Public functions grouped by who calls them. Most functions take the shared `Version` object first, and many also take `Clock` and the Scallop X Oracle object.

{% hint style="warning" %}
Any call that trades, adds or releases collateral, liquidates, mints or claims needs a fresh Scallop X Oracle price **in the same transaction**, placed before the Perps call. A price from an earlier second is refused (`EOracleExpired`). See [Package Addresses](package-addresses.md) for the object IDs and the [TypeScript SDK](typescript-sdk/README.md), which does this for you.
{% endhint %}

### Trader

| Module | Function | What it does |
| --- | --- | --- |
| `trading` | `create_trading_order` | Place a market, limit, stop, take-profit or stop-loss order. Locks collateral. |
| `trading` | `cancel_trading_order` | Cancel your order and get the collateral back. |
| `trading` | `increase_collateral` | Add collateral to a position. |
| `trading` | `release_collateral` | Take collateral out, within the leverage limit. |
| `trading` | `collect_position_funding_fee` | Settle funding on a position. |
| `vesca_link` | `link`, `unlink`, `unlink_key` | Link or unlink a veSCA key for the fee discount. |

### Liquidity provider

| Module | Function | What it does |
| --- | --- | --- |
| `lp_pool` | `mint_lp` | Deposit USDC and receive SPLP. |
| `lp_pool` | `redeem` | Start a withdrawal and its countdown. |
| `lp_pool` | `claim` | Claim matured redemptions in one token. |
| `lp_pool` | `claim_partial` | Claim up to a set number of shares. |

### Keeper role only

Callable only by an address in the keeper set, or by an authority.

| Module | Function | What it does |
| --- | --- | --- |
| `trading` | `match_trading_order` | Fill the orders at one price level. |
| `trading` | `liquidate` | Liquidate a position that meets the liquidation conditions. |
| `trading` | `update_funding_rate` | Advance the funding index for a symbol. |

### Open to anyone

| Module | Function | What it does |
| --- | --- | --- |
| `trading` | `refresh_market_price` | Record the oracle price into the TWAP buffer and price guard. |
| `trading` | `cancel_expired_order` | Remove an expired order. Collateral returns to the owner. |
| `lp_pool` | `update_borrow_info` | Accrue the borrow index. |
| `lp_pool` | `update_liquidity_value` | Revalue a pool token. |
| `insurance_fund` | `settle_insurance`, `settle_liquidator_fees` | Move fees into the insurance fund. |
| `fee_router` | `settle_vesca` | Move the veSCA fee bucket to the revenue vault. |
| `vesca_link` | `refresh` | Refresh a linked user's voting power. |
| `vesca_link` | `sync_lock` | Bring a linked key's lock in line with the current lock setting. Key locking is switched off as of 2027-01-02. |
| `vesca_booster` | `sync_discount` | Update a user's fee discount tier. |

### Authority only

Restricted to the protocol authority. Listed for transparency.

* **Markets:** `new_markets`, `add_trading_symbol`, `remove_trading_symbol`, `update_market_config`, `update_protocol_fee_share_bp`, `set_default_order_ttl_ms`, `set_market_close_ttl_ms`, `set_emergency_margin_rate_bp`, `set_liquidator_fee_bp`.
* **Pauses:** `suspend_market` / `resume_market`, `suspend_trading_symbol` / `resume_trading_symbol`, `suspend_pool` / `resume_pool`, `suspend_token_pool` / `resume_token_pool`.
* **Bindings:** `bind_price_guard`, `bind_insurance_fund`, `bind_profit_vault`.
* **Pool:** `new_liquidity_pool`, `add_liquidity_token`, `update_spot_config`, `update_margin_config`, `update_unlock_countdown_ts_ms`, `rebalance`, `complete_rebalancing`, `set_lending_safety_buffer`, `manager_deposit_scallop`, `manager_withdraw_scallop`.
* **Incident tools:** `manager_reduce_position`, `manager_clear_position`, `cancel_linked_orders`.
* **Rewards:** `set_tier_config`, and fee router settings.
* **Upgrades:** `admin::upgrade`, `core_admin::upgrade`, `rewards_admin::upgrade`, `vesca_link::upgrade` retire old package versions when called after an upgrade.

### Errors

Aborts carry a code defined in the package that raised them. The [TypeScript SDK](typescript-sdk/errors-and-events.md) decodes them to names such as `EOracleExpired`, `EMarketOrderNotFillable` or `EOrderLevelFull`.
