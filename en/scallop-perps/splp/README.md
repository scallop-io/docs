# Liquidity Pool (SPLP)

The Scallop Perps liquidity pool holds the USDC that backs every trade. Anyone can add USDC and receive **SPLP**, a token that represents a share of the pool.

### What the pool does

* Pays traders' profits.
* Keeps traders' losses.
* Earns trading fees and borrow fees.
* Keeps what is left of liquidated positions' collateral.

### SPLP share price

The price of one SPLP is the pool's value divided by the SPLP supply.

* When you deposit, you receive `(deposit − fee) × SPLP supply ÷ pool value` in SPLP.
* When you withdraw, your SPLP is worth its share of the pool, minus the burn fee.

The price goes up when the pool earns fees and trader losses, and down when traders profit.

{% hint style="warning" %}
The share price does **not** include traders' open (unrealized) profit and loss. It changes only when profit or loss is realized. LPs who withdraw while traders are in profit are paid as if that profit were still the pool's, and LPs who stay bear it when it is realized.
{% endhint %}

### Pool limits

* The pool accepts a maximum of **100,000 USDC** at launch.
* The minimum deposit is **1 USDC**, and a deposit must mint at least 1,000 raw SPLP units.
* Traders can only reserve a share of the pool, so some of it is always available for withdrawals.

{% content-ref url="provide-and-withdraw.md" %}
[provide-and-withdraw.md](provide-and-withdraw.md)
{% endcontent-ref %}

{% content-ref url="returns-and-risks.md" %}
[returns-and-risks.md](returns-and-risks.md)
{% endcontent-ref %}
