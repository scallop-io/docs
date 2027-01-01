# Offchain Services

The contracts do not run by themselves. Two offchain services work with them.

| Service | What it does |
| --- | --- |
| **Keeper** | One process that sends every transaction the protocol needs: oracle price updates, order matching, liquidations, funding and housekeeping. |
| **Indexer** | Reads on-chain events into a database and serves them through a REST API, so apps can show history, candles, positions and pool statistics without scanning the chain. |

```
 Pyth Hermes ──► Keeper ──► Sui (Perps contracts) ──► events ──► Indexer ──► REST API ──► app
                   ▲                                     │
                   └──── order and position events ◄─────┘
```

### Oracle prices

Contracts only accept a price written in the same second. So the keeper builds each transaction like this:

1. Fetch the latest signed prices from Pyth.
2. Verify them on chain and write them into Scallop X Oracle.
3. Call the Perps function, in the same transaction.

The keeper does this for every symbol and pool token it touches.

### Trust model

* The keeper cannot move user funds or change settings. Its role is limited to filling orders, liquidating and updating funding. See [Keeper](keeper.md).
* A keeper can only act on orders and positions that the contract's rules allow. It cannot fill an order at a price other than the oracle price, and it cannot liquidate a healthy position.
* The indexer is read-only. If it stops, trading and liquidations continue, and only history and charts are affected.

{% content-ref url="keeper.md" %}
[keeper.md](keeper.md)
{% endcontent-ref %}

{% content-ref url="indexer-api.md" %}
[indexer-api.md](indexer-api.md)
{% endcontent-ref %}
