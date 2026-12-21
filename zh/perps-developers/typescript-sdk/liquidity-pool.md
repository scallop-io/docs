# 流動性池

使用 `perp.tx` 範本（Recipe）提供與提領流動性。流動性池的運作方式，請見 [流動性池（SPLP）](../../scallop-perps/splp/README.md)。

```ts
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const SPLP = '0xe3685d4bb1de4a27c119603d6655fc005d6286a1b25766b1a24f00cde75fd24f::splp::SPLP';
```

### 鑄造 SPLP

```ts
const mint = await perp.tx.mintLp({
  poolIndex: 0,
  coinType: USDC,
  lpTokenType: SPLP,
  deposit: usdcCoinId,
  recipient: me
});
```

SPLP 會送到 `recipient`。

### 贖回與領取

提領分兩個步驟，中間有一段倒數等待期（首發時為 12 小時）：

```ts
// 1. Start the withdrawal.
const redeem = await perp.tx.redeem({ poolIndex: 0, lpTokenType: SPLP, lpCoin: splpCoinId });

// 2. After the countdown, claim.
const claim = await perp.tx.claim({ poolIndex: 0, lpTokenType: SPLP, coinType: USDC, recipient: me });
```

已到期的贖回，其可領取的時間長度與倒數等待期相同，且至少一小時。放置過久就會失效：下一次領取不會為它支付任何款項，其等待期也會重新開始計算。請檢查每張領取憑證的狀態：

```ts
const tickets = await perp.query.pool.getDeactivatingShares(pool, me);
// ticketStatus(t, pool, Date.now()) per ticket
```

### 部分領取

當流動性池無法以單一代幣支付整筆贖回時，可以先領取一部分：

```ts
await perp.tx.claimPartial({
  poolIndex: 0,
  lpTokenType: SPLP,
  coinType: USDC,
  maxShares: 500_000_000n,
  recipient: me
});
```

### 預覽與滑點保護

鑄造、贖回與領取都會先重新估算整個流動性池的價值。預覽時，請使用快照中重新估值後的流動性池：

```ts
import { previewMint, previewBurn } from '@scallop-io/scallop-perp-sdk';

const { poolRevalued } = await perp.snapshot(SUI);
const quote = previewMint(poolRevalued, USDC, 100_000_000n, usdcPrice, 9);
previewBurn(poolRevalued, SUI, shares, suiPrice, 9);

// Enforce the quote on chain. A smaller mint aborts the whole transaction.
await perp.tx.mintLp({
  poolIndex: 0,
  coinType: USDC,
  lpTokenType: SPLP,
  deposit: usdcCoin,
  minLpOut: (quote.lpOut * 995n) / 1000n,
  recipient: me
});
```

{% hint style="info" %}
LP 預覽請使用 `snapshot.poolRevalued`。手續費、清算與資金費等交易計算，請使用 `snapshot.pool`（已儲存的數值）。
{% endhint %}

### 重要規則

* 鑄造、贖回與領取，需要在同一筆交易中重新估算**每一種**流動性池代幣的價值。範本會為每種代幣加入 `update_liquidity_value`，而你的預言機更新器必須涵蓋相同的代幣。`builder.pool.oracleTypesForPool(poolIndex)` 會列出它們。
* 每筆交易只送出**一個流動性池範本**。每個範本都會加入自己的價格更新，同一筆交易中放兩個可能取得不同價格而中止。或者只更新一次預言機，然後重複使用。

### LP 收益

* 一筆成交的 `realized_fee_in_usd` 是交易手續費**加上**自上次成交以來累計的借貸費用，不包含資金費。若要計算交易手續費的 APR，請只使用 `realized_trading_fee`。
* 協議會從每筆費用中抽取其分成，其餘留在流動性池並推高份額價格。`lpFeeIncome(fee, protocolFeeShareBp, socializationCharge?)` 會回傳屬於 LP 的部分，`lpBorrowApr` 則對借貸 APR 套用相同的抽成。
* `sharePriceFrom(tvlUsd, shareSupply, lpDecimals)` 會從原始數字（例如索引器的資料列）計算份額價格。
