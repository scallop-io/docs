# 鏈下服務

合約不會自行運作，有兩項鏈下服務與其搭配。

| 服務 | 功能 |
| --- | --- |
| **Keeper** | 單一程序，負責送出協議所需的每一筆交易：預言機價格更新、訂單撮合、清算、資金費與例行維護。 |
| **索引器（Indexer）** | 將鏈上事件讀入資料庫，並透過 REST API 提供，讓應用程式不必掃描區塊鏈，就能顯示歷史紀錄、K 線、倉位與流動性池統計。 |

```
 Pyth Hermes ──► Keeper ──► Sui (Perps contracts) ──► events ──► Indexer ──► REST API ──► app
                   ▲                                     │
                   └──── order and position events ◄─────┘
```

### 預言機價格

合約只接受在同一秒內寫入的價格。因此 Keeper 會這樣建構每一筆交易：

1. 從 Pyth 取得最新的已簽章價格。
2. 在鏈上驗證，並寫入 Scallop X Oracle。
3. 在同一筆交易中呼叫 Perps 函式。

Keeper 會對它涉及的每個交易對符號與流動性池代幣都這樣做。

### 信任模型

* Keeper 無法移動使用者資金或變更設定。它的角色僅限於成交訂單、清算與更新資金費。請見 [Keeper](keeper.md)。
* Keeper 只能對合約規則允許的訂單與倉位採取行動。它無法以預言機價格以外的價格成交訂單，也無法清算健康的倉位。
* 索引器是唯讀的。即使它停止運作，交易與清算仍會繼續，只有歷史紀錄與圖表會受影響。

{% content-ref url="keeper.md" %}
[keeper.md](keeper.md)
{% endcontent-ref %}

{% content-ref url="indexer-api.md" %}
[indexer-api.md](indexer-api.md)
{% endcontent-ref %}
