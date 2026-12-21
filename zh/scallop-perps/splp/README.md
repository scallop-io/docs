# 流動性池（SPLP）

Scallop Perps 流動性池持有支撐所有交易的 USDC。任何人都可以存入 USDC 並獲得 **SPLP**，這是代表流動性池份額的代幣。

### 流動性池的作用

* 支付交易者的獲利。
* 收下交易者的虧損。
* 賺取交易手續費與借貸費用。
* 保留被清算倉位剩餘的保證金。

### SPLP 份額價格

一個 SPLP 的價格等於流動性池價值除以 SPLP 供給量。

* 存入時，您會獲得 `(deposit − fee) × SPLP supply ÷ pool value` 數量的 SPLP。
* 提領時，您的 SPLP 價值等於其所佔的流動性池份額，再扣除銷毀費用。

當流動性池賺取手續費與交易者虧損時，價格上升；當交易者獲利時，價格下降。

{% hint style="warning" %}
份額價格**不包含**交易者尚未平倉的（未實現）損益，只有在損益實現時才會變動。在交易者處於獲利狀態時提領的 LP，領到的金額如同該獲利仍屬於流動性池；選擇留下的 LP，則在獲利實現時承擔這筆損失。
{% endhint %}

### 流動性池限制

* 上線時，流動性池最多接受 **100,000 USDC**。
* 最低存款為 **1 USDC**，且一次存款至少要鑄造 1,000 個原始 SPLP 單位。
* 交易者只能預留流動性池的一部分，因此流動性池隨時都有一部分可供提領。

{% content-ref url="provide-and-withdraw.md" %}
[provide-and-withdraw.md](provide-and-withdraw.md)
{% endcontent-ref %}

{% content-ref url="returns-and-risks.md" %}
[returns-and-risks.md](returns-and-risks.md)
{% endcontent-ref %}
