# 石頭哥工具箱

網址：<https://whocare-lab.github.io/animation-lab/toolbox/>

五個分類各有獨立網址，可以單獨分享或加到手機主畫面：`play/` 娛樂、`film/` 做影片、`trip/` 旅行與生活、`paper/` 論文與研究、`work/` 職場與數據。

- 新增或修改工具：只改 `data.js`。封面圖放 `img/`（720×480 webp），沒有封面就寫三個 `words`。
- 3D 場景：`src/studio.py` 用 Blender（bpy 5.0.1）算圖，檔名 `scene/pro_*`。手機只播放圖片，不需要即時算 3D。`src/dioramas.py` 是舊版。
- 可安裝成 App：每個分類都有自己的 `manifest.json`；`sw.js` 負責離線，換圖片時要把裡面的版本號 `V` 改掉。
- 只收公開、可以直接使用的工具；投資建議類不收。
