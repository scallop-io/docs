# 質押／解除質押 Staking Pool（spool）（已棄用）

## **質押到 spool**

有多種方式可以把 sCoin 質押到質押池。注意：質押到 spool 後，你錢包中現有的 sCoin 會被移出。

#### 使用 ScallopClient

使用 `ScallopClient` 時，若尚無質押帳戶，會自動建立一個。

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const spoolName = 'ssca'; // Pool names are always in lowercases ('usdc', 'wal', 'sui', 'deep', 'sca', etc.)
const amount = 1 * 1e9; // 1 sSCA

const { effects, digest } = await scallopClient.stake(spoolName, amount);
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const spoolName = 'ssca'; // Pool names are always in lowercases ('usdc', 'wal', 'sui', 'deep', 'sca', etc.)
const amount = 1 * 1e9; // 1 sSCA

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

await tx.stakeQuick(amount, spoolName); // add `stakeAccountId` as third param for specific stake account

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## **從 spool 解除質押**

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const spoolName = 'ssca'; // Pool names are always in lowercases ('usdc', 'wal', 'sui', 'deep', 'sca', etc.)
const amount = 1 * 1e9; // 1 sSCA

const { effects, digest } = await scallopClient.unstake(spoolName, amount);
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const spoolName = 'ssca'; // Pool names are always in lowercases ('usdc', 'wal', 'sui', 'deep', 'sca', etc.)
const amount = 1 * 1e9; // 1 sSCA

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

await tx.unstakeQuick(amount, spoolName); // add `stakeAccountId` as third param for specific stake account

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
