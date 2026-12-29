# 一顆 ASIC 的誕生：晶片，不必什麼都會

42 秒 3D 動畫與專業說明，看一顆 ASIC 從分開的零件，到通電、加蓋，合成一顆 IC。

**▶ 觀看影片與說明：<https://whocare-lab.github.io/animation-lab/works/asic/>**

[![影片封面](cover.jpg)](https://whocare-lab.github.io/animation-lab/works/asic/)

CPU 什麼都能做，所以什麼都要準備。ASIC（特定應用積體電路）反過來，只為一種用途設計，把用不到的功能拿掉，換來更快、更省電。

## ASIC 是什麼

- **看用途，不看封裝**：只要晶片是為特定用途設計，就是 ASIC。覆晶封裝、CoWoS 說的是怎麼把晶片裝起來，兩件事可以自由搭配。
- **專做一件事的好處**：電路只留需要的部分，同樣的工作通常比通用晶片更省電，大量生產時單顆成本也更低。
- **代價是彈性和開發費**：功能在設計時就定下來，需求變了很難改。開發費要先付：一篇 2023 年的論文估計，7 奈米的語言模型 ASIC 約需 3,500 萬美元。 [[1]](https://arxiv.org/pdf/2307.02666)

## 結構，由上到下

1. **散熱蓋**（Lid）：保護裸晶、把熱帶到外面，也能抑制基板翹曲。 [[2]](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
1. **導熱材料**（TIM）：填滿裸晶和散熱蓋之間的微小空隙，讓熱傳得出去。
1. **ASIC 裸晶**（ASIC die）：電路面朝下，朝上的是平滑的矽背面。影片裡的電路分成專用運算陣列、SRAM 記憶體和 I/O，是示意配置。
1. **底部填膠**（Underfill）：填滿凸塊之間的縫隙，分散熱脹冷縮造成的應力，保護接點。 [[3]](https://patents.google.com/patent/US7262079)
1. **封裝基板**（Substrate）：把裸晶的細密接點，轉成電路板能接的間距。
1. **焊球**（BGA ball）：把整顆封裝焊到電路板上，電力和對外訊號都從這裡進出。

## 為什麼要「覆」晶

- **把晶片翻過來**：早期多用打線：電路面朝上，用細金屬線從晶片邊緣接出來。覆晶把電路面翻過來朝下，用凸塊直接接到基板。
- **整面都能接線**：凸塊可以鋪滿整個晶片，不只在邊緣，所以接點更多、路徑更短，供電也更穩。
- **散熱也比較好走**：電路面朝下，矽背面就朝上，正好直接貼著導熱材料和散熱蓋。

## 通電之後，三條路

- **電力（橘色）**：焊球 → 基板 → 凸塊 → 裸晶，由下往上送。
- **資料（藍色）**：在裸晶內部，SRAM 記憶體和運算陣列之間來回。離得近，就省時間也省電。
- **對外訊號（綠色）**：裸晶 → 凸塊 → 基板 → 焊球，通往外面的電路板。

## 技術人員和投資人，可以看什麼

- **翹曲與可靠度**：矽的熱膨脹係數約 2.6 ppm/°C，有機基板約 15 ppm/°C，伸縮不同步會造成翹曲與凸塊開裂。填膠和散熱蓋都和這個問題有關。 [[2]](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
- **數量夠不夠大**：ASIC 要靠出貨量攤掉開發費。用途太小或規格常變，就不一定划算。
- **不一定要先進封裝**：不是每顆 AI 晶片都要 HBM。Meta 的 MTIA 2i 用大容量 SRAM 搭配 LPDDR，適合推薦系統的推論；但論文也說明，它的記憶體頻寬不適合大型語言模型。 [[4]](https://aisystemcodesign.github.io/papers/MTIA-ISCA25.pdf)
- **什麼時候要換先進封裝**：當單顆裸晶不夠大，或記憶體頻寬跟不上，就會走向中介層加 HBM，也就是另一支影片的主題。

## 影片簡化了什麼

- 開場分解圖裡，裸晶的電路面和凸塊朝下，是組裝時的方向。中段先讓電路面朝上，是為了給您看電路，之後再翻回去接合。
- 尺寸、層數、凸塊數量和電路區塊都簡化過，也沒有畫出電路板。
- 影片先把焊球和基板合在一起。實際上，植球在前或在後，有不同做法。 [[5]](https://patentimages.storage.googleapis.com/3a/f5/9e/10ec3a3d90e6ab/US8993378.pdf) [[6]](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6255143)

## 三支影片差在哪

|   | 一顆 ASIC 的誕生 | AI 加速器 ASIC | 先進封裝 |
|---|---|---|---|
| 主題 | ASIC 是什麼、怎麼裝起來 | AI 晶片為什麼需要先進封裝 | 多顆晶片怎麼放進同一個封裝 |
| 晶片 | 單顆裸晶 | 單顆大型運算裸晶、8 組 HBM | 邏輯晶片、DRAM、4 組 HBM |
| 封裝 | 覆晶封裝 FCBGA，沒有中介層 | 2.5D 並排，CoWoS 類架構 | 2.5D 並排，加上中央 3D 疊合 |
| 接點 | 凸塊直接接封裝基板 | 微凸塊接矽中介層，再接基板 | 微凸塊接矽中介層，再接基板 |
| 適合 | 想先弄懂 ASIC | 關心 AI 算力與先進製程 | 想看晶片內部怎麼堆疊 |

## 用語對照

| 台灣 | 中國大陸 | English |
|---|---|---|
| 裸晶 | 裸片、裸芯片 | Die |
| 覆晶 | 倒装、倒装芯片 | Flip chip |
| 特定應用積體電路 | 专用集成电路 | ASIC |
| 先進封裝 | 先进封装 | Advanced packaging |
| 矽中介層 | 硅中介层、硅转接板 | Silicon interposer |
| 矽穿孔 | 硅通孔 | TSV |
| 重佈線層 | 重布线层、再布线层 | RDL |
| 高頻寬記憶體 | 高带宽内存 | HBM |
| 凸塊 | 凸点、凸块 | Bump |
| 微凸塊 | 微凸点 | Micro bump |
| 封裝基板、載板 | 封装基板 | Substrate |
| 焊球 | 焊球 | Solder ball / BGA |
| 底部填膠 | 底部填充胶 | Underfill |
| 導熱材料 | 热界面材料 | TIM |
| 散熱蓋 | 散热盖 | Lid / IHS |
| 翹曲 | 翘曲 | Warpage |
| 光罩 | 光罩、掩模版 | Reticle / Mask |
| 良率 | 良率 | Yield |

依業界常見用法整理，各公司與各地用詞仍可能不同。

## 資料來源

1. [Chiplet Cloud 論文，arXiv 2307.02666](https://arxiv.org/pdf/2307.02666)
2. [覆晶封裝翹曲研究，ECTC 2015](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
3. [美國專利 US7262079：覆晶底部填膠](https://patents.google.com/patent/US7262079)
4. [Meta MTIA 2i 論文，ISCA 2025](https://aisystemcodesign.github.io/papers/MTIA-ISCA25.pdf)
5. [美國專利 US8993378：先植球的 FCBGA 流程](https://patentimages.storage.googleapis.com/3a/f5/9e/10ec3a3d90e6ab/US8993378.pdf)
6. [美國專利 US6255143：填膠後再植球](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6255143)

## 使用說明

結構與流動皆為示意，亮度、速度與路徑經誇張處理，播放順序不代表實際製程，也不是任何廠商的產品。上蓋文字是石頭哥（元智大學 DBA 博士生）的個人作品記號，不代表元智大學的產品。配樂預設靜音，按影片上的喇叭就能聽。

另外兩支：[AI 加速器 ASIC](../ai-asic/)、[先進封裝](../packaging/)

## 作者

**石頭哥**（DBA Stone）

元智 DBA博士生｜教育部部定講師  
27年半導體品管副處｜元智大學業師｜明新科大講師

[方格子](https://vocus.cc/salon/iiStone)．[Threads](https://www.threads.net/@iistone_1)．[石頭哥工具箱](https://whocare-lab.github.io/animation-lab/toolbox/)
