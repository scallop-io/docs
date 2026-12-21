# Liquidity Pool

Provide and withdraw liquidity with the `perp.tx` recipes. For how the pool works, see [Liquidity Pool (SPLP)](../../scallop-perps/splp/README.md).

```ts
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const SPLP = '0xe3685d4bb1de4a27c119603d6655fc005d6286a1b25766b1a24f00cde75fd24f::splp::SPLP';
```

### Mint SPLP

```ts
const mint = await perp.tx.mintLp({
  poolIndex: 0,
  coinType: USDC,
  lpTokenType: SPLP,
  deposit: usdcCoinId,
  recipient: me
});
```

SPLP is sent to `recipient`.

### Redeem and claim

A withdrawal has two steps, with a countdown in between (12 hours at launch):

```ts
// 1. Start the withdrawal.
const redeem = await perp.tx.redeem({ poolIndex: 0, lpTokenType: SPLP, lpCoin: splpCoinId });

// 2. After the countdown, claim.
const claim = await perp.tx.claim({ poolIndex: 0, lpTokenType: SPLP, coinType: USDC, recipient: me });
```

A matured redemption stays claimable for as long as the countdown, at least one hour. Left longer, it lapses: the next claim pays nothing for it and its wait starts again. Check the status of each ticket:

```ts
const tickets = await perp.query.pool.getDeactivatingShares(pool, me);
// ticketStatus(t, pool, Date.now()) per ticket
```

### Partial claims

When the pool cannot pay the whole redemption in one coin, take a part:

```ts
await perp.tx.claimPartial({
  poolIndex: 0,
  lpTokenType: SPLP,
  coinType: USDC,
  maxShares: 500_000_000n,
  recipient: me
});
```

### Preview and protect against slippage

Mint, redeem and claim value the whole pool first. For previews, use the revalued pool in the snapshot:

```ts
import { previewMint, previewBurn } from '@scallop-io/scallop-perp-sdk';

const { poolRevalued } = await perp.snapshot(SUI);
const quote = previewMint(poolRevalued, USDC, 100_000_000n, usdcPrice, 9);
previewBurn(poolRevalued, SUI, shares, suiPrice, 9);

// Enforce the quote on chain. A smaller mint aborts the whole transaction.
await perp.tx.mintLp({
  poolIndex: 0,
  coinType: USDC,
  lpTokenType: SPLP,
  deposit: usdcCoin,
  minLpOut: (quote.lpOut * 995n) / 1000n,
  recipient: me
});
```

{% hint style="info" %}
Use `snapshot.poolRevalued` for LP previews. Use `snapshot.pool`, the stored values, for trading math such as fees, liquidation and funding.
{% endhint %}

### Important rules

* Mint, redeem and claim need **every** pool token revalued in the same transaction. The recipes add `update_liquidity_value` for each token, and your oracle updater must cover the same coins. `builder.pool.oracleTypesForPool(poolIndex)` lists them.
* Send **one pool recipe per transaction**. Each one adds its own price update, and two in one transaction can fetch different prices and abort. Or refresh the oracle once and reuse it.

### LP income

* A fill's `realized_fee_in_usd` is the trading fee **plus** the borrow fee accrued since the last fill. It excludes funding. For a trading-fee APR, use `realized_trading_fee` only.
* The protocol takes its share of each fee. The rest stays in the pool and raises the share price. `lpFeeIncome(fee, protocolFeeShareBp, socializationCharge?)` returns the LP part, and `lpBorrowApr` applies the same cut to a borrow APR.
* `sharePriceFrom(tvlUsd, shareSupply, lpDecimals)` computes the share price from raw numbers, such as indexer rows.
