# Parameters

Values read from Sui mainnet on 2027-01-01. The protocol authority can change them at any time, so check the app for current values.

### Pool

| Parameter | Value |
| --- | --- |
| Collateral and pool asset | USDC |
| Pool deposit cap | 250,000 USDC |
| Minimum deposit | 1 USDC |
| SPLP decimals | 9 |
| Withdrawal countdown | 12 hours |
| Mint fee | 0.10% + up to 0.05% |
| Burn fee | 0.10% + up to 0.05% |
| Idle liquidity lent to Scallop Lend | None (safety buffer 100%) |

### Fees

| Parameter | Value |
| --- | --- |
| Base trading fee | 0.06% |
| Maximum trading fee | 0.30% |
| Allocated exposure | 20% of pool value |
| Fee formula | Linear |
| Protocol share of fees | 20% |
| Protocol share split | 70% treasury, 30% insurance fund |
| Borrow fee, annualized | about 0.88% at 30% utilization, 2.63% at 60%, 5.26% at 100% |
| Borrow utilization thresholds | 30% and 60% |
| Funding base rate | 0.01% per hour |
| Funding interval | 1 hour |
| Funding cap | 1% per hour |
| Liquidation fee | Up to 5% of notional (from remaining collateral) |

### Orders and positions

| Parameter | Value |
| --- | --- |
| Order expiry (open or add) | 7 days |
| Market close that has not filled | No expiry |
| Take-profit and stop-loss orders | No expiry, up to 5 per position |
| Orders per price level | 256 |
| Position cool-down | 10 seconds |
| Maximum share of pool one order may reserve | 50% |

### Markets

| Market | Max leverage | Maintenance | Price guard (1 hour) |
| --- | --- | --- | --- |
| SUI | 20x | 2.5% | 15% |
| BTC | 20x | 2.5% | 10% |
| ETH | 20x | 2.5% | 15% |
| XAUM | 20x | 2.5% | 10% |
| NVDAX | 10x | 5% | 10% |
| SPCXX | 10x | 5% | 15% |
| ANTX | 10x | 5% | 15% |

### Open interest caps

| Market | Long cap | Short cap | USD per side, about |
| --- | --- | --- | --- |
| SUI | 5,706.7 | 5,706.7 | 3,200 |
| BTC | 0.06943 | 0.06943 | 3,400 |
| ETH | 1.7071 | 1.7071 | 2,700 |
| XAUM | 0.8442 | 0.8442 | 3,000 |
| NVDAX | 16.12 | 16.12 | 2,200 |
| SPCXX | 7.74 | 7.74 | 1,200 |
| ANTX | 7.16 | 34.65 | 1,000 / 5,000 |

Caps are fixed in units of each asset, so their USD value moves with the price. The USD column uses prices from 2027-01-01. For ANTX it shows long / short. All seven markets share one insurance fund.

### veSCA discount

| veSCA | Discount |
| --- | --- |
| 10,000 | 5% |
| 50,000 | 10% |
| 250,000 | 15% |
| 1,000,000 | 20% |

### Other

| Parameter | Value |
| --- | --- |
| Mark price | Average of spot and 60-minute TWAP |
| Price guard pause | 30 minutes or longer |
| Oracle freshness | Same second as the trade |
| Insurance fund withdrawal delay | 24 hours |
