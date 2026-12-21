# 借出資產

[存入抵押品](deposit-withdraw-collateral.md)之後，使用者就可以用自己的債務帳戶借出任何資產。借出的資產會產生利息，必須還清後才能解鎖抵押品。

{% hint style="warning" %}
借款受抵押品的可借額度限制。債務帳戶若變得不健康，就可能被清算。請用[查詢債務帳戶](../querying-obligation-accounts.md)檢查風險水平。
{% endhint %}

## 借出資產

#### 使用 ScallopClient

`borrow` 需要債務帳戶 id 與 Obligation Key，兩者都可以用 `getObligations` 取得。

{% hint style="info" %}
若債務帳戶已質押在借款獎勵計畫中，`ScallopClient.borrow` 會先解除質押再借款，並在同一筆交易中重新質押。
{% endhint %}

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const poolName = 'usdc';
const amount = 1e6; // 1 USDC

const obligations = await scallopClient.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const { effects, digest } = await scallopClient.borrow(
  poolName,
  amount,
  true, // sign and send the transaction
  obligationId,
  obligationKey
);
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

**自動更新價格的快捷方法**

`borrowQuick` 會在內部更新 X-Oracle 價格，並回傳借出的幣。

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const poolName = 'usdc';
const amount = 1e6; // 1 USDC

const obligations = await scallopBuilder.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

const borrowedCoin = await tx.borrowQuick(
  amount,
  poolName,
  obligationId,
  obligationKey
);
tx.transferObjects(
  [borrowedCoin],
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

const poolName = 'usdc';
const amount = 1e6; // 1 USDC

const obligations = await scallopBuilder.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Update prices of the obligation's collaterals, debts and the borrowed asset
const coinNames = await scallopBuilder.utils.getObligationCoinNames(obligationId);
await tx.updateAssetPricesQuick([...new Set([...coinNames, poolName])]);

const borrowedCoin = tx.borrow(
  tx.object(obligationId),
  tx.object(obligationKey),
  amount,
  poolName
);
tx.transferObjects(
  [borrowedCoin],
  tx.pure.address(scallopBuilder.walletAddress)
);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## 償還資產

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const poolName = 'usdc';
const amount = 1e6; // 1 USDC

const obligations = await scallopClient.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const { effects, digest } = await scallopClient.repay(
  poolName,
  amount,
  true, // sign and send the transaction
  obligationId,
  obligationKey
);
console.log(`${effects?.status.status}: ${digest}`);
```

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

const poolName = 'usdc';
const amount = 1e6; // 1 USDC

const obligations = await scallopBuilder.query.getObligations();
const obligationId = obligations[0].id;

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

await tx.repayQuick(amount, poolName, obligationId);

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

const poolName = 'usdc';
const amount = 1e6; // 1 USDC

const obligations = await scallopBuilder.query.getObligations();
const obligationId = obligations[0].id;

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Select the coin to repay with
const { takeCoin: repayCoin } = await scallopBuilder.selectCoin(
  tx,
  poolName,
  amount
);

tx.repay(tx.object(obligationId), repayCoin, poolName);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
