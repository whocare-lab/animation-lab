# 石頭哥工具箱

網址：<https://whocare-lab.github.io/animation-lab/toolbox/>

五個分類各有獨立網址，可以單獨分享或加到手機主畫面：`play/` 娛樂、`film/` 做影片、`trip/` 旅行與生活、`paper/` 論文與研究、`work/` 職場與數據。

- 新增或修改工具：只改 `data.js`。封面圖放 `img/`（720×480 webp），沒有封面就寫三個 `words`。
- 3D 場景：`src/studio.py` 用 Blender（bpy 5.0.1）算圖，檔名 `scene/pro_*`。手機只播放圖片，不需要即時算 3D。`src/dioramas.py` 是舊版。
- 可安裝成 App：每個分類都有自己的 `manifest.json`；`sw.js` 負責離線，換圖片時要把裡面的版本號 `V` 改掉。
- 只收公開、可以直接使用的工具；投資建議類不收。

## Gemini 英文提示詞

「做影片」分類提供兩個入口，分別為 [專業形象照](portrait/) 和 [真人 Q 版公仔](figurine/)。兩頁共用 studio/ 的樣式與選項。預設專業形象照沿用石頭哥提供的英文原文。其他情境依參考構圖撰寫。

參考照只透過本機 Object URL 預覽，移除或離開時釋放。按「開啟 Gemini」只開啟固定網址。請自行附上照片並貼上提示詞，生成結果由 Gemini 決定。
