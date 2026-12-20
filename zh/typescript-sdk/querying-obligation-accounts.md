# 查詢債務帳戶

使用 **`ScallopQuery`** 讀取某個錢包擁有的債務帳戶，包含其抵押品、債務與風險水平。以下所有方法都是唯讀的，不需要 `secretKey`，只要有 `walletAddress` 即可。

```typescript
import { ScallopQuery } from '@scallop-io/sui-scallop-sdk';

const scallopQuery = new ScallopQuery({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  walletAddress: '0x...',
});

await scallopQuery.init();
```

## 取得持有的債務帳戶

回傳該地址擁有的每個債務帳戶的 id、key id 與鎖定狀態。當債務帳戶已質押在借款獎勵計畫中，`locked` 為 `true`。

```typescript
const obligations = await scallopQuery.getObligations();
// [{ id: '0x...', keyId: '0x...', locked: false }, ...]

// Query another wallet
const others = await scallopQuery.getObligations('0x...');
```

## 取得債務帳戶資訊

`getObligationAccounts` 回傳該地址擁有的**所有**債務帳戶的詳細抵押與借款資訊，以債務帳戶 id 作為鍵。

```typescript
const obligationAccounts = await scallopQuery.getObligationAccounts();

for (const account of Object.values(obligationAccounts)) {
  console.log(account?.obligationId);
  console.log(account?.totalDepositedValue); // total collateral value in USD
  console.log(account?.totalBorrowedValue); // total debt value in USD
  console.log(account?.totalRiskLevel); // above 1 means the obligation can be liquidated
}
```

若只要讀取單一債務帳戶，請使用 `getObligationAccount`：

```typescript
const account = await scallopQuery.getObligationAccount('0x...obligationId');

// Collaterals, keyed by coin name
const sca = account?.collaterals.sca;
console.log(sca?.depositedCoin); // deposited amount in coin unit
console.log(sca?.availableWithdrawCoin); // amount that can still be withdrawn

// Debts, keyed by coin name
const usdc = account?.debts.usdc;
console.log(usdc?.borrowedCoin); // borrowed amount in coin unit
console.log(usdc?.availableBorrowCoin); // amount that can still be borrowed
console.log(usdc?.availableRepayCoin); // amount that can be repaid
```

{% hint style="info" %}
以 `Amount` 結尾的欄位，單位是幣種的最小單位（例如 1 SUI 為 `1e9`）；以 `Coin` 結尾的欄位，單位則是幣種的一般單位。
{% endhint %}

### `ObligationAccount` 的主要欄位

| 欄位                              | 說明                                         |
| ------------------------------- | ------------------------------------------ |
| `obligationId`                  | 債務帳戶 id                                     |
| `totalDepositedValue`           | 所有已存入抵押品的總價值（USD）                          |
| `totalBorrowedValue`            | 所有債務的總價值（USD）                              |
| `totalBorrowCapacityValue`      | 抵押品允許的最大債務價值（USD）                          |
| `totalAvailableCollateralValue` | 目前債務不需要的抵押品價值（USD）                         |
| `totalRiskLevel`                | 加權後債務與不健康抵押品的比率。超過 `1` 即可被清算               |
| `collaterals`                   | 抵押品詳細資訊，以幣種名稱作為鍵                           |
| `debts`                         | 債務詳細資訊（包含借款獎勵），以幣種名稱作為鍵                    |

## 查詢債務帳戶原始資料

`queryObligation` 回傳單一債務帳戶的原始抵押品與債務數量，不含價格與風險計算。

```typescript
const obligation = await scallopQuery.queryObligation('0x...obligationId');
console.log(obligation?.collaterals, obligation?.debts);
```

## 檢查債務帳戶是否被鎖定

質押在借款獎勵計畫中的債務帳戶會被鎖定，在解除質押之前，部分操作（例如提領抵押品）無法使用。

```typescript
const locked = await scallopQuery.getObligationLocked('0x...obligationId');
```
