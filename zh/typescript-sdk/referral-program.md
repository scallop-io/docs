# 推薦計畫

推薦計畫讓 **veSCA** 持有者，從**綁定**在其 veSCA 上的使用者所支付的借款手續費中，賺取一部分分成。使用者只能綁定一位推薦人，推薦人再領取累積的收益。

## 綁定推薦人

使用者透過推薦人的 veSCA key id 綁定推薦人。綁定之後借款，會把一部分借款手續費支付給推薦人。

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

tx.bindToReferral('0x...referrerVeScaKeyId');

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## 查詢推薦綁定

回傳該錢包所綁定推薦人的 veSCA key id，若尚未綁定則回傳 `null`。

```typescript
const referrerVeScaKey =
  await scallopBuilder.query.getVeScaKeyIdFromReferralBindings();

// Check another wallet
const other = await scallopBuilder.query.getVeScaKeyIdFromReferralBindings('0x...');
```

## 解除綁定推薦人

```typescript
const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

tx.unbindReferral();

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```

## 領取推薦收益

推薦人用自己的 veSCA key 領取收益。`claimReferralRevenueQuick` 會領取所有指定資金池的收益，並傳送給發送者。

```typescript
const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

// Claim the revenue of specific pools. Defaults to all pools if omitted
await tx.claimReferralRevenueQuick('0x...veScaKeyId', ['sui', 'usdc']);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
