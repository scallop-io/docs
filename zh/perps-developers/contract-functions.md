# 合約函式

依呼叫者分類的公開函式。大多數函式的第一個參數是共享的 `Version` 物件，許多函式還會接受 `Clock` 與 Scallop X Oracle 物件。

{% hint style="warning" %}
任何進行交易、增加或釋放保證金、清算、鑄造或領取的呼叫，都需要**在同一筆交易中**、排在 Perps 呼叫之前的最新 Scallop X Oracle 價格。來自較早一秒的價格會被拒絕（`EOracleExpired`）。物件 ID 請見[套件位址](package-addresses.md)；[TypeScript SDK](typescript-sdk/README.md) 會自動為你處理這件事。
{% endhint %}

### 交易者

| 模組 | 函式 | 功能 |
| --- | --- | --- |
| `trading` | `create_trading_order` | 下市價單、限價單、停損觸發單、停利單或停損單。會鎖定保證金。 |
| `trading` | `cancel_trading_order` | 取消你的訂單並取回保證金。 |
| `trading` | `increase_collateral` | 為倉位增加保證金。 |
| `trading` | `release_collateral` | 在槓桿上限內取出保證金。 |
| `trading` | `collect_position_funding_fee` | 結算倉位的資金費。 |
| `vesca_link` | `link`、`unlink`、`unlink_key` | 連結或解除連結 veSCA 金鑰以取得手續費折扣。 |

### 流動性提供者

| 模組 | 函式 | 功能 |
| --- | --- | --- |
| `lp_pool` | `mint_lp` | 存入 USDC 並獲得 SPLP。 |
| `lp_pool` | `redeem` | 開始提領並進入倒數等待期。 |
| `lp_pool` | `claim` | 以單一代幣領取已到期的贖回。 |
| `lp_pool` | `claim_partial` | 領取最多指定份額數。 |

### 僅限 Keeper 角色

僅限 Keeper 集合中的位址或管理權限（authority）呼叫。

| 模組 | 函式 | 功能 |
| --- | --- | --- |
| `trading` | `match_trading_order` | 成交單一價格層級的訂單。 |
| `trading` | `liquidate` | 清算符合清算條件的倉位。 |
| `trading` | `update_funding_rate` | 推進某個交易對符號的資金費指數。 |

### 開放給任何人

| 模組 | 函式 | 功能 |
| --- | --- | --- |
| `trading` | `refresh_market_price` | 將預言機價格記錄到 TWAP 緩衝區與價格保護機制。 |
| `trading` | `cancel_expired_order` | 移除已過期的訂單。保證金退還給擁有者。 |
| `lp_pool` | `update_borrow_info` | 累計借貸費用指數。 |
| `lp_pool` | `update_liquidity_value` | 重新估算池中代幣的價值。 |
| `insurance_fund` | `settle_insurance`、`settle_liquidator_fees` | 將費用移入保險基金。 |
| `fee_router` | `settle_vesca` | 將 veSCA 手續費桶移到收益保管庫。 |
| `vesca_link` | `refresh` | 更新已連結使用者的投票權。 |
| `vesca_link` | `sync_lock` | 讓已連結金鑰的鎖定狀態與目前的鎖定設定一致。截至 2027-01-02，金鑰鎖定功能為關閉狀態。 |
| `vesca_booster` | `sync_discount` | 更新使用者的手續費折扣等級。 |

### 僅限管理權限

僅限協議管理權限使用。列出以供公開透明。

* **市場：** `new_markets`、`add_trading_symbol`、`remove_trading_symbol`、`update_market_config`、`update_protocol_fee_share_bp`、`set_default_order_ttl_ms`、`set_market_close_ttl_ms`、`set_emergency_margin_rate_bp`、`set_liquidator_fee_bp`。
* **暫停：** `suspend_market` / `resume_market`、`suspend_trading_symbol` / `resume_trading_symbol`、`suspend_pool` / `resume_pool`、`suspend_token_pool` / `resume_token_pool`。
* **綁定：** `bind_price_guard`、`bind_insurance_fund`、`bind_profit_vault`。
* **流動性池：** `new_liquidity_pool`、`add_liquidity_token`、`update_spot_config`、`update_margin_config`、`update_unlock_countdown_ts_ms`、`rebalance`、`complete_rebalancing`、`set_lending_safety_buffer`、`manager_deposit_scallop`、`manager_withdraw_scallop`。
* **事故處理工具：** `manager_reduce_position`、`manager_clear_position`、`cancel_linked_orders`。
* **獎勵：** `set_tier_config`，以及手續費路由器設定。
* **升級：** `admin::upgrade`、`core_admin::upgrade`、`rewards_admin::upgrade`、`vesca_link::upgrade` 在升級後呼叫時，會讓舊套件版本失效。

### 錯誤

中止（abort）會帶有由拋出該錯誤的套件所定義的錯誤碼。[TypeScript SDK](typescript-sdk/errors-and-events.md) 會將其解碼為 `EOracleExpired`、`EMarketOrderNotFillable` 或 `EOrderLevelFull` 等名稱。
