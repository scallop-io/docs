# Perps TypeScript SDK

`@scallop-io/scallop-perp-sdk` 是 Scallop Perps 的 TypeScript SDK，主要做三件事：

1. **讀取**交易介面所需的鏈上狀態：市場、倉位、訂單簿、流動性池、預言機價格、價格保護機制與 veSCA 折扣。
2. **建構**交易者與流動性提供者使用的交易，並自動加入預言機價格更新。
3. **計算**合約所計算的內容：損益（PnL）、手續費、借貸費用、資金費、清算檢查、清算價格與 LP 份額定價。數學運算是 Move 程式碼的精確整數移植版本。

### 安裝

```bash
pnpm add @scallop-io/scallop-perp-sdk @mysten/sui
```

### 你一定要知道的一件事

每個進行交易、增加或釋放保證金、清算、鑄造或領取的 Perps 呼叫，都會讀取 Scallop X Oracle，並且**拒絕不是在同一秒內寫入的價格**。因此每一筆這類交易都必須包含所涉及代幣的價格更新，且在同一筆交易中**排在** Perps 呼叫**之前**。

Perps SDK 本身不包含預言機更新的程式碼，Scallop 的[主要 SDK](../../typescript-sdk/intro.md) 才有。你需要將它以 `OracleUpdater` 傳入：

```ts
import { ScallopPerpClient, type OracleUpdater } from '@scallop-io/scallop-perp-sdk';
import { SuiTxBlock } from '@scallop-io/sui-kit';
// scallopBuilder: the ScallopBuilder from @scallop-io/sui-scallop-sdk you already have.

const coinNameOf: Record<string, string> = { '0x2::sui::SUI': 'sui', '0x…::usdc::USDC': 'usdc' };

const oracleUpdater: OracleUpdater = async (tx, coinTypes) => {
  const txb = new SuiTxBlock(tx); // wraps the SAME Transaction, so commands stay in order
  await scallopBuilder.updateAssetPricesQuick(txb, coinTypes.map((t) => coinNameOf[t]));
};

const perp = new ScallopPerpClient({ sui, config, oracleUpdater });
```

* `perp.tx.*` 範本（Recipe）會先執行價格更新，再加入 Perps 呼叫。請使用這些範本。
* `perp.builder.*` 不會處理預言機，只回傳原始的基礎組件，供自行手動組合交易的開發者使用。
* 會回傳代幣的範本（`cancelOrder`、`releaseCollateral`、`withdrawProfit`、`mintLp`、`claim`）需要一個 `recipient`，並會將代幣送到該處，因此回傳的交易已是完整的。

{% hint style="warning" %}
此範例涵蓋 Scallop 主要 SDK 能依名稱辨識的代幣。若上架的資產它不認得（例如股票代幣），則有自己的價格來源。更新器會像處理其他代幣一樣收到該代幣型別，並且必須自行加入該價格來源的更新，否則訂單會以 `EOracleExpired` 中止。若 `coinNameOf[t]` 為 `undefined`，就是這種情況的徵兆。
{% endhint %}

### 代幣會被整個使用

你作為 `collateral` 或 `deposit` 傳入的代幣會被**整個**使用。若只想使用其中一部分，請在同一筆交易中先拆分，再傳入拆分後的結果：

```ts
const tx = new Transaction();
const [part] = tx.splitCoins(tx.object(coinId), [tx.pure.u64(amount)]); // or tx.gas for SUI
await perp.tx.createMarketOrder({ /* … */ collateral: part }, { tx });
```

### 設定

SDK 內建主網設定，在你未傳入 `network` 或 `config` 時使用：

```ts
import { SuiGrpcClient } from '@mysten/sui/grpc';

const sui = new SuiGrpcClient({ network: 'mainnet', baseUrl: 'https://fullnode.mainnet.sui.io:443' });
const perp = new ScallopPerpClient({ sui, oracleUpdater });
```

`getNetworkConfig('mainnet')` 會回傳一份可編輯的副本。

{% hint style="warning" %}
核心套件在首次發布後經過升級，而 SDK 0.8.0（截至 2027-01-02 的最新版本）內建的仍是首次發布的核心套件。**請將 `perpPackageId` 設為最新的核心套件，並將 `perpOriginPackageId` 設為原始套件**，如[套件位址](../package-addresses.md)所列，這樣你的呼叫才會到達目前的程式碼：

```ts
import { getNetworkConfig, ScallopPerpClient } from '@scallop-io/scallop-perp-sdk';

const config = getNetworkConfig('mainnet');
config.perpPackageId = '0xb5e2f162bd9846465cdae27806305bd537423ac36593e7f6c7c97d5214c66a3d';
config.perpOriginPackageId = '0xdd2794f696b4ee8616b8787c1ed2ef1d42c0efde912dc30cbae8a90fa25fc50a';

const perp = new ScallopPerpClient({ sui, config, oracleUpdater });
```
{% endhint %}

`ScallopPerpClient` 的建構函式會拒絕仍含有佔位值的設定。

### 數量與單位

* 數量與 ID 為 `bigint` 或十進位字串。`number` 僅在它是安全整數時才會被接受。
* 價格使用 9 位小數。倉位大小使用市場的 `sizeDecimal`（目前所有市場皆為 9）。
* `parseScaled('10', decimals)` 會將十進位字串轉成原始數量。`usdToNumber(price)` 會將原始價格轉成可供顯示的數字。

### 頁面

{% content-ref url="trading.md" %}
[trading.md](trading.md)
{% endcontent-ref %}

{% content-ref url="liquidity-pool.md" %}
[liquidity-pool.md](liquidity-pool.md)
{% endcontent-ref %}

{% content-ref url="queries.md" %}
[queries.md](queries.md)
{% endcontent-ref %}

{% content-ref url="vesca-discount.md" %}
[vesca-discount.md](vesca-discount.md)
{% endcontent-ref %}

{% content-ref url="errors-and-events.md" %}
[errors-and-events.md](errors-and-events.md)
{% endcontent-ref %}
