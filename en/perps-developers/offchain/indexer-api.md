# Indexer and API

The indexer follows the Perps contracts' events and stores them in a database. It serves the data over a REST API, which the Scallop Perps app uses for history, charts and statistics.

### What it stores

* Raw events, and fills and orders built from them.
* Positions and liquidations.
* Funding history and funding payments.
* LP deposits, withdrawals and pool samples over time.
* Per-user statistics and volume.
* Price candles (OHLCV) from Pyth.

If the indexer falls behind, the API reports its lag. Trading itself does not depend on the indexer.

### Endpoints

All endpoints are read-only and return JSON.

| Endpoint | Returns |
| --- | --- |
| `/events` | Raw contract events |
| `/fills` | Order fills |
| `/orders` | Orders and their status |
| `/positions` | Positions |
| `/liquidations` | Liquidation records |
| `/funding/payments` | Funding paid and received |
| `/lp/actions` | LP deposits, redemptions and claims |
| `/lp/totals` | LP totals |
| `/pools/:index/samples` | Pool value over time |
| `/pools/:index/volume` | Pool volume |
| `/pools/:index/stats` | Pool statistics |
| `/pools/:index/holders` | SPLP holders, now or at a given time |
| `/pools/:index/holders/:owner` | One holder's SPLP balance changes |
| `/pools/:index/snapshots` | SPLP holder snapshots over time |
| `/volume` | Fill volume in a time range, in total and per market asset |
| `/markets/:base/funding` | Funding history for one market |
| `/markets/:base/stats` | Statistics for one market |
| `/markets/stats` | Statistics for all markets |
| `/users/:address/summary` | A user's summary |
| `/users/:address/positions` | A user's positions |
| `/leaderboard/volume` | Volume leaderboard |
| `/ohlcv` | Price candles |
| `/ohlcv/symbols` | Symbols that have candles |

Most list endpoints take filters such as user address, market and time range, and a page limit.

### Reading the chain directly

You do not need the indexer to read state. The [TypeScript SDK](../typescript-sdk/queries.md) reads markets, positions, orders and the pool straight from Sui and computes PnL, fees and liquidation prices the same way the contract does.
