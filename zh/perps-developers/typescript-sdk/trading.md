# 交易

所有範例皆假設你已有[設定頁面](README.md)中的 `perp` 用戶端，以及：

```ts
const SUI = '0x2::sui::SUI';
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
```

### 開倉

以一次呼叫讀取市場與價格，然後下市價單：

```ts
import { parseScaled } from '@scallop-io/scallop-perp-sdk';

const snap = await perp.snapshot(SUI);
const price = BigInt(snap.prices[SUI]!.value); // 9 decimals

// A long with 10 SUI of exposure. For 10x, the USDC coin is worth one tenth of the position.
const tx = await perp.tx.createMarketOrder({
  collateralType: USDC,
  baseType: SUI,
  side: 'long',
  size: parseScaled('10', snap.market.info.sizeDecimal),
  collateral: '<USDC coin object id>',
  oraclePrice: price,
  slippageBp: 50
});
await sui.signAndExecuteTransaction({ transaction: tx, signer });
```

* `collateralType` 是你用來支付的代幣，主網僅接受 USDC。`baseType` 是交易標的資產。
* `size` 以資產的單位計算，且必須是該市場最小交易單位（lot size）的整數倍。
* `slippageBp` 設定價格可以移動多遠，超過後訂單就不再可成交。「市價單」其實是一張限價單，其觸發價格為當前價格，並依 `slippageBp` 朝你的方向調整。

{% hint style="info" %}
訂單從不以其觸發價格成交，而是以**撮合當下的預言機價格**成交。觸發價格只決定 Keeper 是否可以成交該訂單。若在 Keeper 撮合之前，價格已超出你設定的範圍，訂單會以限價單的形式掛著。開倉或加倉的訂單會在 7 天後過期。市價平倉單不會過期，若不再需要，請自行取消。
{% endhint %}

### 等待成交

Keeper 會成交訂單，通常在約 30 秒內完成。等待成交，並在訂單仍未成交時提供取消選項：

```ts
import { waitForFill, coreFillSource, eventPackageIds } from '@scallop-io/scallop-perp-sdk';

const fill = await waitForFill({
  orderId,
  user: myAddress,
  baseType: SUI, // required: order ids start from zero in every market
  source: coreFillSource(sui, config),
  packageIds: eventPackageIds(config)
});
```

### 限價單與停損觸發單

`createOrder` 接受訂單的 `kind`：`'limit'`、`'market'` 或 `'stop'`。

* **限價**單在價格到達觸發價格時成交。
* **停損觸發**單在價格偏離觸發價格時成交。
* **市價**單在你下單時就必須已可成交，否則會以 `EMarketOrderNotFillable` 被拒絕。

```ts
const tx = await perp.tx.createOrder({
  collateralType: USDC,
  baseType: SUI,
  side: 'long',
  kind: 'limit',
  size: parseScaled('10', snap.market.info.sizeDecimal),
  triggerPrice: (price * 98n) / 100n, // buy 2% lower
  collateral: '<USDC coin object id>'
});
```

可能開倉或加倉的訂單，在前面會多帶一個呼叫：`refresh_market_price`，它會將當前價格餵給該交易對符號的價格保護機制。建構器會自動加入（`refreshGuard`，預設開啟）。若沒有它，在冷清市場上的訂單會以 `EPriceGuardStale` 失敗。

同一個精確的觸發價格，每種訂單類型最多可容納 256 筆掛單（`EOrderLevelFull`）。相差一個最小跳動單位（tick）的價格屬於不同層級。

### 停利與停損

這些是與倉位連結的僅減倉訂單，不需要保證金。

```ts
const stop = new Transaction();
await oracleUpdater(stop, [USDC, SUI]); // the oracle update must come BEFORE the order

perp.builder.trading.createStopLoss(
  {
    collateralType: USDC,
    baseType: SUI,
    positionSide: 'long',
    size: p.size,
    triggerPrice: (BigInt(p.averagePrice) * 95n) / 100n, // 5% below entry
    linkedPositionId: p.positionId
  },
  { tx: stop }
);
```

`createTakeProfit` 的用法相同。一個倉位最多可有 5 筆連結訂單，且它們不會過期。

### 增加或釋放保證金

```ts
await perp.tx.increaseCollateral({ collateralType: USDC, baseType: SUI, positionId: p.positionId, collateral: coin });
await perp.tx.releaseCollateral({ collateralType: USDC, baseType: SUI, positionId: p.positionId, amount, recipient: me });
```

`releaseCollateral` 從不支付未實現利潤。可釋放的金額上限為該倉位自身的保證金。`maxReleasingCollateral` 會計算這個上限。

### 平倉

```ts
const close = await perp.tx.closePosition({
  collateralType: USDC,
  baseType: SUI,
  positionId: p.positionId,
  positionSide: 'long',
  size: p.size,
  oraclePrice: price
});
```

傳入較小的 `size` 即可部分平倉。平倉是一張僅減倉訂單，因此不需要保證金。

### 取消訂單

```ts
const cancel = perp.tx.cancelOrder({
  collateralType: USDC,
  baseType: SUI,
  orderId,
  triggerPrice,
  recipient: me // the collateral refund goes here
});
```

每次呼叫取消一筆訂單，需提供其 ID 與觸發價格。

### 需要注意的限制

* 成交以撮合當下的預言機價格進行。停損觸發單沒有限價。
* 新訂單需要有自己的保證金，才能在流動性池中生效。啟用交易按鈕之前，請先檢查 `isTradingOpen(snap, guardAllowed, collateralType)`。價格保護機制的結果是必要的，只有 `true` 才代表市場開放。
* 沒有價格保護機制的交易對符號會拒絕新增曝險。
* 在根據與時間相關的結果採取行動之前，請先模擬完整的交易。快照是由多次讀取拼湊而成，並以你的時鐘判斷。
