# 索引器與 API

索引器會追蹤 Perps 合約的事件，並儲存到資料庫。它透過 REST API 提供資料，Scallop Perps 應用程式用它來顯示歷史紀錄、圖表與統計資料。

### 儲存內容

* 原始事件，以及由事件建構的成交與訂單。
* 倉位與清算。
* 資金費歷史與資金費收付紀錄。
* LP 存入、提領，以及流動性池隨時間的取樣。
* 各使用者的統計與交易量。
* 來自 Pyth 的價格 K 線（OHLCV）。

若索引器落後，API 會回報其延遲。交易本身不依賴索引器。

### 端點

所有端點皆為唯讀，並回傳 JSON。

| 端點 | 回傳內容 |
| --- | --- |
| `/events` | 原始合約事件 |
| `/fills` | 訂單成交 |
| `/orders` | 訂單及其狀態 |
| `/positions` | 倉位 |
| `/liquidations` | 清算紀錄 |
| `/funding/payments` | 已支付與已收取的資金費 |
| `/lp/actions` | LP 存入、贖回與領取 |
| `/lp/totals` | LP 總計 |
| `/pools/:index/samples` | 流動性池價值隨時間的變化 |
| `/pools/:index/volume` | 流動性池交易量 |
| `/pools/:index/stats` | 流動性池統計 |
| `/pools/:index/holders` | 目前或指定時間的 SPLP 持有者 |
| `/pools/:index/holders/:owner` | 單一持有者的 SPLP 餘額變化 |
| `/pools/:index/snapshots` | SPLP 持有者快照隨時間的紀錄 |
| `/volume` | 指定時間範圍內的成交量，包含總計與各標的資產 |
| `/markets/:base/funding` | 單一市場的資金費歷史 |
| `/markets/:base/stats` | 單一市場的統計 |
| `/markets/stats` | 所有市場的統計 |
| `/users/:address/summary` | 使用者摘要 |
| `/users/:address/positions` | 使用者的倉位 |
| `/leaderboard/volume` | 交易量排行榜 |
| `/ohlcv` | 價格 K 線 |
| `/ohlcv/symbols` | 有 K 線資料的交易對符號 |

大多數列表端點可接受篩選條件，例如使用者位址、市場與時間範圍，以及每頁筆數上限。

### 直接讀取鏈上資料

讀取狀態不需要使用索引器。[TypeScript SDK](../typescript-sdk/queries.md) 可直接從 Sui 讀取市場、倉位、訂單與流動性池，並以與合約相同的方式計算損益（PnL）、手續費與清算價格。
