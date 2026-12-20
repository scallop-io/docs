# 領取借款獎勵

當借款人的債務帳戶**質押**在借款獎勵計畫中時，就能賺取獎勵。獎勵依每種債務資產累積，並以獎勵池的獎勵幣種（例如 **SCA**）發放。

## 質押／解除質押債務帳戶

債務帳戶必須質押才能賺取獎勵。質押會**鎖定**債務帳戶，直到解除質押為止。

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const obligations = await scallopClient.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

// Stake
await scallopClient.stakeObligation(obligationId, obligationKey);

// Unstake
await scallopClient.unstakeObligation(obligationId, obligationKey);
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

const obligations = await scallopBuilder.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Obligation and key are optional, defaults to the user's first obligation
await tx.stakeObligationQuick(obligationId, obligationKey);
// await tx.unstakeObligationQuick(obligationId, obligationKey);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## 查詢可領取的獎勵

可領取的獎勵列在債務帳戶的每筆債務底下。

```typescript
import { ScallopQuery } from '@scallop-io/sui-scallop-sdk';

const scallopQuery = new ScallopQuery({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  walletAddress: '0x...',
});

await scallopQuery.init();

const account = await scallopQuery.getObligationAccount('0x...obligationId');

for (const [coinName, debt] of Object.entries(account?.debts ?? {})) {
  for (const reward of debt?.rewards ?? []) {
    console.log(
      `${coinName} debt: ${reward.availableClaimCoin} ${reward.coinName}`
    );
  }
}
```

## 領取獎勵

#### 使用 ScallopClient

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const obligations = await scallopClient.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const { effects, digest } = await scallopClient.claimBorrowIncentive(
  obligationId,
  obligationKey
);
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

`claimBorrowIncentiveQuick` 會回傳單一獎勵類型的獎勵幣，因此每種獎勵幣都要各呼叫一次。

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const obligations = await scallopBuilder.query.getObligations();
const { id: obligationId, keyId: obligationKey } = obligations[0];

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

const rewardCoin = await tx.claimBorrowIncentiveQuick(
  'sca', // reward coin name
  obligationId,
  obligationKey
);
tx.transferObjects(
  [rewardCoin],
  tx.pure.address(scallopBuilder.walletAddress)
);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
