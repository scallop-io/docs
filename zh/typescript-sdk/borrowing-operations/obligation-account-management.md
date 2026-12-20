# 債務帳戶管理

## 什麼是債務帳戶

**債務帳戶（Obligation Account）** 是一個 SUI 共享物件，代表使用者的借款部位，記錄使用者存入的抵押品與借出的資產。

建立債務帳戶時，會同時產生一把 **Obligation Key** 並轉給使用者。這把 Key 是對應債務帳戶的**所有權憑證**。

這個設計確保了**去中心化**與**安全性**：只有持有 Obligation Key 的人，才有權限修改對應的債務帳戶。

{% hint style="warning" %}
**警告！**\
由於 Obligation Key 採去中心化設計，**遺失 Key** 會導致**永久無法存取**對應的債務帳戶。

請務必**再三確認你的交易**，確保使用**正確的指令**，例如避免把 Obligation Key 轉給其他使用者的地址，或轉到黑洞地址。
{% endhint %}

## 建立債務帳戶

使用者要在 Scallop 存入資產作為抵押品或借款之前，必須先建立債務帳戶。

Scallop SDK 提供多種建立債務帳戶的方式，開發者可以選擇最符合應用流程的做法。

#### 使用 ScallopClient

你可以用 **`ScallopClient`** 在單一操作中同時建立債務帳戶與 Obligation Key。\
預設情況下，建立後 Obligation Key 會自動轉到發送者的錢包。

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

// Create obligation and obligation key, and transfer obligation key to sender
const { effects, digest } = await scallopClient.openObligation();
console.log(`${effects?.status.status}: ${digest}`);
```

#### 使用 ScallopBuilder

使用 **`ScallopBuilder`** 建立債務帳戶與 Obligation Key 的彈性更大。\
在 Obligation Key 轉到發送者的錢包**之前**，可以先用它執行**其他操作**，例如串接多個操作。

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

const [obligation, obligationKey, hotPotato] = tx.openObligation();

// Some operations with obligation and obligationKey
// e.g. deposit some assets into the obligation, borrow assets, 
// or stake the obligation account into incentive program

// Finally, return the obligation alongside the hot potato
tx.returnObligation(obligation, hotPotato);
// Transfer the obligation key to the user's address
tx.transferObjects(
  [obligationKey],
  tx.pure.address(scallopBuilder.walletAddress)
);
const { effects, digest } = await scallopBuilder.signAndSendTxBlock(tx);
console.log(`${effects?.status.status}: ${digest}`);
```
