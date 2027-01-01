# 錯誤與事件

### 解碼中止

當交易因 Move 中止（abort）而失敗時，`decodeMoveAbort` 會將錯誤訊息轉換為錯誤碼、可能的錯誤名稱，以及可顯示給使用者的提示：

```ts
import { decodeMoveAbort, eventPackageIds } from '@scallop-io/scallop-perp-sdk';

const decoded = decodeMoveAbort(errorMessage, eventPackageIds(config));
// errorMessage example:
//   MoveAbort in 2nd command, abort code: 6 in '0x…::lp_pool::mint'
```

* 它讀取的是 gRPC 執行錯誤格式，不讀取 JSON-RPC 格式。
* 每個模組各自拋出自己的錯誤碼，因此中止的位置可縮小名稱的範圍。1000 以上的錯誤碼是唯一的；較低的錯誤碼是共用的，因此可能會列出幾個名稱。
* 若錯誤只指出常數名稱，`code` 會是 `null`。

常見錯誤：

| 錯誤 | 意義 |
| --- | --- |
| `EOracleExpired` | 預言機價格未在同一秒內更新。請在呼叫之前加入價格更新。 |
| `EPriceGuardStale` | 價格保護機制最近沒有收到價格。請以 `refresh_market_price` 餵價（建構器預設會這麼做）。 |
| `EMarketOrderNotFillable` | 下市價單時，價格已超出其範圍。 |
| `EOrderLevelFull` | 該觸發價格已容納 256 筆訂單。請改用相差一個最小跳動單位（tick）的價格。 |
| `ENoVotingPower` | veSCA 金鑰的鎖倉已結束。 |
| `EPriceChangedInTransaction` | 同一筆交易中，同一種流動性池代幣出現兩個不同價格。請每筆交易只送出一個流動性池範本。 |

### 解析事件

事件帶有**定義**它們的套件 ID。對核心事件而言，這是原始套件，而不是最新的升級版本。`eventPackageIds(config)` 會回傳所有要篩選的 ID：

```ts
import { parseEvent, eventPackageIds } from '@scallop-io/scallop-perp-sdk';

const parsed = parseEvent(rawEvent, eventPackageIds(config));
```

用來建構使用者歷史紀錄的事件：

| 事件 | 時機 |
| --- | --- |
| `CreateTradingOrderEvent` | 下單時 |
| `OrderFilledEvent` | 訂單成交時 |
| `CancelTradingOrderEvent` | 訂單取消時 |
| `LiquidateEvent` | 倉位被清算時 |
| `IncreaseCollateralEvent`、`ReleaseCollateralEvent` | 保證金變動時 |

* veSCA、收益與手續費路由器的事件來自獎勵套件。
* `VeScaLinked` 與 `VeScaUnlinked` 來自連結轉接器套件。
* `LiquidateEvent` 會顯示損失的去向。`liquidationWaterfall(event)` 會給出缺口，以及由保險基金支付、由其他倉位分攤、由流動性提供者承擔的各是多少。
