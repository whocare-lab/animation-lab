# 產生 works/packaging/、works/asic/ 與 works/ai-asic/ 的 index.html 與 README.md。改內容只改這個檔，再執行 python3 build.py
import json,os,re
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC={
'tsmc':('台積公司 CoWoS 說明（繁中）', 'https://3dfabric.tsmc.com/chinese/dedicatedFoundry/technology/cowos.htm'),
'tsmcb':('台積公司 3DFabric 介紹（繁中）', 'https://www.tsmc.com/chinese/news-events/blog-article-20200803'),
'hbm':('JEDEC HBM4 標準發布（TechPowerUp 轉載新聞稿）', 'https://www.techpowerup.com/335597/jedec-and-industry-leaders-collaborate-to-release-jesd270-4-hbm4-standard'),
'hbmt':('HBM 各代頻寬整理（ComputerBase，德文）', 'https://www.computerbase.de/2024-07/jedec-spezifikationen-von-hbm4-ruecken-naeher/'),
'ret':('Tom’s Hardware：CoWoS 藍圖與光罩尺寸', 'https://www.tomshardware.com/tech-industry/semiconductors/tsmcs-details-next-gen-cowos-roadmap-over-14-reticle-packages-and-48x-leap-in-compute-power-expected-by-2029-massive-size-enables-24-hbm5e-stacks-and-additional-memory-bandwidth-jump'),
'ebook':('Semiconductor Engineering：Chiplet eBook 2026', 'https://semiengineering.com/wp-content/uploads/2026/01/Chiplet-eBook-2026.pdf'),
'asic':('Tom’s Hardware：客製 AI ASIC 現況（2026 年 5 月）', 'https://www.tomshardware.com/uk/tech-industry/semiconductors/custom-ai-asics-examined-from-broadcom-to-mtia'),
'iron':('TechRadar：Google Ironwood 規格', 'https://www.techradar.com/pro/googles-most-powerful-supercomputer-ever-has-a-combined-memory-of-1-77pb-apparently-a-new-world-record-for-shared-memory-multi-cpu-setups'),
'tnw':('The Next Web：Google 新一代 TPU 分成兩款', 'https://thenextweb.com/news/google-ironwood-tpu-inference-cloud-next'),
'base':('AnandTech：HBM4 底層裸晶用 12 與 5 奈米', 'https://at-web1.www.anandtech.com/show/21395/tsmc-readies-hbm4-base-dies-at-12nm-and-5nm'),
'anan':('AnandTech：3DFabric 與中介層製程', 'https://www.anandtech.com/show/16051'),
'under':('美國專利 US7262079：覆晶底部填膠','https://patents.google.com/patent/US7262079'),
'ball1':('美國專利 US8993378：先植球的 FCBGA 流程','https://patentimages.storage.googleapis.com/3a/f5/9e/10ec3a3d90e6ab/US8993378.pdf'),
'ball2':('美國專利 US6255143：填膠後再植球','https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6255143'),
'mtia':('Meta MTIA 2i 論文，ISCA 2025','https://aisystemcodesign.github.io/papers/MTIA-ISCA25.pdf'),
'nre':('Chiplet Cloud 論文，arXiv 2307.02666','https://arxiv.org/pdf/2307.02666'),
'syn':('Synopsys：什麼是矽中介層（繁中）','https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html'),
'hexa':('HexaMesh 論文，arXiv 2211.13989','https://arxiv.org/pdf/2211.13989'),
'ectc':('覆晶封裝翹曲研究，ECTC 2015','https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf'),
'epoch':('Epoch AI：AI 晶片零組件估算方法','https://epoch.ai/data/ai-chip-components-documentation/methodology')}
BIO='元智 DBA博士生｜教育部部定講師\n27年半導體品管副處｜元智大學業師｜明新科大講師'
TERM=[('裸晶','裸片、裸芯片','Die'),('覆晶','倒装、倒装芯片','Flip chip'),('特定應用積體電路','专用集成电路','ASIC'),('先進封裝','先进封装','Advanced packaging'),('矽中介層','硅中介层、硅转接板','Silicon interposer'),('矽穿孔','硅通孔','TSV'),('重佈線層','重布线层、再布线层','RDL'),('高頻寬記憶體','高带宽内存','HBM'),('凸塊','凸点、凸块','Bump'),('微凸塊','微凸点','Micro bump'),('封裝基板、載板','封装基板','Substrate'),('焊球','焊球','Solder ball / BGA'),('底部填膠','底部填充胶','Underfill'),('導熱材料','热界面材料','TIM'),('散熱蓋','散热盖','Lid / IHS'),('翹曲','翘曲','Warpage'),('光罩','光罩、掩模版','Reticle / Mask'),('良率','良率','Yield')]
CMP=('三支影片差在哪',['','一顆 ASIC 的誕生','AI 加速器 ASIC','先進封裝'],[['主題','ASIC 是什麼、怎麼裝起來','AI 晶片為什麼需要先進封裝','多顆晶片怎麼放進同一個封裝'],['晶片','單顆裸晶','單顆大型運算裸晶、8 組 HBM','邏輯晶片、DRAM、4 組 HBM'],['封裝','覆晶封裝 FCBGA，沒有中介層','2.5D 並排，CoWoS 類架構','2.5D 並排，加上中央 3D 疊合'],['接點','凸塊直接接封裝基板','微凸塊接矽中介層，再接基板','微凸塊接矽中介層，再接基板'],['適合','想先弄懂 ASIC','關心 AI 算力與先進製程','想看晶片內部怎麼堆疊']])
C=dict(dir='ai-asic',vid='ai-asic.mp4',title='先進製程，還不夠',tab='AI 加速器 ASIC：先進製程還不夠，算力靠封裝拼出來',desc='60 秒 3D 動畫與專業說明：一顆 AI 加速器 ASIC，怎麼用 2.5D 先進封裝把運算裸晶和 HBM 拼在一起。',h1=['先進製程，','還不夠'],other=[('../asic/','一顆 ASIC 的誕生'),('../packaging/','先進封裝')],aria='AI 加速器 ASIC 從分開到組合的 3D 動畫，有配樂',
foot='結構與流動皆為示意，不是任何廠商的產品，也和台積公司無關；CoWoS 是台積公司的註冊商標，這裡只用來說明同類架構。上蓋文字是石頭哥（元智大學 DBA 博士生）的個人作品記號，不代表元智大學的產品。配樂預設靜音，按影片上的喇叭就能聽。',
intro='AI 晶片的算力，取決於三件事一起到位：運算裸晶夠快、記憶體供得上資料、熱帶得走。先進製程解決第一件，後兩件要靠封裝。',
sec=[
('p','先進製程為什麼還不夠',[('一次曝光有上限','標準光罩一次能曝光的範圍是 26×33 毫米，約 858 平方毫米，一般單顆裸晶不能超過這個範圍。想要更多算力，就得把多顆晶片裝進同一個封裝。',['ret']),('裸晶越大，良率越吃緊','同樣的缺陷密度下，面積越大，碰到缺陷的機會越高。接近光罩上限的裸晶，良率壓力最大，用的又是最貴的製程。',['ebook']),('算得快，資料要跟得上','運算單元等資料的時間，就是浪費的算力，業界稱為「記憶體牆」。HBM 把介面做到上千位元寬，用寬度換頻寬，時脈可以比較低，也比較省電。',['tsmcb'])]),
('l','結構，由上到下',[('散熱蓋','Lid','#d6e2f0','保護裸晶、把熱帶到外面，也能抑制基板翹曲。',['ectc']),('導熱材料','TIM','#cca8ff','填滿裸晶和散熱蓋之間的微小空隙。ASIC 和 HBM 的頂面要盡量等高，才能共用一片蓋子。',[]),('AI ASIC 裸晶','Compute die','#6eceff','電路面朝下，朝上的是平滑的矽背面。影片裡的示意配置是：中間運算陣列，中央一排 SRAM，左右兩側是 HBM 介面。',[]),('高頻寬記憶體','HBM × 8','#ffca70','多層 DRAM 垂直堆疊，用矽穿孔上下相連，最底下是負責控制與介面的底層裸晶。',['base']),('矽中介層','Silicon interposer','#b0c8f2','一片帶有細密金屬線的矽。水平方向把 ASIC 和 HBM 接起來，垂直方向用矽穿孔把電力和訊號送下去。',['syn']),('底部填膠','Underfill','#ff9654','填滿凸塊之間的縫隙，分散熱脹冷縮造成的應力。',[]),('封裝基板','Substrate','#5cdeaa','把中介層的細密接點，轉成電路板能接的間距。',[]),('焊球','BGA ball','#ffbe54','把整顆封裝焊到電路板上，電力和對外訊號都從這裡進出。',[])]),
('t','三種接點，尺度差很多',['接點','連接哪裡','常見間距'],[['微凸塊 Micro bump','ASIC、HBM ↔ 矽中介層','約 30–60 微米'],['C4 凸塊','矽中介層 ↔ 封裝基板','約 150–200 微米'],['焊球 BGA','封裝基板 ↔ 電路板','毫米等級']],'越往上越細。中介層的價值，就在於讓最細的接點有地方可接。前兩列數字取自論文，各家產品會不同。',['hexa']),
('p','電、資料、熱，各走各的路',[('電力往上','焊球 → 基板 → C4 凸塊 → 矽穿孔 → 微凸塊 → 裸晶。整條路都是垂直的，越短、越密，壓降越小。',[]),('資料橫著走','HBM → 微凸塊 → 中介層細線路 → 微凸塊 → ASIC 的 HBM 介面。HBM 緊貼在裸晶旁邊，就是為了讓這段路最短。',[]),('熱往上走','裸晶背面 → 導熱材料 → 散熱蓋 → 外部散熱器。電路面朝下，正好讓矽背面直接對著散熱路徑。',[])]),
('t','HBM 每一代，差在介面與速度',['世代','介面寬度','每組頻寬上限'],[['HBM3','1,024 位元','819 GB/s'],['HBM3E','1,024 位元','約 1.2 TB/s，依廠商而異'],['HBM4','2,048 位元','2 TB/s']],'對照實際產品：Google 的 Ironwood 每顆晶片有 8 組 HBM3E，共 192 GB、7.3 TB/s。',['hbm','hbmt','iron']),
('p','先進製程，用在刀口上',[('運算裸晶用最先進的','2026 年已有把 4 顆 2 奈米運算裸晶、1 顆 I/O 裸晶和 6 組 HBM 裝進同一封裝的產品開始出貨。',['asic']),('HBM 底層裸晶也在升級','從 HBM4 起，底層裸晶改用邏輯製程，台積公司規畫了 12 奈米與 5 奈米兩種。',['base']),('中介層不必追最先進','矽中介層常用 65 奈米等級的成熟製程，重點是面積大、線路密、良率穩。',['anan'])]),
('p','技術人員和投資人，可以看什麼',[('中介層能做多大','CoWoS-S 的矽中介層可做到約 3.3 倍光罩，約 2,700 平方毫米；要更大，台積公司建議改用 CoWoS-L 或 CoWoS-R。',['tsmc']),('先確認每顆都是好的','封裝裡只要一顆壞，整組昂貴零件可能一起報廢，所以組裝前的裸晶測試（已知良品，KGD）很關鍵。',[]),('大封裝容易翹','矽的熱膨脹係數約 2.6 ppm/°C，有機基板約 15 ppm/°C，差距會造成翹曲與凸塊開裂。封裝越大，越需要處理這個問題。',['ectc']),('開發費要攤得掉','ASIC 省的是每次運算的成本，付出的是一次性開發費。一篇 2023 年的論文估計，7 奈米的語言模型 ASIC 約需 3,500 萬美元，更先進的製程會更高。',['nre']),('不是每顆 AI 晶片都要 HBM','Meta 的 MTIA 2i 用大容量 SRAM 搭配 LPDDR，省下 HBM 的成本與耗電，適合推薦系統的推論；但論文也說明，它的記憶體頻寬不適合大型語言模型。',['mtia'])]),
('n','影片簡化了什麼',['只畫一顆運算裸晶。實際產品可能有兩顆以上的運算裸晶，另外還有 I/O 裸晶。','沒有畫出包覆裸晶的封膠，尺寸、層數和凸塊數量也都簡化過。','組裝順序是為了講解由下往上排。實際量產會先把晶片接上中介層，再裝到基板；植球在前或在後，也有不同做法。','電力和資料的亮度、速度、路徑都經過誇張處理。'],['ball1','ball2'])],
chap=[(0,'整體分解','Exploded view','從上到下七層。中間的裸晶電路面朝下，看到的是矽背面。','#dfe7f0'),(5.8,'基板與焊球','Substrate + BGA','支撐整個封裝，把細密接點轉成電路板能接的間距。','#5cdeaa'),(9.8,'矽中介層','Silicon interposer','上面走極細線路，裡面有矽穿孔垂直導通。','#b0c8f2'),(14,'高頻寬記憶體','HBM × 8','DRAM 垂直堆疊，緊貼運算裸晶兩側。','#ffca70'),(18.8,'ASIC 裸晶','Compute die','先翻過來看電路面，再翻回去朝下接合。','#6eceff'),(30,'電力','Power','焊球、基板、C4、矽穿孔、微凸塊，一路往上送。','#ffbe54'),(35.4,'資料','Data','HBM 經過中介層的細線路，把資料送進運算陣列。','#60d6ff'),(41,'合攏填膠','Underfill','各層合攏，底部填膠保護 C4 凸塊。','#ff9654'),(47.6,'導熱與上蓋','TIM + Lid','ASIC 和 HBM 頂面等高，一起把熱傳給散熱蓋。','#cca8ff'),(54,'完成','AI ASIC','先進製程負責運算，先進封裝負責供得上資料。','#dfe7f0')],dur=60)
A=dict(dir='asic',vid='asic.mp4',title='晶片，不必什麼都會',tab='一顆 ASIC 的誕生：晶片，不必什麼都會',desc='42 秒 3D 動畫與專業說明，看一顆 ASIC 從分開的零件，到通電、加蓋，合成一顆 IC。',h1=['晶片，','不必什麼都會'],other=[('../ai-asic/','AI 加速器 ASIC'),('../packaging/','先進封裝')],aria='一顆 ASIC 從分開到組合的 3D 動畫，有配樂',
foot='結構與流動皆為示意，亮度、速度與路徑經誇張處理，播放順序不代表實際製程，也不是任何廠商的產品。上蓋文字是石頭哥（元智大學 DBA 博士生）的個人作品記號，不代表元智大學的產品。配樂預設靜音，按影片上的喇叭就能聽。',
intro='CPU 什麼都能做，所以什麼都要準備。ASIC（特定應用積體電路）反過來，只為一種用途設計，把用不到的功能拿掉，換來更快、更省電。',
sec=[
('p','ASIC 是什麼',[('看用途，不看封裝','只要晶片是為特定用途設計，就是 ASIC。覆晶封裝、CoWoS 說的是怎麼把晶片裝起來，兩件事可以自由搭配。',[]),('專做一件事的好處','電路只留需要的部分，同樣的工作通常比通用晶片更省電，大量生產時單顆成本也更低。',[]),('代價是彈性和開發費','功能在設計時就定下來，需求變了很難改。開發費要先付：一篇 2023 年的論文估計，7 奈米的語言模型 ASIC 約需 3,500 萬美元。',['nre'])]),
('l','結構，由上到下',[('散熱蓋','Lid','#d6e2f0','保護裸晶、把熱帶到外面，也能抑制基板翹曲。',['ectc']),('導熱材料','TIM','#cca8ff','填滿裸晶和散熱蓋之間的微小空隙，讓熱傳得出去。',[]),('ASIC 裸晶','ASIC die','#6eceff','電路面朝下，朝上的是平滑的矽背面。影片裡的電路分成專用運算陣列、SRAM 記憶體和 I/O，是示意配置。',[]),('底部填膠','Underfill','#ff9654','填滿凸塊之間的縫隙，分散熱脹冷縮造成的應力，保護接點。',['under']),('封裝基板','Substrate','#5cdeaa','把裸晶的細密接點，轉成電路板能接的間距。',[]),('焊球','BGA ball','#ffca70','把整顆封裝焊到電路板上，電力和對外訊號都從這裡進出。',[])]),
('p','為什麼要「覆」晶',[('把晶片翻過來','早期多用打線：電路面朝上，用細金屬線從晶片邊緣接出來。覆晶把電路面翻過來朝下，用凸塊直接接到基板。',[]),('整面都能接線','凸塊可以鋪滿整個晶片，不只在邊緣，所以接點更多、路徑更短，供電也更穩。',[]),('散熱也比較好走','電路面朝下，矽背面就朝上，正好直接貼著導熱材料和散熱蓋。',[])]),
('p','通電之後，三條路',[('電力（橘色）','焊球 → 基板 → 凸塊 → 裸晶，由下往上送。',[]),('資料（藍色）','在裸晶內部，SRAM 記憶體和運算陣列之間來回。離得近，就省時間也省電。',[]),('對外訊號（綠色）','裸晶 → 凸塊 → 基板 → 焊球，通往外面的電路板。',[])]),
('p','技術人員和投資人，可以看什麼',[('翹曲與可靠度','矽的熱膨脹係數約 2.6 ppm/°C，有機基板約 15 ppm/°C，伸縮不同步會造成翹曲與凸塊開裂。填膠和散熱蓋都和這個問題有關。',['ectc']),('數量夠不夠大','ASIC 要靠出貨量攤掉開發費。用途太小或規格常變，就不一定划算。',[]),('不一定要先進封裝','不是每顆 AI 晶片都要 HBM。Meta 的 MTIA 2i 用大容量 SRAM 搭配 LPDDR，適合推薦系統的推論；但論文也說明，它的記憶體頻寬不適合大型語言模型。',['mtia']),('什麼時候要換先進封裝','當單顆裸晶不夠大，或記憶體頻寬跟不上，就會走向中介層加 HBM，也就是另一支影片的主題。',[])]),
('n','影片簡化了什麼',['開場分解圖裡，裸晶的電路面和凸塊朝下，是組裝時的方向。中段先讓電路面朝上，是為了給您看電路，之後再翻回去接合。','尺寸、層數、凸塊數量和電路區塊都簡化過，也沒有畫出電路板。','影片先把焊球和基板合在一起。實際上，植球在前或在後，有不同做法。'],['ball1','ball2'])],
chap=[(0,'整體分解','Exploded view','由上到下：散熱蓋、導熱材料、裸晶、基板、焊球。裸晶的電路面朝下。','#dfe7f0'),(5.4,'基板與焊球','Substrate + BGA','基板負責走線與支撐，底部焊球接到電路板。','#5cdeaa'),(9.6,'ASIC 裸晶','ASIC die','先看電路面：電路只為一種用途設計，用不到的功能就不放。','#6eceff'),(15.2,'覆晶接合','Flip chip','翻面讓電路朝下，用整片凸塊直接接上基板。','#ffca70'),(19.6,'底部填膠','Underfill','膠從一側流進縫隙，保護凸塊、分散應力。','#ff9654'),(23.2,'通電','Power on','電力往上送進裸晶，資料在記憶體與陣列間跑。','#ffbe54'),(30.2,'導熱材料','TIM','填滿裸晶與散熱蓋的縫隙，讓熱傳得出去。','#cca8ff'),(33.4,'散熱蓋','Lid','蓋上後保護裸晶，也把熱帶到外面。','#d6e2f0'),(36.6,'完成','ASIC','六個部分合成一顆，只為一種用途而生。','#dfe7f0')],dur=42)
B=dict(other=[('../asic/','一顆 ASIC 的誕生'),('../ai-asic/','AI 加速器 ASIC')],dir='packaging',vid='packaging.mp4',title='一顆晶片，其實是一棟樓',tab='先進封裝：一顆晶片，其實是一棟樓',desc='59 秒 3D 動畫與專業說明，看電力與資料怎麼流過一顆 IC。',h1=['一顆晶片，','其實是一棟樓'],aria='先進封裝逐層組裝的 3D 動畫，有配樂',extra=('../take-apart/','換你親手拆開看'),
foot='結構與流動皆為示意，亮度、速度與路徑經誇張處理，播放順序不代表實際製程，也不是任何廠商的產品。上蓋文字是石頭哥（元智大學 DBA 博士生）的個人作品記號，不代表元智大學的產品。配樂預設靜音，按影片上的喇叭就能聽。',
intro='過去一個封裝裡，通常只有一顆晶片。先進封裝把邏輯晶片、記憶體和中介層放進同一個封裝，讓它們像住在同一棟樓裡，走樓梯就能送資料，不必開車出門。',
sec=[
('p','2.5D 和 3D，差在哪',[('2.5D：住在同一層','幾顆晶片並排放在矽中介層上，靠中介層的細線路互相溝通。影片裡的四組 HBM 和中央晶片就是這種關係。',['syn']),('3D：樓上樓下','晶片直接疊在另一顆晶片上，用矽穿孔和微凸塊垂直相連，路徑更短。HBM 內部的多層 DRAM，和影片中央的兩片晶片，都是這種做法。',[]),('兩種可以一起用','同一個封裝可以同時有並排和垂直堆疊，業界常稱為 3D／2.5D 混合封裝。影片示範的就是這種組合。',['syn'])]),
('l','結構，由上到下',[('散熱蓋','Lid','#d6e2f0','保護晶片、帶走熱量，也能抑制基板翹曲。',['ectc']),('邏輯晶片','Logic die','#6eceff','負責運算，是整個封裝裡發熱最多的地方，所以放在最靠近散熱蓋的位置。',[]),('中央記憶體晶片','DRAM die','#cc9eff','影片用它示範「記憶體在下、邏輯在上」的垂直堆疊。',[]),('高頻寬記憶體','HBM × 4','#ffca70','每一組本身就是多層 DRAM 的堆疊。並排在中央晶片兩側，縮短資料路徑。',[]),('矽中介層','Silicon interposer','#b0c8f2','上面的重佈線層負責水平連線，裡面的矽穿孔負責垂直導通。',['syn']),('封裝基板','Substrate','#5cdeaa','把中介層的細密接點，轉成電路板能接的間距。',[]),('焊球','BGA ball','#ffbe54','把整顆封裝焊到電路板上。',[])]),
('p','影片裡的三種流動',[('電力（橘色）','焊球 → 基板 → 矽穿孔 → 微凸塊 → 每一顆晶片，由下往上送。',[]),('資料（藍色）','HBM 垂直往下 → 中介層線路橫著走 → 再往上進邏輯晶片。',[]),('對外訊號（綠色）','中介層 → 基板 → 焊球，通往封裝外面的電路板。',[])]),
('t','接點越往上越細',['接點','連接哪裡','常見間距'],[['微凸塊 Micro bump','晶片 ↔ 矽中介層','約 30–60 微米'],['C4 凸塊','矽中介層 ↔ 封裝基板','約 150–200 微米'],['焊球 BGA','封裝基板 ↔ 電路板','毫米等級']],'間距越小，同樣面積能接的線越多，頻寬就越高。前兩列數字取自論文，各家產品會不同。',['hexa']),
('p','難在哪裡',[('熱','晶片疊起來，下面那片的熱要穿過上面才出得去；記憶體又怕熱。堆疊越高，散熱越難。',[]),('翹曲','矽的熱膨脹係數約 2.6 ppm/°C，有機基板約 15 ppm/°C。加熱冷卻時伸縮不同步，會造成翹曲、凸塊開裂。',['ectc']),('良率','一個封裝裝進很多顆晶片，只要一顆壞，整組都可能報廢。組裝前要先確認每顆都是良品（KGD）。',[]),('成本與距離','矽中介層的設計與製造成本較高，訊號損耗也比封裝基板大，所以晶片之間的連線要做得很短。',['hexa'])]),
('n','影片簡化了什麼',['中央「邏輯疊在 DRAM 上」是為了示範垂直堆疊。目前常見的 AI 加速器，多半是邏輯晶片直接放在中介層上，HBM 排在旁邊。','開場的分解圖和後面講解用的模型不同，開場只有單顆運算晶片。','尺寸、層數和凸塊數量都簡化過，也沒有畫出封膠與底部填膠。','播放順序是為了講解，不代表實際製程。'],['epoch'])],
chap=None,dur=59.17)
e=lambda s:s.replace('&','&amp;').replace('<','&lt;')
def cite(ks,used):
    o=''
    for k in ks:
        if k not in used:used.append(k)
        n=used.index(k)+1;o+=f'<a class="r" href="#s{n}" aria-label="資料來源 {n}">{n}</a>'
    return o
def table(h,rows,cls=''):return f'<div class="tw"><table class="{cls}"><thead><tr>'+''.join(f'<th scope="col">{e(x)}</th>' for x in h)+'</tr></thead><tbody>'+''.join('<tr>'+''.join((f'<th scope="row">{e(x)}</th>' if i==0 else f'<td{" lang=zh-Hans" if cls=="tm" and i==1 else " lang=en" if cls=="tm" else ""}>{e(x)}</td>') for i,x in enumerate(r))+'</tr>' for r in rows)+'</tbody></table></div>'
def guide(P):
    used=[];h='';m=''
    def mc(ks):
        return ''.join(f' [[{used.index(k)+1}]]({SRC[k][1]})' for k in ks)
    for s in P['sec']+[('t',*CMP,'',[]),('t2','用語對照',['台灣','中國大陸','English'],TERM)]:
        k,t=s[0],s[1];h+=f'<section><h2>{e(t)}</h2><div>';m+=f'\n## {t}\n\n'
        if k=='p':
            for a,b,c in s[2]:h+=f'<h3>{e(a)}</h3><p>{e(b)}{cite(c,used)}</p>';m+=f'- **{a}**：{b}{mc(c)}\n'
        elif k=='l':
            h+='<dl>'
            for a,en,co,b,c in s[2]:h+=f'<div style="--k:{co}"><dt>{e(a)}<small lang="en">{e(en)}</small></dt><dd>{e(b)}{cite(c,used)}</dd></div>';m+=f'1. **{a}**（{en}）：{b}{mc(c)}\n'
            h+='</dl>'
        elif k in('t','t2'):
            h+=table(s[2],s[3],'tm' if k=='t2' else '');m+='| '+' | '.join(x or ' ' for x in s[2])+' |\n|'+'---|'*len(s[2])+'\n'+''.join('| '+' | '.join(r)+' |\n' for r in s[3])
            if k=='t' and s[4]:h+=f'<p>{e(s[4])}{cite(s[5],used)}</p>';m+=f'\n{s[4]}{mc(s[5])}\n'
            if k=='t2':h+='<p>依業界常見用法整理，各公司與各地用詞仍可能不同。</p>';m+='\n依業界常見用法整理，各公司與各地用詞仍可能不同。\n'
        elif k=='n':
            c=cite(s[3],used);h+='<ul>'+''.join(f'<li>{e(x)}{c if ("植球" in x or "AI 加速器" in x) else ""}</li>' for x in s[2])+'</ul>';m+=''.join(f'- {x}{mc(s[3]) if ("植球" in x or "AI 加速器" in x) else ""}\n' for x in s[2])
        h+='</div></section>'
    h+='<section><h2>資料來源</h2><div><ol class="src">'+''.join(f'<li id="s{i+1}"><a href="{SRC[k][1]}">{e(SRC[k][0])}</a></li>' for i,k in enumerate(used))+'</ol><p>沒有標號的說明，是封裝領域的一般知識；標號來源多數只查閱摘要或相關段落，引用前請看原文。規格與市場資訊會變動，查閱日期為 2026 年 12 月 29 日。本頁不是投資建議。</p></div></section>'
    m+='\n## 資料來源\n\n'+''.join(f'{i+1}. [{SRC[k][0]}]({SRC[k][1]})\n' for i,k in enumerate(used));return h,m
def page(P,script):
    g,m=guide(P);u=f'https://whocare-lab.github.io/animation-lab/works/{P["dir"]}/';ex=P.get('extra')
    html=f'''<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{P['tab']}｜石頭哥工具箱</title>
<meta name="description" content="{P['desc']}"><meta name="author" content="石頭哥 DBA Stone"><meta name="theme-color" content="#07090d"><meta property="og:title" content="{P['title']}"><meta property="og:description" content="{P['desc']}"><meta property="og:image" content="{u}cover.jpg"><link rel="canonical" href="{u}">
<link rel="icon" href="../../toolbox/icon.png"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap" rel="stylesheet"><link rel="stylesheet" href="../packaging/guide.css"></head><body><div class="w">
<nav><a href="../../toolbox/play/">‹ 娛樂</a><a href="#guide">專業說明</a></nav>
<video id="v" src="{P['vid']}" poster="cover.jpg" controls muted playsinline preload="metadata" aria-label="{P['aria']}"></video>
<div class="ch" id="ch" role="group" aria-label="跳到段落"></div>
<div class="tx"><div><h1>{''.join(f'<span>{x}</span>' for x in P['h1'])}</h1><div class="gos">{f'<a class="go" href="{ex[0]}">{ex[1]}</a>' if ex else ''}{''.join(f'<a class="go2" href="{a}">{b}</a>' for a,b in P['other'])}</div></div>
<div class="now"><h2><span id="t"></span><small id="e" lang="en"></small></h2><p id="d"></p></div></div>
<main id="guide"><p class="lead">{e(P['intro'])}</p>{g}</main>
<footer><p>{P['foot']}</p><p><b>石頭哥</b><br><span>元智 DBA博士生</span>｜<wbr><span>教育部部定講師</span><br><span>27年半導體品管副處</span>｜<wbr><span>元智大學業師</span>｜<wbr><span>明新科大講師</span><br><a href="https://vocus.cc/salon/iiStone">方格子文章</a>　<a href="https://www.threads.net/@iistone_1">Threads</a>　<a href="https://github.com/whocare-lab/animation-lab/tree/main/works/{P['dir']}">GitHub 說明</a></p></footer></div>
<script>
{script}
</script></body></html>
'''
    open(f"{D}/{P['dir']}/index.html",'w').write(html)
    open(f"{D}/{P['dir']}/README.md",'w').write(f"# {P['tab']}\n\n{P['desc']}\n\n**▶ 觀看影片與說明：<{u}>**\n\n[![影片封面](cover.jpg)]({u})\n\n{P['intro']}\n{m}\n## 使用說明\n\n{P['foot']}\n\n另外兩支：{'、'.join(f'[{b}]({a})' for a,b in P['other'])}\n\n## 作者\n\n**石頭哥**（DBA Stone）\n\n{BIO.replace(chr(10),'  '+chr(10))}\n\n[方格子](https://vocus.cc/salon/iiStone)．[Threads](https://www.threads.net/@iistone_1)．[石頭哥工具箱](https://whocare-lab.github.io/animation-lab/toolbox/)\n")
old=open(f'{D}/packaging/player.js').read()
B['chap']=json.loads(re.search(r'const S=(\[\[.*?\]\]);',old).group(1).replace("'",'"'))
for P in(A,B,C):
    s=re.sub(r'const S=\[\[.*?\]\];',lambda _:'const S='+json.dumps(P['chap'],ensure_ascii=False)+';',old).replace('59.17',str(P['dur']));page(P,s)
print('完成')
