# AI 加速器 ASIC：先進製程還不夠，算力靠封裝拼出來

60 秒 3D 動畫與專業說明：一顆 AI 加速器 ASIC，怎麼用 2.5D 先進封裝把運算裸晶和 HBM 拼在一起。

**▶ 觀看影片與說明：<https://whocare-lab.github.io/animation-lab/works/ai-asic/>**

[![影片封面](cover.jpg)](https://whocare-lab.github.io/animation-lab/works/ai-asic/)

AI 晶片的算力，取決於三件事一起到位：運算裸晶夠快、記憶體供得上資料、熱帶得走。先進製程解決第一件，後兩件要靠封裝。

## 先進製程為什麼還不夠

- **一次曝光有上限**：標準光罩一次能曝光的範圍是 26×33 毫米，約 858 平方毫米，一般單顆裸晶不能超過這個範圍。想要更多算力，就得把多顆晶片裝進同一個封裝。 [[1]](https://www.tomshardware.com/tech-industry/semiconductors/tsmcs-details-next-gen-cowos-roadmap-over-14-reticle-packages-and-48x-leap-in-compute-power-expected-by-2029-massive-size-enables-24-hbm5e-stacks-and-additional-memory-bandwidth-jump)
- **裸晶越大，良率越吃緊**：同樣的缺陷密度下，面積越大，碰到缺陷的機會越高。接近光罩上限的裸晶，良率壓力最大，用的又是最貴的製程。 [[2]](https://semiengineering.com/wp-content/uploads/2026/01/Chiplet-eBook-2026.pdf)
- **算得快，資料要跟得上**：運算單元等資料的時間，就是浪費的算力，業界稱為「記憶體牆」。HBM 把介面做到上千位元寬，用寬度換頻寬，時脈可以比較低，也比較省電。 [[3]](https://www.tsmc.com/chinese/news-events/blog-article-20200803)

## 結構，由上到下

1. **散熱蓋**（Lid）：保護裸晶、把熱帶到外面，也能抑制基板翹曲。 [[4]](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
1. **導熱材料**（TIM）：填滿裸晶和散熱蓋之間的微小空隙。ASIC 和 HBM 的頂面要盡量等高，才能共用一片蓋子。
1. **AI ASIC 裸晶**（Compute die）：電路面朝下，朝上的是平滑的矽背面。影片裡的示意配置是：中間運算陣列，中央一排 SRAM，左右兩側是 HBM 介面。
1. **高頻寬記憶體**（HBM × 8）：多層 DRAM 垂直堆疊，用矽穿孔上下相連，最底下是負責控制與介面的底層裸晶。 [[5]](https://at-web1.www.anandtech.com/show/21395/tsmc-readies-hbm4-base-dies-at-12nm-and-5nm)
1. **矽中介層**（Silicon interposer）：一片帶有細密金屬線的矽。水平方向把 ASIC 和 HBM 接起來，垂直方向用矽穿孔把電力和訊號送下去。 [[6]](https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html)
1. **底部填膠**（Underfill）：填滿凸塊之間的縫隙，分散熱脹冷縮造成的應力。
1. **封裝基板**（Substrate）：把中介層的細密接點，轉成電路板能接的間距。
1. **焊球**（BGA ball）：把整顆封裝焊到電路板上，電力和對外訊號都從這裡進出。

## 三種接點，尺度差很多

| 接點 | 連接哪裡 | 常見間距 |
|---|---|---|
| 微凸塊 Micro bump | ASIC、HBM ↔ 矽中介層 | 約 30–60 微米 |
| C4 凸塊 | 矽中介層 ↔ 封裝基板 | 約 150–200 微米 |
| 焊球 BGA | 封裝基板 ↔ 電路板 | 毫米等級 |

越往上越細。中介層的價值，就在於讓最細的接點有地方可接。前兩列數字取自論文，各家產品會不同。 [[7]](https://arxiv.org/pdf/2211.13989)

## 電、資料、熱，各走各的路

- **電力往上**：焊球 → 基板 → C4 凸塊 → 矽穿孔 → 微凸塊 → 裸晶。整條路都是垂直的，越短、越密，壓降越小。
- **資料橫著走**：HBM → 微凸塊 → 中介層細線路 → 微凸塊 → ASIC 的 HBM 介面。HBM 緊貼在裸晶旁邊，就是為了讓這段路最短。
- **熱往上走**：裸晶背面 → 導熱材料 → 散熱蓋 → 外部散熱器。電路面朝下，正好讓矽背面直接對著散熱路徑。

## HBM 每一代，差在介面與速度

| 世代 | 介面寬度 | 每組頻寬上限 |
|---|---|---|
| HBM3 | 1,024 位元 | 819 GB/s |
| HBM3E | 1,024 位元 | 約 1.2 TB/s，依廠商而異 |
| HBM4 | 2,048 位元 | 2 TB/s |

對照實際產品：Google 的 Ironwood 每顆晶片有 8 組 HBM3E，共 192 GB、7.3 TB/s。 [[8]](https://www.techpowerup.com/335597/jedec-and-industry-leaders-collaborate-to-release-jesd270-4-hbm4-standard) [[9]](https://www.computerbase.de/2024-07/jedec-spezifikationen-von-hbm4-ruecken-naeher/) [[10]](https://www.techradar.com/pro/googles-most-powerful-supercomputer-ever-has-a-combined-memory-of-1-77pb-apparently-a-new-world-record-for-shared-memory-multi-cpu-setups)

## 先進製程，用在刀口上

- **運算裸晶用最先進的**：2026 年已有把 4 顆 2 奈米運算裸晶、1 顆 I/O 裸晶和 6 組 HBM 裝進同一封裝的產品開始出貨。 [[11]](https://www.tomshardware.com/uk/tech-industry/semiconductors/custom-ai-asics-examined-from-broadcom-to-mtia)
- **HBM 底層裸晶也在升級**：從 HBM4 起，底層裸晶改用邏輯製程，台積公司規畫了 12 奈米與 5 奈米兩種。 [[5]](https://at-web1.www.anandtech.com/show/21395/tsmc-readies-hbm4-base-dies-at-12nm-and-5nm)
- **中介層不必追最先進**：矽中介層常用 65 奈米等級的成熟製程，重點是面積大、線路密、良率穩。 [[12]](https://www.anandtech.com/show/16051)

## 技術人員和投資人，可以看什麼

- **中介層能做多大**：CoWoS-S 的矽中介層可做到約 3.3 倍光罩，約 2,700 平方毫米；要更大，台積公司建議改用 CoWoS-L 或 CoWoS-R。 [[13]](https://3dfabric.tsmc.com/chinese/dedicatedFoundry/technology/cowos.htm)
- **先確認每顆都是好的**：封裝裡只要一顆壞，整組昂貴零件可能一起報廢，所以組裝前的裸晶測試（已知良品，KGD）很關鍵。
- **大封裝容易翹**：矽的熱膨脹係數約 2.6 ppm/°C，有機基板約 15 ppm/°C，差距會造成翹曲與凸塊開裂。封裝越大，越需要處理這個問題。 [[4]](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
- **開發費要攤得掉**：ASIC 省的是每次運算的成本，付出的是一次性開發費。一篇 2023 年的論文估計，7 奈米的語言模型 ASIC 約需 3,500 萬美元，更先進的製程會更高。 [[14]](https://arxiv.org/pdf/2307.02666)
- **不是每顆 AI 晶片都要 HBM**：Meta 的 MTIA 2i 用大容量 SRAM 搭配 LPDDR，省下 HBM 的成本與耗電，適合推薦系統的推論；但論文也說明，它的記憶體頻寬不適合大型語言模型。 [[15]](https://aisystemcodesign.github.io/papers/MTIA-ISCA25.pdf)

## 影片簡化了什麼

- 只畫一顆運算裸晶。實際產品可能有兩顆以上的運算裸晶，另外還有 I/O 裸晶。
- 沒有畫出包覆裸晶的封膠，尺寸、層數和凸塊數量也都簡化過。
- 組裝順序是為了講解由下往上排。實際量產會先把晶片接上中介層，再裝到基板；植球在前或在後，也有不同做法。 [[16]](https://patentimages.storage.googleapis.com/3a/f5/9e/10ec3a3d90e6ab/US8993378.pdf) [[17]](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6255143)
- 電力和資料的亮度、速度、路徑都經過誇張處理。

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

1. [Tom’s Hardware：CoWoS 藍圖與光罩尺寸](https://www.tomshardware.com/tech-industry/semiconductors/tsmcs-details-next-gen-cowos-roadmap-over-14-reticle-packages-and-48x-leap-in-compute-power-expected-by-2029-massive-size-enables-24-hbm5e-stacks-and-additional-memory-bandwidth-jump)
2. [Semiconductor Engineering：Chiplet eBook 2026](https://semiengineering.com/wp-content/uploads/2026/01/Chiplet-eBook-2026.pdf)
3. [台積公司 3DFabric 介紹（繁中）](https://www.tsmc.com/chinese/news-events/blog-article-20200803)
4. [覆晶封裝翹曲研究，ECTC 2015](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
5. [AnandTech：HBM4 底層裸晶用 12 與 5 奈米](https://at-web1.www.anandtech.com/show/21395/tsmc-readies-hbm4-base-dies-at-12nm-and-5nm)
6. [Synopsys：什麼是矽中介層（繁中）](https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html)
7. [HexaMesh 論文，arXiv 2211.13989](https://arxiv.org/pdf/2211.13989)
8. [JEDEC HBM4 標準發布（TechPowerUp 轉載新聞稿）](https://www.techpowerup.com/335597/jedec-and-industry-leaders-collaborate-to-release-jesd270-4-hbm4-standard)
9. [HBM 各代頻寬整理（ComputerBase，德文）](https://www.computerbase.de/2024-07/jedec-spezifikationen-von-hbm4-ruecken-naeher/)
10. [TechRadar：Google Ironwood 規格](https://www.techradar.com/pro/googles-most-powerful-supercomputer-ever-has-a-combined-memory-of-1-77pb-apparently-a-new-world-record-for-shared-memory-multi-cpu-setups)
11. [Tom’s Hardware：客製 AI ASIC 現況（2026 年 5 月）](https://www.tomshardware.com/uk/tech-industry/semiconductors/custom-ai-asics-examined-from-broadcom-to-mtia)
12. [AnandTech：3DFabric 與中介層製程](https://www.anandtech.com/show/16051)
13. [台積公司 CoWoS 說明（繁中）](https://3dfabric.tsmc.com/chinese/dedicatedFoundry/technology/cowos.htm)
14. [Chiplet Cloud 論文，arXiv 2307.02666](https://arxiv.org/pdf/2307.02666)
15. [Meta MTIA 2i 論文，ISCA 2025](https://aisystemcodesign.github.io/papers/MTIA-ISCA25.pdf)
16. [美國專利 US8993378：先植球的 FCBGA 流程](https://patentimages.storage.googleapis.com/3a/f5/9e/10ec3a3d90e6ab/US8993378.pdf)
17. [美國專利 US6255143：填膠後再植球](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6255143)

## 使用說明

結構與流動皆為示意，不是任何廠商的產品，也和台積公司無關；CoWoS 是台積公司的註冊商標，這裡只用來說明同類架構。上蓋文字是石頭哥（元智大學 DBA 博士生）的個人作品記號，不代表元智大學的產品。配樂預設靜音，按影片上的喇叭就能聽。

另外兩支：[一顆 ASIC 的誕生](../asic/)、[先進封裝](../packaging/)

## 作者

**石頭哥**（DBA Stone）

元智 DBA博士生｜教育部部定講師  
27年半導體品管副處｜元智大學業師｜明新科大講師

[方格子](https://vocus.cc/salon/iiStone)．[Threads](https://www.threads.net/@iistone_1)．[石頭哥工具箱](https://whocare-lab.github.io/animation-lab/toolbox/)
