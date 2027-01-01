# veSCA 手續費折扣

持有 veSCA 的錢包可享有較低的交易手續費。各等級請見 [veSCA 手續費折扣](../../scallop-perps/vesca-fee-discount.md)。

錢包只能連結**一把** veSCA 金鑰。不需存入任何東西，金鑰也不會離開錢包。你的應用程式不需要向使用者索取金鑰，SDK 會自行找到：

```ts
import { Transaction } from '@mysten/sui/transactions';
import { tierDiscountBp } from '@scallop-io/scallop-perp-sdk';

const link = perp.query.vescaLink;                     // throws unless `config.vescaLink` is set
const registry = await perp.query.rewards.getVeScaRegistry();
const linked = await link.linkedKeyOf(myAddress);      // the key linked now, or null
const best = await link.bestKey(myAddress, registry);  // the wallet's biggest usable key, or null

const tx = new Transaction();
// Link (or move to a bigger key) in the SAME transaction as the order.
if (best && best.keyId !== linked) {
  await perp.tx.linkVeSca({ keyId: best.keyId, signer: myAddress }, { tx });
}
// Every order of a linked trader rewrites their discount first.
await perp.tx.createMarketOrder({ /* … */ refreshDiscountOf: myAddress }, { tx });
```

### 讀取折扣

```ts
await perp.query.rewards.discountBpOf(myAddress);   // what fills are charged with now, in basis points
tierDiscountBp(BigInt(best.veScaAmount), registry); // what a link would grant; `nextTier` shows the next step
```

### 更新與解除連結

```ts
await perp.tx.refreshVeSca({ user: myAddress });  // anyone may send this for anyone
await perp.tx.unlinkVeSca({ signer: myAddress });
```

### 注意事項

* veSCA 會隨鎖倉期限減少而衰減，因此已儲存的折扣需透過 `refresh` 重新寫入。任何人都可以代任何人送出，Keeper 在成交使用者的訂單前也會送出。
* 已被某個錢包連結的金鑰，要經過冷卻期後才能被另一個錢包連結。`bestKey` 會略過仍在冷卻期內的金鑰（`relinkAllowedAtMs`）。
* 對鎖倉已結束的金鑰呼叫 `linkVeSca`，會以 `ENoVotingPower` 中止。
* 這些範本會自行讀取註冊表中的收益代幣。若你直接使用 `perp.builder.vescaLink`，請傳入剛剛讀取的 `registry.revenueCoins`。
