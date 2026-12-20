# 閃電貸款

閃電貸款讓你**不需抵押品**就能從放貸池借出資產，條件是必須在**同一筆交易**內歸還借款與手續費。若沒有還款，整筆交易都會失敗。

常見的用途有套利、部位再融資與自我清算。

## 查詢閃電貸款手續費

手續費以小數費率回傳（例如 `0.0005` 代表 0.05%）。你歸還的金額必須涵蓋借款金額加上這筆手續費。

```typescript
import { ScallopQuery } from '@scallop-io/sui-scallop-sdk';

const scallopQuery = new ScallopQuery({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  walletAddress: '0x...',
});

await scallopQuery.init();

const amount = 10 * 1e9; // 10 SUI
const fees = await scallopQuery.getFlashLoanFees(['sui']);
const fee = amount * fees.sui;
```

## 借出並歸還閃電貸款

#### 使用 ScallopClient

回呼函式（callback）會收到交易區塊與借出的幣。它必須回傳用來還款的幣，且這枚幣必須包含借款金額加上手續費。

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const poolName = 'sui';
const amount = 10 * 1e9; // 10 SUI

const { effects, digest } = await scallopClient.flashLoan(
  poolName,
  amount,
  (tx, coin) => {
    // Use the borrowed coin here, then return the coin to repay with
    return coin;
  }
);
console.log(`${effects?.status.status}: ${digest}`);
```

{% hint style="warning" %}
直接回傳借出的 `coin` 會失敗，因為它不足以支付手續費。回傳之前，請先合併一枚足以支付手續費的幣。
{% endhint %}

#### 使用 ScallopBuilder

`borrowFlashLoan` 會回傳借出的幣與一張借款收據。收據必須在同一筆交易中傳給 `repayFlashLoan`。

```typescript
import { ScallopBuilder } from '@scallop-io/sui-scallop-sdk';

const scallopBuilder = new ScallopBuilder({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopBuilder.init();

const poolName = 'sui';
const amount = 10 * 1e9; // 10 SUI

const tx = scallopBuilder.createTxBlock();
tx.setSender(scallopBuilder.walletAddress);

const [loanCoin, loan] = tx.borrowFlashLoan(amount, poolName);

// Use the loanCoin here, e.g. swap, refinance, ...
// Then prepare a coin that covers the loan amount plus the fee
const repayCoin = loanCoin;

tx.repayFlashLoan(repayCoin, loan, poolName);

const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
