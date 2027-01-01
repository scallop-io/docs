# Risk Management

Scallop Perps uses several independent layers. If one fails, the next should limit the damage.

### 1. Oracle integrity

* Prices come from **Scallop X Oracle**, fed by **Pyth**.
* The contract only accepts a price written in the **same second** as the trade.
* A price of zero is rejected.
* In one transaction, the pool uses only one oracle price per token. A transaction that tries two different prices fails.

### 2. Price guard

Each market has a **price guard** that watches the price over a rolling window (1 hour).

* If the price moves further than the threshold (10% to 15%, depending on the market), the guard **blocks new exposure** for 30 minutes. The block lasts longer if the price keeps triggering the guard.
* Closing positions, adding collateral and liquidations are **not** blocked.

### 3. Open interest caps

Each market limits the total long size and the total short size. A cap limits how much the pool can lose in one market. It does not remove the risk. See [Parameters](parameters.md).

### 4. Reserve limits

Each position reserves part of the pool, and one order can reserve at most 50% of it. Reserved liquidity cannot be withdrawn. When much of the pool is reserved, LP withdrawals may have to wait.

### 5. Liquidation design

* A position is liquidated at a **maintenance margin** before it runs out of collateral.
* Liquidation needs both the spot price and the 60-minute mark price to agree, which protects positions from short price spikes. The spot price alone is enough when the collateral no longer covers the loss. See [Liquidation](trading/liquidation.md).

### 6. Insurance fund

The insurance fund holds USDC from liquidation fees and 30% of the protocol's fee share. It pays the shortfall first when a position's loss exceeds its collateral.

The order of payment for a shortfall:

1. Insurance fund.
2. Other open positions in the same collateral, in proportion to what each one reserves. This can lower a trader's collateral.
3. LPs.

The authority can withdraw from the fund only after a 24-hour delay.

### 7. Pause switches

The authority can pause at four levels: the whole market, one symbol, the pool, or one pool token. A pause stops **new exposure and LP deposits and withdrawals**. Liquidations, adding collateral and reducing orders keep working.

### 8. Access control

* Administrative functions need an **authority** account.
* Keepers have a separate, narrower role: they can fill orders, liquidate, and update funding. They cannot change settings or move funds.
* Contract upgrades are gated by a version number, so old code can be retired.

### What is not covered

* Price gaps while an underlying market is closed. See [Markets](markets.md).
* Smart contract bugs and oracle failures. Scallop Perps is in Beta and its contracts have no third-party audit report. Limits are small for this reason.
* Your own leverage choice. Use stop-losses and keep a margin of safety.
