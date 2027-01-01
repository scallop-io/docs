# Architecture

Scallop Perps is a set of Move packages on Sui, plus offchain services that keep it running.

### Move packages

| Package | Role |
| --- | --- |
| `scallop_library` | Shared data structures (big vector, critbit tree, leaderboard, linked tables). Depends on nothing. |
| `scallop_perp_base` | Shared admin object (`Version`) with the authority set and keeper set, capabilities and their revocation, math helpers, the oracle adapter, the TWAP buffer, the price guard and symbol helpers. |
| `scallop_perp` (core) | Trading, positions, the SPLP liquidity pool, lending of idle liquidity to Scallop Lend, the insurance fund, the profit vault, fee discount table and core admin. |
| `scallop_perp_rewards` | veSCA fee discount tiers (`vesca_booster`), revenue share, the fee router and rewards admin. |
| `scallop_perp_vesca_link` | Adapter that links a user's veSCA key to their perps account and reads its voting power. |
| `scallop_perp_splp` | The SPLP coin only (9 decimals). Its treasury capability is held inside core. |
| `scallop_perp_symbols` | Empty label types for tokenized stocks (`NVDAX`, `SPCXX`, `ANTX`), used as market identifiers. |

### Dependencies

```
scallop_library
      ▲
scallop_perp_base ──► Scallop X Oracle
      ▲
scallop_perp (core) ──► Scallop Lend
      ▲
scallop_perp_rewards
      ▲
scallop_perp_vesca_link ──► veSCA
```

Core never imports the rewards package. Rewards write into core only through a capability that core hands out.

### Key objects

* **`Version` (base):** one shared object used by all Perps packages. Holds the authority set, the keeper set, and the version numbers of base and core. Rewards and the veSCA link keep their own version numbers.
* **`MarketRegistry`:** holds markets. A market pairs one LP token with one quote token and holds one `SymbolMarket` per traded asset. Each `SymbolMarket` holds its order books, funding index and open interest.
* **`PoolRegistry`:** holds liquidity pools, each with one pool per token.
* **`PriceGuard`:** one per symbol, watches for price spikes.
* **`InsuranceFund`:** one shared vault of USDC for all markets.
* **`FeeDiscountTable`:** read by the matcher, written by the rewards package.

### Design choices

* **Same-second oracle prices.** Every entry that trades, liquidates, mints or claims reads Scallop X Oracle and refuses a price that was not written in the same second. The price update goes first in the same transaction (PTB).
* **Orders at price levels.** Resting orders are stored per order type and trigger price, at most 256 per level, so a keeper can match one level per call.
* **Keeper role separate from admin.** Keepers can only match orders, liquidate and update funding. Other upkeep calls are open to anyone.
* **Version gates.** Each package has a version number. After an upgrade, the authority can raise the number on chain to switch older versions off. Until then, older versions stay callable. As of 2027-01-02, core versions 1 and 2 have not been switched off, so always call the latest ID.
* **Upgrades keep type IDs.** After an upgrade, call the latest package ID but use the original package ID in type names and event filters. See [Package Addresses](package-addresses.md).

### Offchain

Two services run alongside the contracts: a **keeper** that sends the transactions the protocol needs, and an **indexer** that stores events and serves an API for the app. See [Offchain Services](offchain/README.md).
