# 架構

Scallop Perps 是 Sui 上的一組 Move 套件（package），加上讓它持續運作的鏈下服務。

### Move 套件

| 套件 | 角色 |
| --- | --- |
| `scallop_library` | 共用資料結構（大型向量、critbit 樹、排行榜、連結表）。不依賴任何其他套件。 |
| `scallop_perp_base` | 共享的管理物件（`Version`），內含管理權限集合與 Keeper 集合、權限憑證（Cap）及其撤銷機制、數學輔助函式、預言機轉接器、時間加權平均價格（TWAP）緩衝區、價格保護機制（Price Guard）與交易對符號輔助函式。 |
| `scallop_perp`（核心） | 交易、倉位、SPLP 流動性池、將閒置流動性借給 Scallop Lend、保險基金、利潤保管庫、手續費折扣表與核心管理功能。 |
| `scallop_perp_rewards` | veSCA 手續費折扣等級（`vesca_booster`）、收益分潤、手續費路由器與獎勵管理功能。 |
| `scallop_perp_vesca_link` | 轉接器，將使用者的 veSCA 金鑰連結到其 Perps 帳戶，並讀取其投票權。 |
| `scallop_perp_splp` | 僅包含 SPLP 代幣（9 位小數）。其鑄幣權限憑證由核心套件持有。 |
| `scallop_perp_symbols` | 代幣化股票（`NVDAX`、`SPCXX`、`ANTX`）的空標籤型別，用作市場識別碼。 |

### 依賴關係

```
scallop_library
      ▲
scallop_perp_base ──► Scallop X Oracle
      ▲
scallop_perp (core) ──► Scallop Lend
      ▲
scallop_perp_rewards
      ▲
scallop_perp_vesca_link ──► veSCA
```

核心套件從不匯入獎勵套件。獎勵套件只能透過核心套件發出的權限憑證（Cap）寫入核心套件。

### 主要物件

* **`Version`（base）：** 所有 Perps 套件共用的單一共享物件。保存管理權限集合、Keeper 集合，以及 base 與核心套件的版本號。獎勵套件與 veSCA 連結套件各自保存自己的版本號。
* **`MarketRegistry`：** 保存各個市場。每個市場將一種 LP 代幣與一種計價代幣配對，並為每個交易標的持有一個 `SymbolMarket`。每個 `SymbolMarket` 保存其訂單簿、資金費指數與未平倉量。
* **`PoolRegistry`：** 保存各個流動性池，每個池各含每種代幣的子池。
* **`PriceGuard`：** 每個交易對符號各有一個，負責監控價格劇烈波動。
* **`InsuranceFund`：** 所有市場共用的一個 USDC 保險基金保管庫。
* **`FeeDiscountTable`：** 由撮合器讀取，由獎勵套件寫入。

### 設計取捨

* **同一秒的預言機價格。** 每個進行交易、清算、鑄造或領取的入口函式，都會讀取 Scallop X Oracle，並拒絕不是在同一秒內寫入的價格。價格更新必須在同一筆交易（PTB）中排在最前面。
* **依價格層級存放訂單。** 掛單依訂單類型與觸發價格分別存放，每個層級最多 256 筆，因此 Keeper 每次呼叫可撮合一個價格層級。
* **Keeper 角色與管理權限分離。** Keeper 只能撮合訂單、清算與更新資金費。其他維護呼叫開放給任何人。
* **版本閘門。** 每個套件都有版本號。升級後，管理權限可以提高鏈上的版本號，以停用舊版本。在那之前，舊版本仍可呼叫。截至 2027-01-02，核心套件的版本 1 與 2 尚未停用，因此請務必呼叫最新的 ID。
* **升級後型別 ID 不變。** 升級後，請呼叫最新的套件 ID，但在型別名稱與事件篩選中使用原始套件 ID。請見[套件位址](package-addresses.md)。

### 鏈下服務

合約旁還有兩項服務同時運作：**Keeper** 負責送出協議所需的交易，**索引器（Indexer）**則儲存事件並為應用程式提供 API。請見[鏈下服務](offchain/README.md)。
