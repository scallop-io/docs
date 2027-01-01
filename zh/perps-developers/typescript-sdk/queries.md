# 查詢與計算

### 快照與使用者狀態

兩個呼叫就涵蓋了大多數交易畫面：

```ts
// Market, pool, prices, TWAP and the mark price for one symbol.
const snap = await perp.snapshot(SUI);

// The same, plus a user's positions and open orders.
const { positions, orders } = await perp.userState(SUI, myAddress);

// Every symbol at once, plus unclaimed profit.
const all = await perp.userStateAll(myAddress);
```

僅顯示資料的輪詢程式可以重複使用最近的讀取結果：

```ts
await perp.snapshot(SUI, undefined, { maxAgeMs: 2_000 }); // default: always fresh
```

`snap.markPairPrice` 是清算使用的 TWAP 標記價格。`snap.prices` 保存現貨價格。

### 查詢類別

若需要更細緻的控制，請使用 `perp.query`：

| 類別 | 讀取內容 |
| --- | --- |
| `market` | 市場註冊表、市場、交易對符號市場、TWAP 緩衝區 |
| `position` | 所有倉位、依使用者、依 ID |
| `order` | 訂單簿、被穿過的價格層級、依使用者或倉位查詢訂單 |
| `pool` | 流動性池、LP 憑證（`getDeactivatingShares`）、流動性池流動性 |
| `oracle` | 預言機價格 |
| `guard` | 某個交易對符號的價格保護機制 |
| `rewards` | veSCA 註冊表、手續費折扣（`discountBpOf`）、收益 |
| `vescaLink` | 已連結的金鑰與錢包的 veSCA 金鑰 |
| `profitVault`、`insurance` | 暫存的利潤與保險基金 |

### 以合約的方式估算倉位價值

```ts
import {
  ScallopPerpClient,
  settledView,
  estimatedLiquidationPrice,
  liquidationVerdict
} from '@scallop-io/scallop-perp-sdk';

const p = positions[0]!;
const prices = ScallopPerpClient.pricesFor(snap, p.collateralToken);
const ctx = ScallopPerpClient.contextFor(snap, p, await perp.query.rewards.discountBpOf(myAddress));

// Accrued borrow fee, funding and loss share folded in.
const settled = settledView(p, prices, ctx);

// Liquidation price.
const liqPrice = estimatedLiquidationPrice(
  settled,
  false, // true only when the collateral coin is also the traded asset
  prices.collateralPrice, prices.collateralPriceDecimal, prices.pairPriceDecimal,
  ctx.closingFeeRateMbp, ctx.maintenanceMarginRateBp
);

// The contract judges at spot AND at the TWAP mark.
const verdict = liquidationVerdict(p, prices, snap.markPairPrice ?? prices.pairPrice, ctx);
console.log(verdict.liquidatable);
```

### 輔助函式

| 函式 | 回傳內容 |
| --- | --- |
| `settledView` | 已套用借貸費用、資金費與損失分攤的倉位 |
| `estimatedLiquidationPrice` | 倉位被清算時的價格 |
| `liquidationVerdict` | 倉位現在是否可被清算 |
| `liquidationOutcome` | 清算費用與任何缺口 |
| `liquidationWaterfall(event)` | 清算損失如何分攤：保險基金、其他倉位、LP |
| `maxReleasingCollateral` | 可釋放多少保證金 |
| `previewMint`、`previewBurn` | LP 鑄造與銷毀的報價 |
| `tierDiscountBp` | 某個 veSCA 數量可獲得的手續費折扣 |
| `parseScaled`、`usdToNumber`、`leverageToMbp` | 單位轉換 |

### 關於準確度的說明

* `markPriceUsd` 是清算檢查使用的、混合了 TWAP 的價格。`indexPriceUsd` 是現貨價格。成交與損益（PnL）以現貨價格結算。
* 每個交易入口函式都會先推進借貸指數。`contextFor` 會將其推算到評估時間點，因此判定結果會與下一筆交易實際遇到的一致。
* 若清算時倉位已經資不抵債，則不會支付清算費用。`liquidationOutcome` 會顯示費用與缺口。
* 借貸費用與資金費在倉位被觸及時才計價。

### 應用程式轉接器

`toPerpMarket`、`toPerpPosition`、`toPerpOrder` 與 `toHistory` 會將鏈上狀態轉換成適合交易頁面使用的結構。它們採取失敗即封閉的原則：沒有價格保護機制、沒有讀取到保護機制或沒有價格的市場，會顯示為已暫停。
