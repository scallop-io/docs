# Provide and Withdraw

### Provide liquidity

1. Choose the amount of USDC to deposit.
2. The pool values itself with a fresh oracle price and mints SPLP to you.
3. A **mint fee** is taken from the deposit.

The mint fee is 0.10% at launch, plus an additional fee of up to 0.05% when the deposit moves the pool's token mix away from its target.

### Withdraw liquidity

Withdrawing takes two steps, with a waiting time in between. The wait stops LPs from leaving the moment trouble appears.

1. **Redeem.** You request a withdrawal. Your SPLP enters a countdown of **12 hours**. It keeps earning during the wait.
2. **Claim.** After the countdown, you claim your USDC. A **burn fee** of 0.10% (plus up to 0.05% extra) is taken.

**The claim window.** A matured redemption can be claimed for as long as the countdown lasts (12 hours). If you wait longer, the countdown starts again from your next claim. Claim on time.

**Partial claims.** If the pool does not have enough free liquidity to pay all of your redemption, claim a smaller amount. The rest keeps its maturity and you can claim it later.

### When liquidity is reserved

Open positions reserve part of the pool. You can only withdraw liquidity that is not reserved or locked. If utilization is high, withdrawals may be partial until positions close.

### Pauses

If the pool is paused, deposits and withdrawals stop. The countdown does not run down the claim window while the pool is paused, so you do not lose your window.

### Fees summary

| Action | Fee |
| --- | --- |
| Mint | 0.10% + up to 0.05% |
| Burn | 0.10% + up to 0.05% |
| Withdrawal wait | 12 hours |

Mint and burn fees go to the protocol, not to other LPs.
