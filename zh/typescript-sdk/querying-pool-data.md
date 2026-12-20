# 查詢資金池資料

使用 **`ScallopQuery`** 讀取市場資料，例如資金池 APY、利用率、抵押系數、閃電貸款手續費與總鎖倉價值（TVL）。這些方法不需要 `secretKey`。

```typescript
import { ScallopQuery } from '@scallop-io/sui-scallop-sdk';

const scallopQuery = new ScallopQuery({
  addressId: '695fcdc084f790c04eb068dc',
  network: 'mainnet',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  walletAddress: '0x...',
});

await scallopQuery.init();
```

{% hint style="info" %}
資料預設會先從 Scallop API 讀取，API 失敗時再改從鏈上讀取。快取的結果會在短時間內重複使用，因此重複呼叫的成本很低。建議一次取得所有資金池並重複使用結果，而不要逐一幣種呼叫。
{% endhint %}

## 取得市場資金池

回傳指定幣種的放貸池與抵押品，以幣種名稱作為鍵。若未指定幣種，則回傳所有白名單內的放貸池。

```typescript
const { pools, collaterals } = await scallopQuery.getMarketPools();

const sui = pools.sui;
console.log(sui?.supplyApy); // supply APY
console.log(sui?.borrowApy); // borrow APY
console.log(sui?.utilizationRate);
console.log(sui?.supplyCoin); // total supplied, in coin unit
console.log(sui?.borrowCoin); // total borrowed, in coin unit
console.log(sui?.coinPrice);
```

若只要取得單一資金池：

```typescript
const usdcPool = await scallopQuery.getMarketPool('usdc');
```

### `MarketPool` 的主要欄位

| 欄位                                | 說明                    |
| --------------------------------- | --------------------- |
| `supplyApr` / `supplyApy`         | 目前的放貸利率               |
| `borrowApr` / `borrowApy`         | 目前的借款利率               |
| `utilizationRate`                 | 已借出金額除以已供應金額          |
| `supplyCoin` / `borrowCoin`       | 總供應／總借出量，以幣種一般單位表示    |
| `maxSupplyCoin` / `maxBorrowCoin` | 資金池供應／借款上限，以幣種一般單位表示  |
| `conversionRate`                  | sCoin 與底層幣種之間的兌換率     |
| `borrowFee`                       | 借款時收取的手續費             |
| `minBorrowAmount`                 | 單次借款的最低金額             |
| `isIsolated`                      | 該資產是否為隔離資產            |

## 取得市場抵押品

回傳指定幣種的抵押品參數。若未指定幣種，則回傳所有白名單內的抵押品。

```typescript
const collaterals = await scallopQuery.getMarketCollaterals();

const sui = collaterals.sui;
console.log(sui?.collateralFactor); // borrowing power of the collateral
console.log(sui?.liquidationFactor); // liquidation threshold
console.log(sui?.liquidationPenalty);

// Single collateral
const sca = await scallopQuery.getMarketCollateral('sca');
```

## 取得資金池上限

```typescript
const supplyLimit = await scallopQuery.getPoolSupplyLimit('sui');
const borrowLimit = await scallopQuery.getPoolBorrowLimit('sui');
```

## 取得閃電貸款手續費

以小數回傳每個資產的費率（例如 `0.0005` 代表 0.05%）。

```typescript
const fees = await scallopQuery.getFlashLoanFees(['sui', 'usdc']);
console.log(fees.sui);
```

## 取得隔離資產

隔離資產在作為抵押品或借出時，有額外的限制。

```typescript
const isolatedAssets = await scallopQuery.getIsolatedAssets();
const isIsolated = await scallopQuery.isIsolatedAsset('sca');
```

## 取得總鎖倉價值

```typescript
const tvl = await scallopQuery.getTvl();
console.log(tvl.supplyValue); // total supplied value (USD)
console.log(tvl.borrowValue); // total borrowed value (USD)
console.log(tvl.totalValue);
```

## 取得幣價

```typescript
// All whitelisted coins, keyed by coin name
const prices = await scallopQuery.getAllCoinPrices();

// Pyth prices only
const pythPrice = await scallopQuery.getPythCoinPrice('sui');
```

## 取得借款獎勵池

```typescript
const incentivePools = await scallopQuery.getBorrowIncentivePools();
```
