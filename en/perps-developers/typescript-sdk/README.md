# Perps TypeScript SDK

`@scallop-io/scallop-perp-sdk` is the TypeScript SDK for Scallop Perps. It does three things:

1. **Reads** the on-chain state a trading UI needs: markets, positions, order books, the pool, oracle prices, the price guard, and veSCA discounts.
2. **Builds** transactions for traders and liquidity providers, with the oracle price update added for you.
3. **Computes** what the contract computes: PnL, fees, borrow, funding, the liquidation check, liquidation price and LP share pricing. The math is an exact integer port of the Move code.

### Install

```bash
pnpm add @scallop-io/scallop-perp-sdk @mysten/sui
```

### The one thing you must know

Every Perps call that trades, adds or releases collateral, liquidates, mints or claims reads Scallop X Oracle and **refuses a price that was not written in the same second**. So each such transaction must contain the price update for the coins it touches, **before** the Perps call, in the same transaction.

The Perps SDK does not contain the oracle update code. Scallop's [main SDK](../../typescript-sdk/intro.md) does. You pass it in as an `OracleUpdater`:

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

* `perp.tx.*` recipes run the updater first, then add the Perps call. Use these.
* `perp.builder.*` never touch the oracle and return the raw building blocks, for callers who compose transactions by hand.
* Recipes that return a coin (`cancelOrder`, `releaseCollateral`, `withdrawProfit`, `mintLp`, `claim`) need a `recipient`, and send the coin there, so the transaction is complete as returned.

{% hint style="warning" %}
The example covers coins Scallop's main SDK knows by name. A listed asset it does not know, such as the stock tokens, has its own price feed. The updater receives that coin type like any other and must add that feed's update itself, or the order aborts with `EOracleExpired`. If `coinNameOf[t]` is `undefined`, that is the sign.
{% endhint %}

### Coins are used whole

A coin you pass as `collateral` or `deposit` is used **whole**. To use part of a coin, split it in the same transaction and pass the result:

```ts
const tx = new Transaction();
const [part] = tx.splitCoins(tx.object(coinId), [tx.pure.u64(amount)]); // or tx.gas for SUI
await perp.tx.createMarketOrder({ /* … */ collateral: part }, { tx });
```

### Configuration

The SDK has a built-in mainnet configuration, used when you pass no `network` or `config`:

```ts
import { SuiGrpcClient } from '@mysten/sui/grpc';

const sui = new SuiGrpcClient({ network: 'mainnet', baseUrl: 'https://fullnode.mainnet.sui.io:443' });
const perp = new ScallopPerpClient({ sui, oracleUpdater });
```

`getNetworkConfig('mainnet')` returns an editable copy.

{% hint style="warning" %}
Core was upgraded after the first publish, and SDK 0.8.0 (the latest as of 2027-01-02) still has the first core package built in. **Set `perpPackageId` to the latest core package and `perpOriginPackageId` to the original one**, as listed in [Package Addresses](../package-addresses.md), so your calls reach the current code:

```ts
import { getNetworkConfig, ScallopPerpClient } from '@scallop-io/scallop-perp-sdk';

const config = getNetworkConfig('mainnet');
config.perpPackageId = '0xb5e2f162bd9846465cdae27806305bd537423ac36593e7f6c7c97d5214c66a3d';
config.perpOriginPackageId = '0xdd2794f696b4ee8616b8787c1ed2ef1d42c0efde912dc30cbae8a90fa25fc50a';

const perp = new ScallopPerpClient({ sui, config, oracleUpdater });
```
{% endhint %}

The `ScallopPerpClient` constructor refuses a configuration that still has placeholder values.

### Amounts and units

* Amounts and IDs are `bigint` or decimal strings. A `number` is accepted only if it is a safe integer.
* Prices use 9 decimals. Position size uses the market's `sizeDecimal` (9 for all current markets).
* `parseScaled('10', decimals)` turns a decimal string into a raw amount. `usdToNumber(price)` turns a raw price into a number for display.

### Pages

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
