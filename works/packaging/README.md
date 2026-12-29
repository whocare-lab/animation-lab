# 先進封裝：一顆晶片，其實是一棟樓

59 秒 3D 動畫與專業說明，看電力與資料怎麼流過一顆 IC。

**▶ 觀看影片與說明：<https://whocare-lab.github.io/animation-lab/works/packaging/>**

[![影片封面](cover.jpg)](https://whocare-lab.github.io/animation-lab/works/packaging/)

過去一個封裝裡，通常只有一顆晶片。先進封裝把邏輯晶片、記憶體和中介層放進同一個封裝，讓它們像住在同一棟樓裡，走樓梯就能送資料，不必開車出門。

## 2.5D 和 3D，差在哪

- **2.5D：住在同一層**：幾顆晶片並排放在矽中介層上，靠中介層的細線路互相溝通。影片裡的四組 HBM 和中央晶片就是這種關係。 [[1]](https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html)
- **3D：樓上樓下**：晶片直接疊在另一顆晶片上，用矽穿孔和微凸塊垂直相連，路徑更短。HBM 內部的多層 DRAM，和影片中央的兩片晶片，都是這種做法。
- **兩種可以一起用**：同一個封裝可以同時有並排和垂直堆疊，業界常稱為 3D／2.5D 混合封裝。影片示範的就是這種組合。 [[1]](https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html)

## 結構，由上到下

1. **散熱蓋**（Lid）：保護晶片、帶走熱量，也能抑制基板翹曲。 [[2]](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
1. **邏輯晶片**（Logic die）：負責運算，是整個封裝裡發熱最多的地方，所以放在最靠近散熱蓋的位置。
1. **中央記憶體晶片**（DRAM die）：影片用它示範「記憶體在下、邏輯在上」的垂直堆疊。
1. **高頻寬記憶體**（HBM × 4）：每一組本身就是多層 DRAM 的堆疊。並排在中央晶片兩側，縮短資料路徑。
1. **矽中介層**（Silicon interposer）：上面的重佈線層負責水平連線，裡面的矽穿孔負責垂直導通。 [[1]](https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html)
1. **封裝基板**（Substrate）：把中介層的細密接點，轉成電路板能接的間距。
1. **焊球**（BGA ball）：把整顆封裝焊到電路板上。

## 影片裡的三種流動

- **電力（橘色）**：焊球 → 基板 → 矽穿孔 → 微凸塊 → 每一顆晶片，由下往上送。
- **資料（藍色）**：HBM 垂直往下 → 中介層線路橫著走 → 再往上進邏輯晶片。
- **對外訊號（綠色）**：中介層 → 基板 → 焊球，通往封裝外面的電路板。

## 接點越往上越細

| 接點 | 連接哪裡 | 常見間距 |
|---|---|---|
| 微凸塊 Micro bump | 晶片 ↔ 矽中介層 | 約 30–60 微米 |
| C4 凸塊 | 矽中介層 ↔ 封裝基板 | 約 150–200 微米 |
| 焊球 BGA | 封裝基板 ↔ 電路板 | 毫米等級 |

間距越小，同樣面積能接的線越多，頻寬就越高。前兩列數字取自論文，各家產品會不同。 [[3]](https://arxiv.org/pdf/2211.13989)

## 難在哪裡

- **熱**：晶片疊起來，下面那片的熱要穿過上面才出得去；記憶體又怕熱。堆疊越高，散熱越難。
- **翹曲**：矽的熱膨脹係數約 2.6 ppm/°C，有機基板約 15 ppm/°C。加熱冷卻時伸縮不同步，會造成翹曲、凸塊開裂。 [[2]](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
- **良率**：一個封裝裝進很多顆晶片，只要一顆壞，整組都可能報廢。組裝前要先確認每顆都是良品（KGD）。
- **成本與距離**：矽中介層的設計與製造成本較高，訊號損耗也比封裝基板大，所以晶片之間的連線要做得很短。 [[3]](https://arxiv.org/pdf/2211.13989)

## 影片簡化了什麼

- 中央「邏輯疊在 DRAM 上」是為了示範垂直堆疊。目前常見的 AI 加速器，多半是邏輯晶片直接放在中介層上，HBM 排在旁邊。 [[4]](https://epoch.ai/data/ai-chip-components-documentation/methodology)
- 開場的分解圖和後面講解用的模型不同，開場只有單顆運算晶片。
- 尺寸、層數和凸塊數量都簡化過，也沒有畫出封膠與底部填膠。
- 播放順序是為了講解，不代表實際製程。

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

1. [Synopsys：什麼是矽中介層（繁中）](https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html)
2. [覆晶封裝翹曲研究，ECTC 2015](https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf)
3. [HexaMesh 論文，arXiv 2211.13989](https://arxiv.org/pdf/2211.13989)
4. [Epoch AI：AI 晶片零組件估算方法](https://epoch.ai/data/ai-chip-components-documentation/methodology)

## 使用說明

結構與流動皆為示意，亮度、速度與路徑經誇張處理，播放順序不代表實際製程，也不是任何廠商的產品。上蓋文字是石頭哥（元智大學 DBA 博士生）的個人作品記號，不代表元智大學的產品。配樂預設靜音，按影片上的喇叭就能聽。

另外兩支：[一顆 ASIC 的誕生](../asic/)、[AI 加速器 ASIC](../ai-asic/)

## 作者

**石頭哥**（DBA Stone）

元智 DBA博士生｜教育部部定講師  
27年半導體品管副處｜元智大學業師｜明新科大講師

[方格子](https://vocus.cc/salon/iiStone)．[Threads](https://www.threads.net/@iistone_1)．[石頭哥工具箱](https://whocare-lab.github.io/animation-lab/toolbox/)
