# 存入／提領抵押品

使用者要借出任何資產之前，必須先把資產作為抵押品存入自己的債務帳戶。

{% hint style="info" %}
若使用者沒有債務帳戶，`ScallopClient.depositCollateral` 會自動建立一個。`ScallopBuilder` 的快捷方法則**不會**，找不到債務帳戶時會拋出錯誤。手動建立請參考[債務帳戶管理](obligation-account-management.md)。
{% endhint %}

## 存入抵押品

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const coinName = 'sca';
const amount = 1e9; // 1 SCA

const { effects, digest } = await scallopClient.depositCollateral(
  coinName,
  amount
);
console.log(`${effects?.status.status}: ${digest}`);
```

若要存入指定的債務帳戶，請把債務帳戶 id 作為第四個參數傳入：`depositCollateral(coinName, amount, true, obligationId)`。

#### 使用 ScallopBuilder

**自動選幣的快捷方法**

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const coinName = 'sca';
const amount = 1e9; // 1 SCA

// Get owned obligations
const obligations = await scallopBuilder.query.getObligations();
const obligationId = obligations[0].id;

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

await tx.depositCollateralQuick(amount, coinName, obligationId);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

**一般方法（組合彈性更高）**

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const coinName = 'sca';
const amount = 1e9; // 1 SCA

// Get owned obligations
const obligations = await scallopBuilder.query.getObligations();
const obligationId = obligations[0].id;

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Select collateral coin
const { takeCoin: collateralCoin } = await scallopBuilder.selectCoin(
  tx,
  coinName,
  amount
);

tx.depositCollateral(tx.object(obligationId), collateralCoin, coinName);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## 提領抵押品

提領抵押品需要最新的資產價格，協議才能確認債務帳戶仍然健康。

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const coinName = 'sca';
const amount = 1e9; // 1 SCA

const { effects, digest } = await scallopClient.withdrawCollateral(
  coinName,
  amount
);
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

**自動更新價格的快捷方法**

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const coinName = 'sca';
const amount = 1e9; // 1 SCA

// Get owned obligations
const obligations = await scallopBuilder.query.getObligations();
const obligationId = obligations[0].id;

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Returns the withdrawn collateral coin
const collateralCoin = await tx.takeCollateralQuick(
  amount,
  coinName,
  obligationId
);
tx.transferObjects(
  [collateralCoin],
  tx.pure.address(scallopBuilder.walletAddress)
);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

**一般方法（組合彈性更高）**

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const coinName = 'sca';
const amount = 1e9; // 1 SCA

// Get owned obligations
const obligations = await scallopBuilder.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Update asset prices before taking collateral
await tx.updateAssetPricesQuick(
  await scallopBuilder.utils.getObligationCoinNames(obligationId)
);

const collateralCoin = tx.takeCollateral(
  tx.object(obligationId),
  tx.object(obligationKey),
  amount,
  coinName
);
tx.transferObjects(
  [collateralCoin],
  tx.pure.address(scallopBuilder.walletAddress)
);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
