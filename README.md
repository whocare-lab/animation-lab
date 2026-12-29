# animation-lab｜石頭哥的動畫實驗室

只用程式碼產生的動畫場景作品集：不用圖片、不用 3D 模型，畫面由程式即時算出來，手機點開就能看。

## ▶ 作品集首頁

**<https://whocare-lab.github.io/animation-lab/>**（開啟 GitHub Pages 後生效）

## 讀者常用連結

- [旅行點檢表](https://whocare-lab.github.io/travel-checklist/)
- [用程式碼拍動畫與七份提示詞](https://whocare-lab.github.io/code-to-video/)
- [Gemini 專業形象照提示詞](https://whocare-lab.github.io/animation-lab/toolbox/portrait/)
- [真人 Q 版公仔提示詞](https://whocare-lab.github.io/animation-lab/toolbox/figurine/)

## 作品

| 作品 | 類型 | 觀看 | 原始碼 |
|---|---|---|---|
| 江之電・夕陽海岸線 | Three.js 3D 場景 | [**開啟場景**](https://whocare-lab.github.io/enoden-sunset-coast/) | [enoden-sunset-coast](https://github.com/whocare-lab/enoden-sunset-coast) |
| 石頭哥工具箱 | 六類工具入口（3D 渲染） | [**打開**](https://whocare-lab.github.io/animation-lab/toolbox/) | [toolbox](toolbox/) |
| 一顆 ASIC 的誕生：晶片，不必什麼都會 | 3D 動畫＋專業說明 | [**觀看**](https://whocare-lab.github.io/animation-lab/works/asic/) | [works/asic](works/asic/) |
| AI 加速器 ASIC：先進製程，還不夠 | 3D 動畫＋專業說明 | [**觀看**](https://whocare-lab.github.io/animation-lab/works/ai-asic/) | [works/ai-asic](works/ai-asic/) |
| 先進封裝：一顆晶片，其實是一棟樓 | 3D 動畫＋專業說明 | [**觀看**](https://whocare-lab.github.io/animation-lab/works/packaging/) | [works/packaging](works/packaging/) |
| 石頭哥立體書架 | 六本立體書的共同入口 | [**打開**](https://whocare-lab.github.io/animation-lab/works/book-shelf/) | [works/book-shelf](works/book-shelf/) |
| 會長大的紙雕立體書 | Three.js 互動立體書（三本） | [**打開**](https://whocare-lab.github.io/animation-lab/works/paper-books/) | [stone-exams/garden](https://github.com/whocare-lab/stone-exams/tree/main/garden) |
| 拆給你看 | 3D 分解圖與短影片工具 | [**打開**](https://whocare-lab.github.io/animation-lab/works/take-apart/) | [works/take-apart](works/take-apart/) |
| 機械蜻蜓 | Three.js 互動模型 | [**打開**](https://whocare-lab.github.io/animation-lab/works/mechanical-dragonfly/) | [works/mechanical-dragonfly](works/mechanical-dragonfly/) |
| V8 引擎 | Three.js 互動模型 | [**打開**](https://whocare-lab.github.io/animation-lab/works/mechanical-v8/) | [works/mechanical-v8](works/mechanical-v8/) |

江之電是第一件作品，維持在自己的 repo（網址已分享出去，不搬家）。之後的新作品放在本 repo 的 `works/<作品名>/`。

## 新增一件作品

1. 在 Claude Code 開啟這個 repo。
2. 複製 [PROMPT-TEMPLATE.md](PROMPT-TEMPLATE.md) 的提示詞，把【　】換成你的場景。
3. 作品會建立在 `works/<作品名>/`，網址是 `https://whocare-lab.github.io/animation-lab/works/<作品名>/`。
4. 完成後在 `index.html` 的「作品」區加一張卡片，縮圖放 `assets/`，並在上方表格加一列。

## 這類作品的共同原則

- **畫面只由時間 t 決定**：禁止 `Math.random()`、`Date.now()`；需要隨機就用固定種子的偽隨機函式，每次載入畫面都一樣，也才能逐格錄成影片。
- **形容詞換成數字**：色碼、鏡頭秒數、緩動曲線、效能上限都寫具體值。
- **手機優先**：以 iPhone 13 為基準，目標 60 fps、最低 30 fps；重複物件用 InstancedMesh，掉幀時自動降低畫質。
- **分階段做、每階段截圖自查**：先地形與主體，再細節、鏡頭、聲音、效能、錄影模式。
- **素材與版權**：只畫真實地點的風景與一般造型物件；不放動漫角色、經典構圖或企業標誌；參考他人作品時註明出處。

## 資料夾結構

```
animation-lab/
├─ index.html            作品集首頁
├─ README.md             本說明
├─ PROMPT-TEMPLATE.md    新作品提示詞範本
├─ toolbox/              工具箱入口與六個分類頁（新增工具只改 data.js）
├─ assets/               作品縮圖
└─ works/                之後的新作品，一件一個資料夾
```

## 開啟 GitHub Pages

Settings → Pages → Source 選 **Deploy from a branch** → Branch 選 `main`、`/ (root)` → Save，等 1–3 分鐘。

## 關於作者

**石頭哥**　元智DBA博士生｜教育部部定講師｜27年半導體品管副處｜元智大學業師｜明新科大講師
方格子：[vocus.cc/user/@iiStone](https://vocus.cc/user/@iiStone)．Threads：[@iistone_1](https://www.threads.net/@iistone_1)

想做有旁白的教學影片，請開啟[用程式碼拍動畫](https://whocare-lab.github.io/code-to-video/)。
