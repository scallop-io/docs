# 簡介

## Scallop Typescript SDK

***

Scallop SDK 是一個 TypeScript 函式庫，提供完整的介面，讓你與 Sui 區塊鏈上的 Scallop 借貸協議互動。本文說明 SDK 的架構、核心元件與整合方式，協助開發者打造運用 Scallop 去中心化金融功能的應用程式。

### 安裝

```bash
npm install @scallop-io/sui-scallop-sdk
```

SDK 需要 **Node.js 22 或更新版本**，並同時提供 ESM 與 CJS 兩種格式。

### 核心類別

Scallop SDK 由數個核心類別組成，各自負責不同的工作：

* **Scallop**\
  **`Scallop`** 是主要類別，可用來初始化其他類別。
* **ScallopClient**\
  **`ScallopClient`** 是與 Sui 上 Scallop 借貸協議互動的主要介面。它提供易用的高階 API，讓建立交易與執行協議操作更簡單。ScallopClient 封裝了 ScallopBuilder 的功能，並提供放貸、借款、質押、抵押品管理等 DeFi 操作的便利方法，適合執行單一操作。
* **ScallopBuilder**\
  **`ScallopBuilder`** 是 Scallop SDK 的核心元件，用來在 Sui 上的 Scallop DeFi 協議中組合複雜的交易。它同時提供低階的交易組合方法，以及會自動處理幣種選擇與帳戶管理的高階快捷方法，適合在同一筆交易中執行多個操作。
* **ScallopQuery**\
  **`ScallopQuery`** 是 Scallop SDK 主要的資料讀取工具，用來取得 Scallop DeFi 協議的鏈上資料。它透過直接查詢區塊鏈與經過優化的索引器服務，提供市場資料、使用者投資組合、質押資訊與其他協議狀態。
* **ScallopUtils**\
  **`ScallopUtils`** 是負責輔助函式的類別，例如解析幣種名稱與幣種類型、取得幣價等。

### 類別依賴關係

這些類別串成一條鏈，每個類別都持有下一個類別的參照：

* **`Scallop`** 依賴 `ScallopClient`。
* **`ScallopClient`** 依賴 `ScallopBuilder`。
* **`ScallopBuilder`** 依賴 `ScallopQuery`。
* **`ScallopQuery`** 依賴 `ScallopUtils`。

每個類別都會把下一個類別公開為屬性，例如 `scallopClient.builder`、`scallopBuilder.query` 與 `scallopQuery.utils`。

### 初始化

每個類別都可以獨立初始化。你可以先單獨初始化 `ScallopQuery`，再傳給 `ScallopBuilder`，`ScallopClient` 也是同樣的做法。預設情況下，初始化 `ScallopBuilder` 時會自動建立它自己的 `ScallopQuery`。初始化的順序可以自由決定。

#### 必要參數

若要發送交易（`Scallop`、`ScallopClient`、`ScallopBuilder`），最少需要以下參數：

* `addressId`：Scallop 的 address id，例如 `'695fcdc084f790c04eb068dc'`
* `fullnodeUrl`：Sui 全節點（fullnode）的網址（或改傳入 `suiClient`）
* `secretKey` **或** `mnemonics`：簽署交易的帳戶

若只需要讀取資料（`ScallopQuery`），把簽署帳戶換成 `walletAddress` 即可。只有 `walletAddress` 無法執行交易。

#### 所有參數

```typescript
type CommonParams = {
  addressId: string; // Required
  fullnodeUrl?: string; // Required unless `suiClient` is given
  suiClient?: SuiGrpcClient; // Alternative to `fullnodeUrl`
  network?: 'mainnet' | 'testnet' | 'devnet';

  // Signer, choose one
  secretKey?: string;
  mnemonics?: string;
  walletAddress?: string; // read-only

  pythEndpoint?: string; // Pyth (Hermes) price service endpoint
  pythApiKey?: string;
  tokensPerSecond?: number; // Rate limit for on-chain reads
  priceTimeout?: number; // Pyth price cache lifetime in ms, defaults to 5000
  strictInit?: boolean; // Throw on init if required addresses/whitelist are missing
  logger?: Logger; // Defaults to a silent logger
};
```

#### 使用 Scallop 類別

```typescript
import { Scallop } from '@scallop-io/sui-scallop-sdk';

const scallop = new Scallop({
  addressId: '695fcdc084f790c04eb068dc',
  network: 'mainnet',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  secretKey: process.env.SECRET_KEY,
});

// using ScallopClient
const scallopClient = await scallop.createScallopClient();
// You can access ScallopBuilder and ScallopQuery directly from ScallopClient
const { builder, query } = scallopClient;

// Or initialize independently
const scallopQuery = await scallop.createScallopQuery();
```

#### 不使用 Scallop 類別

```typescript
import { ScallopQuery } from '@scallop-io/sui-scallop-sdk';

const scallopQuery = new ScallopQuery({
  addressId: '695fcdc084f790c04eb068dc',
  network: 'mainnet',
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443',
  walletAddress: '0x...',
});
await scallopQuery.init();
```

{% hint style="info" %}
手動建立實例後，一定要呼叫 `.init()`。`Scallop` 類別的 `create*` 方法會自動幫你呼叫。
{% endhint %}

### 讀取傳輸方式（gRPC 或 GraphQL）

預設會透過 `fullnodeUrl` 以 **gRPC** 讀取資料。你也可以設定 `readTransport: 'graphql'`，改用 **GraphQL** 讀取。無論讀取方式為何，交易一律透過 gRPC 發送。

```typescript
const scallop = new Scallop({
  addressId: '695fcdc084f790c04eb068dc',
  network: 'mainnet',
  readTransport: 'graphql',
  graphqlUrl: 'https://graphql.mainnet.sui.io/graphql', // optional, defaults to mainnet
  fullnodeUrl: 'https://fullnode.mainnet.sui.io:443', // optional, used to send transactions
  walletAddress: '0x...',
});
```

### 精簡匯入

為了讓打包後的檔案維持精簡，可以只從子路徑匯入你需要的類別：

| 匯入路徑                                  | 內容                                                           |
| ------------------------------------- | ------------------------------------------------------------ |
| `@scallop-io/sui-scallop-sdk`         | 全部內容                                                         |
| `@scallop-io/sui-scallop-sdk/client`  | `ScallopClient`                                              |
| `@scallop-io/sui-scallop-sdk/query`   | `ScallopQuery`                                               |
| `@scallop-io/sui-scallop-sdk/builder` | `ScallopBuilder`                                             |
| `@scallop-io/sui-scallop-sdk/errors`  | 具型別的錯誤類別（`ScallopError`、`ScallopRpcError` 等） |
| `@scallop-io/sui-scallop-sdk/logger`  | `consoleLogger`、`noopLogger`                                |
| `@scallop-io/sui-scallop-sdk/types`   | 僅型別定義                                                        |

### 日誌與錯誤

SDK 預設不會在主控台輸出任何內容。若要查看日誌，請傳入 logger：

```typescript
import { consoleLogger } from '@scallop-io/sui-scallop-sdk/logger';

const scallopQuery = new ScallopQuery({ /* ... */ logger: consoleLogger });
```

SDK 拋出的錯誤都繼承自 `ScallopError`，因此你可以檢查錯誤的類型，不必比對錯誤訊息。
