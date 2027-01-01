# Scallop Perps 簡介

**Scallop Perps** 是建構於 Sui 上的永續合約交易所。交易者以 USDC 作為保證金，對加密貨幣、黃金與代幣化股票開立槓桿多單或空單。永續合約沒有到期日：倉位會一直持有，直到交易者平倉或被清算為止。

{% hint style="info" %}
Scallop Perps 目前為 **Beta** 版本，各項額度較小，設定也可能調整。建議先從小額開始。
{% endhint %}

Scallop Perps 沒有需要撮合的其他交易者訂單簿。每筆交易都是與同一個共用的**流動性池**進行，所有價格皆來自由 Pyth 提供資料的 [Scallop X Oracle](../protocol/oracles.md)。

### 參與角色

| 角色 | 職責 |
| --- | --- |
| **交易者（Trader）** | 存入 USDC 作為保證金，在市場最大槓桿的範圍內開立多單或空單。 |
| **流動性提供者（LP）** | 將 USDC 存入流動性池並獲得 **SPLP** 代幣。流動性池負責支付交易者的獲利，並收取交易者的虧損與手續費。 |
| **Keeper** | 自動化服務，負責成交訂單、清算不安全的倉位，並持續更新價格與費用。 |
| **保險基金** | 當被清算的倉位無法覆蓋其虧損時，由此儲備金優先支付。 |

### 交易流程簡述

1. 您下單後，保證金會隨訂單一併鎖定。
2. Keeper 以當前預言機價格成交訂單。
3. 倉位持有期間，您需支付**借貸費用**與**資金費**（或收取資金費），損益則隨價格變動。
4. 您可自行平倉，或由停利／停損單平倉；若剩餘保證金過低，倉位則會被清算。

完整流程請參閱[運作方式](how-it-works.md)。

### 主要特色

* SUI、BTC、ETH 與黃金最高 **20x 槓桿**；股票代幣最高 10x。
* **USDC 保證金與 USDC 獲利。** 獲利以 USDC 支付。
* **市價單、限價單與停損觸發單（Stop）**，並可為倉位設定連結的停利與停損單。
* **依偏斜程度計費。** 讓流動性池曝險更平衡的訂單，可享最低的交易手續費。詳見[手續費](trading/fees.md)。
* **多層安全機制。** 價格突波保護、各市場未平倉量上限、保險基金與暫停開關。詳見[風險管理](risk-management.md)。
* **veSCA 手續費折扣**最高 20%。詳見 [veSCA 手續費折扣](vesca-fee-discount.md)。

### 可使用的地區

Scallop Perps 依照 Scallop 應用程式的地區規則提供服務。在受限地區（目前為台灣），您可以瀏覽 Perps 頁面、平倉、增減保證金、為既有倉位設定停利與停損、取消訂單與提領，但無法開立新倉位，也無法存入 SPLP 流動性池。應用程式完全封鎖的地區，同樣無法使用 Scallop Perps。

### 接下來可以看

{% content-ref url="how-it-works.md" %}
[how-it-works.md](how-it-works.md)
{% endcontent-ref %}

{% content-ref url="markets.md" %}
[markets.md](markets.md)
{% endcontent-ref %}

{% content-ref url="trading/" %}
[trading](trading/)
{% endcontent-ref %}

{% content-ref url="splp/" %}
[splp](splp/)
{% endcontent-ref %}

{% hint style="warning" %}
永續合約是槓桿產品。您可能損失倉位中的全部保證金，且在快速行情中清算可能瞬間發生。在交易或提供流動性之前，請先閱讀[風險管理](risk-management.md)。
{% endhint %}
