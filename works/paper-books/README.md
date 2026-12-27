# 會長大的紙雕立體書

三本攤開的立體書，每答完一題就多長一點。造型、印刷圖案與燈光全部由程式產生，離線也能用。

| 書 | 代號 | 主題 | 季節與時段 | 完成一區時 |
|---|---|---|---|---|
| 櫻前線 | `sakura` | 沿著花期在日本旅行：東京、京都、富士山、函館、富良野 | 春天、早晨 | 染上顏色、櫻花盛開 |
| 山城燈火 | `town` | 雪中的溫泉街、石階坂、合掌村、露天湯、天燈閣 | 冬天、夜晚 | 一層一層亮燈 |
| 飛行島 | `sky` | 台灣：鹿野高台熱氣球、澎湖灣、墾丁海岸、蘭嶼、中央的飛行島 | 夏天、正午 | 整座島離開海面升空 |

三本共用同一套成長規則：5、10、15、20（一半）、30、45、60、75、90 題（全書完成）。字幕與文案全部原創。

## 三個入口

```js
import {mountGarden} from './garden/garden.js'; // 答題版：從 from 題長到 to 題
const g = mountGarden(el, {book: 'town', from: 15, to: 20, still: false});

import {mountShelf} from './garden/shelf.js';   // 書架：選書，或「幫我挑一本」
const s = mountShelf(el, {done: ['sakura'], progress: {town: 20}, onPick: id => {}});

import {mountPlay} from './garden/play.js';     // 遊玩版：點土地就會長大，可存 1080×1350 圖片
const p = mountPlay(el, {book: 'sky', onDone: id => {}});
```

- 都會回傳 `{destroy()}`，離開頁面時呼叫。`el` 要有寬高。
- `still: true` 不播動畫；系統設定「減少動態效果」時也不播。
- `onDone`、`onFrame(毫秒)` 為選用，後者用來量流暢度。
- 只下載正在看的那一本。3D 準備好之前先顯示 `still/` 裡的靜態圖；瀏覽器不支援 WebGL 時就一直用它。

## 頁面

- `play.html`：獨立遊玩版，`?book=sakura` 可直接打開某一本。
- `demo.html`：檢查用，有題數滑桿、重播與 fps，`?book=town` 可換書。

要透過網站或本機伺服器開啟；直接點兩下檔案，瀏覽器會擋下模組。
資料夾內沒有外部網址，整包搬到其他專案就能用。

## 檔案

| 檔案 | 內容 |
|---|---|
| `garden.js` | 共用引擎：書本、光線、鏡頭、描圖紙、金線、成長時間軸 `GROWTH` |
| `print.js` | 印刷機：畫稿、噴砂、網點、白色切邊，剪成厚紙片立在書上；燈光與光暈 |
| `paper.js` | 紙材質、輪廓、固定亂數 |
| `props.js` | 共用道具：木牌、黏貼處、走路、飄落的紙片 |
| `books.js` | 書名、簡介、「再幾題會發生什麼」 |
| `books/*.js` | 每本書的畫稿、位置、配色與燈光；`*-type.js` 是牌子上的字 |
| `still/` | 預存的靜態圖與封面，由本程式算出 |

## 加一本新書

複製 `books/town.js` 改寫，在 `garden.js` 的 `BOOKS` 與 `books.js` 各加一筆，再補上 `still/` 的圖。
