# Errors and Events

### Decode an abort

When a transaction fails with a Move abort, `decodeMoveAbort` turns the error message into a code, the possible error names and a hint you can show to the user:

```ts
import { decodeMoveAbort, eventPackageIds } from '@scallop-io/scallop-perp-sdk';

const decoded = decodeMoveAbort(errorMessage, eventPackageIds(config));
// errorMessage example:
//   MoveAbort in 2nd command, abort code: 6 in '0x…::lp_pool::mint'
```

* It reads the gRPC execution error format. The JSON-RPC format is not read.
* Each module raises its own codes, so the abort location narrows the names. Codes from 1000 up are unique. Lower codes are shared, so a few names may be listed.
* The `code` is `null` when the error names only the constant.

Common errors:

| Error | Meaning |
| --- | --- |
| `EOracleExpired` | The oracle price was not updated in the same second. Add the price update before the call. |
| `EPriceGuardStale` | The price guard has not seen a price lately. Feed it with `refresh_market_price` (the builder does this by default). |
| `EMarketOrderNotFillable` | A market order was placed when the price was already outside its band. |
| `EOrderLevelFull` | The trigger price already holds 256 orders. Use a price one tick away. |
| `ENoVotingPower` | The veSCA key's lock has ended. |
| `EPriceChangedInTransaction` | Two different prices for one pool token in one transaction. Send one pool recipe per transaction. |

### Parse events

Events carry the ID of the package that **defined** them. For core events that is the original package, not the latest upgrade. `eventPackageIds(config)` returns every ID to filter by:

```ts
import { parseEvent, eventPackageIds } from '@scallop-io/scallop-perp-sdk';

const parsed = parseEvent(rawEvent, eventPackageIds(config));
```

Events used to build a user's history:

| Event | When |
| --- | --- |
| `CreateTradingOrderEvent` | An order is placed |
| `OrderFilledEvent` | An order fills |
| `CancelTradingOrderEvent` | An order is cancelled |
| `LiquidateEvent` | A position is liquidated |
| `IncreaseCollateralEvent`, `ReleaseCollateralEvent` | Collateral changes |

* veSCA, revenue and fee router events come from the rewards package.
* `VeScaLinked` and `VeScaUnlinked` come from the link adapter package.
* A `LiquidateEvent` shows where the loss went. `liquidationWaterfall(event)` gives the shortfall and how much was paid by insurance, shared among other positions, and borne by liquidity providers.
