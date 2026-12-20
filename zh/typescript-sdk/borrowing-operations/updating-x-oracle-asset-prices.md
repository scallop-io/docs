# 更新 X-Oracle 資產價格

## 什麼是 X-Oracle

X-Oracle 是 Scallop 開發的額外安全層，透過多個預言機交叉驗證資產價格，**降低借貸協議中價格被操縱的風險**。主要預言機提供主要資料來源，其他預言機則提供額外資料，用來驗證主要預言機的準確性。存入抵押品、借出資產，或[清算不健康債務帳戶中的資產](../../scallop-lend/liquidations.md)時，都會使用 X-Oracle。

## 更新資產價格

要更新 X-Oracle 價格，必須先更新**底層來源預言機的價格**。SDK 支援 **Pyth**、**Supra** 與 **Switchboard** 作為來源預言機，並會依協議設定自動為每個資產選擇正確的預言機。

**`ScallopBuilder`** 中需要更新價格的快捷方法，**內部已包含**更新呼叫：`borrowQuick`、`takeCollateralQuick`、`borrowWithReferralQuick` 與 `liquidateQuick`。也就是說，執行這些方法之前，**不需要手動呼叫** X-Oracle 更新。

若你用一般方法自行組合流程，可以使用 **`ScallopTxBlock`** 的 **`updateAssetPricesQuick`**。它會自動更新底層來源預言機的價格，確保同一筆交易後續呼叫所使用的價格資料都是最新的。

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();
const coinNames = ['sui', 'usdc', 'sca'];

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Update assets XOracle prices
await tx.updateAssetPricesQuick(coinNames);

// Some actions to be performed after updating prices
// ....

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

{% hint style="info" %}
`updateAssetPricesQuick` 是非同步方法，務必使用 `await`。若省略幣種名稱，則會更新所有資產的價格。
{% endhint %}
