# Provide and Withdraw

### Provide liquidity

1. Choose the amount of USDC to deposit.
2. The pool values itself with a fresh oracle price and mints SPLP to you.
3. A **mint fee** is taken from the deposit.

The mint fee is 0.10%, plus an additional fee of up to 0.05%. The additional fee grows with the size of your deposit relative to the pool.

### Withdraw liquidity

Withdrawing takes two steps, with a waiting time in between. The wait stops LPs from leaving the moment trouble appears.

1. **Redeem.** You request a withdrawal. Your SPLP enters a countdown of **12 hours**. Its value still moves with the pool during the wait, up or down.
2. **Claim.** After the countdown, you claim your USDC. A **burn fee** of 0.10% (plus up to 0.05% extra) is taken.

**The claim window.** A matured redemption can be claimed for as long as the countdown lasts (12 hours). If you miss this window, your next claim pays nothing and starts a new 12-hour countdown. Claim on time.

**Partial claims.** If the pool does not have enough free liquidity to pay all of your redemption, claim a smaller amount. The rest keeps its maturity and you can claim it later.

### When liquidity is reserved

Open positions reserve part of the pool. You can only withdraw liquidity that is not reserved or locked. If utilization is high, withdrawals may be partial until positions close.

### Pauses

If the pool is paused, deposits and withdrawals stop. A pause does not use up an open claim window: the window starts again in full when the pool resumes.

### Fees summary

| Action | Fee |
| --- | --- |
| Mint | 0.10% + up to 0.05% |
| Burn | 0.10% + up to 0.05% |
| Withdrawal wait | 12 hours |

Mint and burn fees go to the protocol and the insurance fund, not to other LPs.
