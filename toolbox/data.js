// 工具箱資料：新增或修改工具只改這個檔案。介紹文字取自各專案自己的說明。
const G='https://github.com/whocare-lab/',P='https://whocare-lab.github.io/';
export const CATS=[
{id:'luck',tab:'祈福',name:'新年祈福',bg:'#0c0a09',ink:'#f5ead6',hot:'#e0b872',line:'求一支籤，問一件事，取個好名字',tools:[
 {t:'廟宇求籤',one:'點香、搖籤筒，抽一支籤，看詩裡怎麼說。',how:['先靜下心，想一件事','搖動籤筒，等一支籤落下','讀籤詩，想想自己的處境'],url:'https://temple-oracle-app.vercel.app/',img:'oracle',vid:1,src:'',home:1},
 {t:'易經卜卦',one:'寫下一個數字，看卦象升起成一座山水。',how:['心裡只想一件事','寫下第一個浮現的數字','看現在的景象，再切換看之後的變化'],url:'../../works/iching/',img:'iching',vid:1,src:'',home:1},
 {t:'寶寶命名',one:'筆畫、五格先算好，再用七個問題替孩子把關。',how:['填姓氏和想到的名字','核對筆畫與五格','逐項回答七個問題'],note:'姓名只在你的手機計算，不上傳。',url:'../../works/wuxing-mirror/#name',img:'naming',vid:1,src:'',home:1},
 {t:'八字五行',one:'輸入生辰，排出四柱八個字，看五行各占多少。',how:['選出生日期與時間','看五種顏色慢慢停下來','點開「怎麼算出來的」核對'],note:'生日只在你的手機計算，不上傳。',url:'../../works/wuxing-mirror/',img:'wuxing',vid:1,src:'',home:1}]},
{id:'play',tab:'娛樂',name:'娛樂',bg:'#0d0b09',ink:'#f6efe4',hot:'#e0a24a',line:'拆解結構、觀察機械，搭電車看夕陽',tools:[
 {t:'枕著光飛翔 3D 展覽',one:'跟著一隻貓走進九份的山裡，四十件作品在洞窟和長廊裡發光。',how:['按「推門入山」，拖曳看四周，點地板就會走','點作品靠近看，再按「開啟鑑賞」','按「換貓」，選一隻貓陪你逛'],url:'https://todo168.org/light/',img:'light',vid:1,src:''},
 {t:'先進封裝 3D 動畫',one:'一顆晶片，其實是一棟樓。看它疊起來、通上電，再合成一顆 IC。',how:['打開就會自動播放','點段落名稱，直接跳到那一層','按右上「專業說明」看原理，再到「拆給你看」親手拆'],note:'結構與流動皆為示意，經誇張處理。配樂預設靜音，可按喇叭打開。',url:'../../works/packaging/',img:'packaging',vid:1,src:''},
 {t:'一顆 ASIC 的誕生 3D 動畫',one:'晶片，不必什麼都會。看一顆只專做一件事的 ASIC 怎麼合起來。',how:['打開就會自動播放','點段落名稱，直接跳到那一步','按右上「專業說明」，看 ASIC 和覆晶封裝的原理'],note:'結構與流動皆為示意，不是任何廠商的產品。配樂預設靜音，可按喇叭打開。',url:'../../works/asic/',img:'asic',vid:1,src:''},
 {t:'AI 加速器 ASIC 3D 動畫',one:'先進製程，還不夠。看運算裸晶和 8 組 HBM 怎麼拼成一顆 AI 晶片。',how:['打開就會自動播放','點段落名稱，直接跳到那一層','按右上「專業說明」，看 2.5D 封裝、HBM 和資料來源'],note:'結構與流動皆為示意，不是任何廠商的產品。配樂預設靜音，可按喇叭打開。',url:'../../works/ai-asic/',img:'ai-asic',vid:1,src:''},
 {t:'矽光子接收器 3D 動畫',one:'看底填膠沿著微凸塊流動，追蹤光如何變成電訊號。',how:['打開就會自動播放，可開啟配樂或全螢幕','用「跳至段落」選單，查看底填膠、散熱和對光','在通電段落分辨供電、光與電訊號'],note:'單通道接收端概念示意，實際封裝順序依設計而異。',url:'../../works/silicon-photonics/',img:'silicon-photonics',vid:1,src:''},
 {t:'機械蜻蜓',one:'會拍翅膀的機械昆蟲，可以整隻展開來看。',how:['拖曳旋轉，雙指放大','按「打開胸腔」看傳動','按「展開零件」看結構'],url:'../../works/mechanical-dragonfly/',img:'dragonfly',vid:1,src:G+'mechanical-dragonfly'},
 {t:'石頭哥立體書架',one:'六本可以走進去的立體書，櫻花會開、燈會亮、島會飛。你想先翻開哪一本？',how:['想動手：選「會長大的書」，點土地看風景長大','想放鬆：選「跟著旅人走的書」，看他走完五站','長好了，按「存成圖片」分享給朋友'],url:'../../works/book-shelf/',img:'books',vid:1,src:G+'stone-exams/tree/main/garden'},
 {t:'拆給你看',one:'任何東西，都能一層一層拆成 3D 給人看，還能存成影片。',how:['選珍珠奶茶、漢堡、手機或晶片','拉動滑桿拆開，或按「從頭組裝」','到「自己做」換成你想拆的東西'],url:'../../works/take-apart/',img:'take-apart',vid:1,src:G+'animation-lab/tree/main/works/take-apart'},
 {t:'江之電・夕陽海岸線',one:'坐上小電車，沿著湘南海岸看夕陽。',how:['打開後先看它自己開','點一下畫面換鏡頭','右下角可以打開聲音'],url:P+'enoden-sunset-coast/',img:'enoden',vid:1,src:G+'enoden-sunset-coast',post:'6b0ec0fbfd89780001829420'},
 {t:'開車遊淡水',one:'夕陽下沿著河岸開車，經過漁人碼頭與情人橋，再開上淡江大橋。',how:['直拿、橫放都能看','看路邊的指標認景點','想看做法就點原始碼'],url:P+'tamsui-drive/',img:'tamsui',vid:1,src:G+'tamsui-drive'},
 {t:'V8 引擎',one:'看八個活塞怎麼輪流上下，帶動一根曲軸。',how:['拖曳旋轉，雙指放大','按「切開缸體」看裡面','按「慢動作」看清楚順序'],url:'../../works/mechanical-v8/',img:'v8',vid:1,src:G+'mechanical-v8'}]},
{id:'film',tab:'影片',name:'做影片',bg:'#0b0a10',ink:'#f0edf8',hot:'#a58bf0',line:'不開剪輯軟體，也能做出一支影片',tools:[
 {t:'漫畫吉他演奏',one:'真人站在黑白漫畫分格前彈吉他，畫面自己動起來。',how:['選一個案例，或填自己的模板','第 1 段做圖片','上傳圖片，貼第 2 段變影片'],url:P+'animation-lab/toolbox/prompts/guitar/',img:'guitar',vid:1,src:''},
 {t:'城市立體模型',one:'選一座城市，複製兩段提示詞，做出會動的微縮城市。',how:['選城市，或填自己的城市','第 1 段貼到生圖工具做圖片','第 2 段加上圖片，變成影片'],url:P+'animation-lab/toolbox/city/',img:'city',vid:1,src:''},
 {t:'日系手寫穿搭',one:'人物照加上日文手寫評語和箭頭，再讓她輕輕換個姿勢。',how:['選一個案例，或填自己的模板','第 1 段做圖片','上傳圖片，貼第 2 段變影片'],url:P+'animation-lab/toolbox/prompts/fashion/',img:'fashion',vid:1,src:''},
 {t:'石頭哥放映室',one:'我寫的四首歌，和四支短片，打開就能看。',how:['選一首歌或短片，按播放','喜歡的話，到方格子看我怎麼做','想要提示詞，在文章下方留言索取'],url:'../../works/cinema/',img:'cinema',vid:1,src:'',post:'6b2ba7b4fd89780001b72d6c'},
 {t:'用程式碼拍動畫',one:'畫面、字幕、配音都由程式產生，附可以直接複製的提示詞。',how:['先看示範影片','照七個步驟複製提示詞','貼給你的 AI 開始做'],url:P+'code-to-video/',img:'code-to-video',vid:1,src:''},
 {t:'AI 人像提示詞',one:'專業形象照、真人與 Q 版公仔，看照片挑一款，提示詞一鍵複製。',how:['挑一款喜歡的人像','點選背景、服裝或姿勢，提示詞會自動換好','複製後，到 Gemini 附上自己的照片貼上'],note:'示範照片由 AI 生成，不是真實人物。',url:'https://todo168.org/stone-portrait-prompts/',img:'portrait-prompts',src:G+'stone-portrait-prompts'},
 {t:'Gemini 專業形象照',one:'選服裝、構圖和光線，組合成英文肖像提示詞。',how:['以中文設定拍攝風格','複製英文提示詞','在 Gemini 附上自己的照片和提示詞'],url:P+'animation-lab/toolbox/portrait/',img:'portrait',vid:1,src:''},
 {t:'真人 Q 版公仔',one:'設計一款跟自己穿搭相同的公仔，讓真人和公仔在櫥窗前相遇。',how:['挑選場景和服裝','複製英文提示詞','在 Gemini 附上自己的照片和提示詞'],url:P+'animation-lab/toolbox/figurine/',img:'figurine',vid:1,src:''},
 {t:'AI 短片實驗室',one:'把一個點子變成 60 秒短片，過程和失敗都公開。',how:['複製首頁那一句話','貼給你的 AI，寫上想拍的故事','從三個方向裡選一個'],url:P+'ai-short-film-lab/',img:'shortfilm',vid:1,src:G+'ai-short-film-lab'},
 {t:'孩子的畫變影片',one:'一張孩子的畫，加上一個晚上，做出屬於你們的故事影片。',how:['挑一張孩子的畫','照八個步驟一起編故事','看範例《拾光》怎麼完成'],url:P+'stone_story_skill/',img:'story',vid:1,src:G+'stone_story_skill',post:'6b1a131ffd89780001862bb0'}]},
{id:'trip',tab:'旅行',name:'旅行與生活',bg:'#0a0c0d',ink:'#eef4f5',hot:'#5fc0cf',line:'出門前、路上、回家後都用得到',tools:[
 {t:'石頭哥考古題',one:'國中會考、高中學測、高職統測歷屆考題，打開就能練，還能自己出題。',how:['選一種考試，再選年度和科目','每答一題就看答案，答錯會收進錯題本','家長可以自己出題，用連結傳給孩子'],note:'試題來自官方公告；解析由 AI 整理，尚未經教師核定。',url:P+'stone-exams/',img:'exam',vid:1,src:G+'stone-exams'},
 {t:'旅行點檢表',one:'帶長輩出遊，把連結傳給家人，每個人在自己手機上勾。',how:['打開後逐項勾選','用「待準備」篩出還缺什麼','紀錄只留在自己的手機'],url:P+'travel-checklist/',img:'checklist',vid:1,src:''},
 {t:'歐元換台幣',one:'逛街時輸入歐元，馬上看到大約多少台幣。',how:['先設定你的換匯匯率','輸入標價','沒網路也能用'],url:P+'travel-checklist/euro-converter/',img:'euro',vid:1,src:''},
 {t:'藍牙尋物雷達',one:'跟著訊號走，把掉在沙發縫的手機或耳機找回來。',how:['Android 或電腦用 Chrome 打開','選擇要找的裝置','數字越大就越接近'],note:'iPhone 的 Safari 不支援，需改用 Bluefy 瀏覽器。',url:P+'ble-rssi-radar/',img:'radar',vid:1,src:G+'ble-rssi-radar'},
 {t:'一日遊手札',one:'貼照片、拖貼紙、寫幾句話，做成一本小手札。',how:['放上當天的照片','拖曳貼紙裝飾','匯出保存'],url:'../../works/day-journal/',img:'journal',vid:1,src:''},
 {t:'希臘風旅遊手冊',one:'放上景點照片，做出一本可以傳給團員的手冊。',how:['上傳照片','雙指縮放、調整位置','整本匯出成圖片'],url:'../../works/aegean-guide/',img:'aegean',vid:1,src:''}]},
{id:'paper',tab:'論文',name:'論文與研究',bg:'#0e0b0a',ink:'#f7efea',hot:'#e08f74',line:'讀得懂、整得起來、寫得出來',tools:[
 {t:'英文論文精讀',one:'一次讀一篇，每句引文都能對回原文。',how:['下載技能 ZIP，裝進 Claude', '上傳一篇英文論文 PDF', '輸入「精讀這篇」'],url:P+'close-reading/',img:'read',vid:1,src:G+'close-reading'},
 {t:'文獻綜整',one:'把多篇讀過的論文，整理成有論證脈絡的文獻探討。',how:['先用精讀技能讀完幾篇', '下載並安裝這個技能，交出精讀卡', '輸入「整合這些文獻」'],url:P+'overview-reading/',img:'synth',vid:1,src:G+'overview-reading'},
 {t:'論文寫作十步驟',one:'從逐字稿、田野筆記，走到一篇完整論文。',how:['選你現在進行到哪一步', '展開後複製提示詞', '填入自己的材料，逐項核對'],url:'',lock:'eqz5wpHqo/oBdDoS.aHpzNKWagR9XdcqymdA2ZV0jMOF6OaOkYlJQ9kukvZvOu7OGUk94yw32VHjp7Al2cUp1M8fcuAshG8/4tUjaEIA=',img:'steps',vid:1,src:''},
 {t:'質性論文模板',one:'個案研究的論文架構，每一章該寫什麼都列好了。',how:['複製整個模板','從第一章骨架開始填','用總檢查表自己審一次'],url:'',lock:'qNtIa44JebMRt8R0.WOsTShDeCYSNgyxbOSlRqCFSFWDbR/myPzYL4cAJToyDucB+aqaQYjPn3KL0gdXw52ANSoZ5cOVv95LQcFvYHkKY',img:'tmpl',vid:1,src:''},
 {t:'學術搜尋系統教學',one:'自己架一套文獻搜尋與引文追蹤，指令都能複製。',how:['先讀第 1 集的雙引擎','照指令架設','再加上滾雪球引文圖譜'],note:'需要一台可以跑 Docker 的主機。',url:'',lock:'XewlpjpMLdSR/yyv.mhlqoohNXRCazIO5xc9/i0TKqU5hKaqsRHy9r+ntmJi6NW6LFAjtCXYf8V225u3ua0dCcGmgrgBCzywl6Kk2',img:'search',vid:1,src:''}]},
{id:'work',tab:'職場',name:'職場與數據',bg:'#090d0d',ink:'#eaf5f2',hot:'#3fc4ac',line:'撐不住的時候讀一張，做決定的時候算一次',tools:[
 {t:'擴容：48 張卡片',one:'把職場裡撐不住的時刻，慢慢變成承接的力量。',how:['先選「我現在遇到什麼狀況」', '左右滑動，挑一篇故事', '想讀更多就點進文章'],url:P+'growth-mind/',img:'kuorong',vid:1,src:G+'growth-mind'},
 {t:'職涯六站地圖',one:'27 年品管路上的轉折，整理成六站職涯文章。',how:['選一個你現在的情境', '展開文章，先看一句摘要', '點標題讀原文'],url:P+'half_book_true_story/',img:'halfbook',vid:1,src:G+'half_book_true_story'},
 {t:'AI 概論與應用課程',one:'明新科大十八週課程：用一支手機，從旅遊規劃、短影音學到接案報價。',how:['先看 18 週課程地圖','點任一週，下載講義和素材','複製提示詞，貼到 Gemini 動手做'],note:'115 學年度第 2 學期課程。以手機和免費工具為主。',url:'https://115-2-must.vercel.app/115-2_must/',img:'must',vid:1,src:''},
 {t:'來料品質迴歸分析',one:'供應商的料為什麼不良特別多？從五個原因裡，找出最該先改善的那一個。',how:['先看 3D 圖，找出影響最大的原因', '拉動滑桿，看異常率怎麼變', '複製提示詞貼給 AI，做成報告、圖表或簡報'],url:P+'quality-regression-index.html/',img:'regression',vid:1,src:G+'quality-regression-index.html'},
 {t:'台積電財務圖解',one:'台積電的錢流到哪裡去了？每 100 元營收，順著流動的線條看去向。',how:['先看流動線條，知道錢分去哪裡','選主題和年份','點線條，看金額和占比'],note:'資料為 2023 到 2025 年，不是投資建議。',url:P+'tsmc-finance/',img:'tsmc',vid:1,src:G+'tsmc-finance'},
 {t:'ChatGPT Pro 的 100 美元 API 額度',one:'符合資格的 Pro 100 訂戶，怎麼領每月 API 額度，又能拿來做什麼。',how:['先確認 ChatGPT 帳務頁面的資格與點數福利','依影片操作建立專屬 API Key','查看 API 平台用量與到期規則'],note:'限符合資格的訂戶；Plus、Go 不包含此每月贈送額度。',url:'../../works/api-pro100/',img:'api-pro100',src:''},
 {t:'AI 雷達',one:'每週自動整理 GitHub 上實用的 AI 專案。',how:['看五個分類','從長青熱門開始挑','每週一更新'],url:P+'ai-radar/',img:'airadar',vid:1,src:G+'ai-radar'}]}];
export const COUNT=CATS.reduce((n,c)=>n+c.tools.length,0);

// 學號核對用的鹽；網址以學號加密，檔案裡沒有學號
export const SALT='OCWNss6C+o9Lt/ROebnWYA==';
