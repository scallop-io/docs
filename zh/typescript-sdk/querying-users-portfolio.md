# 查詢使用者投資組合

投資組合可以完整呈現一個錢包在 Scallop 中的部位：供應的資產、質押的資產、抵押品、借款與鎖定的 veSCA。**`ScallopQuery`** 只要一次呼叫就能讀取。

```typescript
import { ScallopQuery } from '@scallop-io/sui-scallop-sdk';

const scallopQuery = new ScallopQuery({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  walletAddress: '0x...',
});

await scallopQuery.init();
```

## 取得使用者投資組合

```typescript
const portfolio = await scallopQuery.getUserPortfolio();

// Or for another wallet
const other = await scallopQuery.getUserPortfolio({ walletAddress: '0x...' });
```

投資組合整合了該錢包的放貸、債務帳戶與 veSCA 資料，包含總價值（USD）與所有部位的合計。

## 取得放貸部位

若只想讀取放貸部分，請使用 `getLendings`。它會回傳已供應與已質押的數量、放貸 APY，以及可供應、可提領、可質押、可解除質押與可領取的數量。

```typescript
// All whitelisted pools
const lendings = await scallopQuery.getLendings();

// Specific pools
const { sui, usdc } = await scallopQuery.getLendings(['sui', 'usdc']);
console.log(sui?.suppliedCoin); // supplied amount in coin unit
console.log(sui?.suppliedValue); // supplied value in USD
console.log(sui?.supplyApy);
console.log(sui?.availableWithdrawCoin);

// Single pool
const lending = await scallopQuery.getLending('sui');
```

## 取得借款部位

借款部位是債務帳戶的一部分，請參考[查詢債務帳戶](querying-obligation-accounts.md)。

```typescript
const obligationAccounts = await scallopQuery.getObligationAccounts();
```

## 取得錢包餘額

```typescript
// Underlying coins, keyed by coin name
const coinAmounts = await scallopQuery.getCoinAmounts(['sui', 'usdc']);

// sCoins (e.g. sSUI), keyed by the sCoin's market coin name
const sCoinAmounts = await scallopQuery.getSCoinAmounts();

// Old market coins, for users that have not migrated to sCoin
const marketCoinAmounts = await scallopQuery.getMarketCoinAmounts();
```

## 取得 veSCA

```typescript
// All veSCA keys owned by the wallet, excluding empty ones
const veScas = await scallopQuery.getVeScas({ excludeEmpty: true });
```

## 將 Market Coin 遷移為 sCoin

仍持有舊版 market coin（以及質押在 spool 中的 market coin）的使用者，可以在單一交易中全部轉換為 sCoin。這是寫入操作，因此使用 `ScallopClient`。

```typescript
import { ScallopClient } from '@scallop-io/sui-scallop-sdk';

const scallopClient = new ScallopClient({
  addressId: '695fcdc084f790c04eb068dc',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: '...', // or mnemonics: '...'
});

await scallopClient.init();

const { effects, digest } = await scallopClient.migrateAllMarketCoin();
console.log(`${effects?.status.status}: ${digest}`);
```
