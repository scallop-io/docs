# 供應／提領資產

當使用者把資產供應到 Scallop 放貸池時，會收到 [**sCoin**](../../scallop-lend/lending/scoin.md)，代表其**放貸部位**的代幣。例如存入 **SUI** 會得到 **sSUI**，存入 **USDC** 會得到 **sUSDC**。

sCoin 的價值會隨放貸收益逐步增加，並可以**贖回**以提領底層資產。

## 供應資產

有多種方式可以把資產供應到放貸池。使用者會收到 sCoin，作為放貸部位的憑證。

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const poolName = 'sca'; // Use lowercase for pool names ('usdc', 'wal', 'sui', 'deep', etc.)
const amount = 1 * 1e9; // 1 SCA

const { effects, digest } = await scallopClient.supply(poolName, amount);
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

const poolName = 'sca'; // Use lowercase for pool names
const amount = 1 * 1e9; // 1 SCA

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Quick supply with automatic coin selection, returns the sCoin
const sCoin = await tx.supplyQuick(amount, poolName);
tx.transferObjects([sCoin], tx.pure.address(scallopBuilder.walletAddress));

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

{% hint style="info" %}
`supplyQuick` 預設回傳 **sCoin**。若要取得舊版的 **market coin**，請把第三個參數（`returnSCoin`）設為 `false`。
{% endhint %}

**一般方法（組合彈性更高）**

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const poolName = 'sca'; // Use lowercase for pool names
const amount = 1 * 1e9; // 1 SCA

const tx = scallopBuilder.createTxBlock(); // You can pass another tx into the `createTxBlock`
tx.setSender(scallopBuilder.walletAddress);

// Select the coin to supply
const { takeCoin } = await scallopBuilder.selectCoin(tx, poolName, amount);

// Supply returns a market coin, mint it into an sCoin
const marketCoin = tx.supply(takeCoin, poolName);
const sCoin = tx.mintSCoin(scallopBuilder.utils.parseMarketCoinName(poolName), marketCoin);

tx.transferObjects([sCoin], tx.pure.address(scallopBuilder.walletAddress));

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## 提領資產

有多種方式可以從放貸池提領已供應的資產。注意：提領會銷毀使用者現有的 sCoin。

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const poolName = 'sca'; // Use lowercase for pool names ('usdc', 'wal', 'sui', 'deep', etc.)
const amount = 1 * 1e9; // 1 SCA

const { effects, digest } = await scallopClient.withdraw(poolName, amount);
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

**自動選幣的快捷方法**

`withdrawQuick` 會優先使用使用者的 sCoin，sCoin 不足時再改用舊版的 market coin。

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const poolName = 'sca'; // Use lowercase for pool names
const amount = 1 * 1e9; // 1 SCA

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

const withdrawCoin = await tx.withdrawQuick(amount, poolName);
tx.transferObjects(
  [withdrawCoin],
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

const poolName = 'sca'; // Pool names are always in lowercases ('usdc', 'wal', 'sui', 'deep', etc.)
const amount = 1 * 1e9; // 1 SCA

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

const sCoinName = scallopBuilder.utils.parseSCoinName(poolName);
if (!sCoinName) throw new Error('Invalid pool name');

// Prioritize sCoins, then fall back to the old market coins
const { sCoin, marketCoin: oldMarketCoin } =
  await scallopBuilder.selectSCoinOrMarketCoin(tx, sCoinName, amount);

// Withdraw requires a market coin, burn the sCoin into a market coin first
let marketCoin = oldMarketCoin;
if (sCoin) {
  const burned = tx.burnSCoin(sCoinName, sCoin);
  if (marketCoin) {
    tx.mergeCoins(marketCoin, [burned]);
  } else {
    marketCoin = burned;
  }
}

if (!marketCoin) throw new Error(`No sCoin or market coin for ${poolName}`);
const coin = tx.withdraw(marketCoin, poolName);
tx.transferObjects([coin], tx.pure.address(scallopBuilder.walletAddress));

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
