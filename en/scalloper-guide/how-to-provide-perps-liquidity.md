# How to Provide Perps Liquidity

Deposit USDC into the Scallop Perps pool and receive **SPLP**. Go to the **Earn** page of the Perps section (`/perps/earn`).

{% hint style="warning" %}
SPLP is **not a stable deposit**. You are the counterparty to traders, so the value of your share changes with traders' results and with fees. Read [LP Returns and Risks](../scallop-perps/splp/returns-and-risks.md) first.
{% endhint %}

### Before you start

* Connect your wallet.
* Hold **USDC** to deposit and a little **SUI** for gas fees.

### Deposit

1. Open the **Earn** page and select **Deposit**.
2. Enter the amount under **DEPOSIT**. Use **Half** or **Max** for quick amounts.
3. Review what you will get under **RECEIVE**, and these details:
   * **SPLP Price** is the pool value divided by the SPLP supply. Open trades are not counted.
   * **Fees** are a base fee plus a rebalancing surcharge, which is only added when the selected asset is above its target weight in the pool.
   * **Slippage** and **Minimum Received** protect you if the price changes before the transaction lands.
4. Click **Deposit** and confirm in your wallet.

The button is disabled with a reason in some cases, such as **Minimum Deposit**, **Over Pool Cap** (it also shows how much room is left) or **SPLP Paused**.

### Redeem and claim

Withdrawing is a two-step process.

1. Select **Redeem** and enter the amount of SPLP. Click **Redeem and Claim**. Your SPLP is locked in a **claim ticket**. The page shows the **Waiting time** and the unlock date. You get the SPLP price at claim time, minus a small fee. You can hold several tickets at once.
2. When a ticket is ready, click **Claim**. Choose the **payout coin**, check the amount, **Fee** and **Price Impact**, and confirm. You can claim all ready tickets at once.

A banner shows **Pending Claim Tickets**, with **Claim Now** when one is ready. Claim on time: a ready ticket can only be claimed for a limited window. See [Provide and Withdraw](../scallop-perps/splp/provide-and-withdraw.md).

If the pool does not have enough of the coin you pick, choose another coin, claim a smaller amount, or try later.

### Track your position

* **Overview** shows the pool and its composition: pool size, target and current weight, utilization and borrow rate.
* **My Portfolio** shows **Your Deposit Value**, **All-time PnL**, **Unrealized PnL** and your claim tickets.
* **Pool Statistics** shows the **APR Breakdown** (trading fees, borrow interest, lending yield), fees earned over 24 hours, 7 days and 30 days, performance, max drawdown and the insurance fund.
* **My Activity** lists your deposits, redeems and claims.

Learn more: [Liquidity Pool (SPLP)](../scallop-perps/splp/README.md).
