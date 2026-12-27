# 使用的開源套件

| 套件 | 版本 | 授權 | 用途 | 檔案 |
|---|---|---|---|---|
| [three.js](https://threejs.org/) | 0.188.0 | MIT | 即時 3D 繪圖 | `three.min.js`（只打包用到的部分） |
| [Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC) | Black | SIL OFL 1.1 | 牌子上的字，已轉成線條 | `books/*-type.js` |

打包工具為 [esbuild](https://esbuild.github.io/)（MIT），只在製作時使用，沒有放進這個資料夾。

造型、印刷圖案、桌面全部由程式產生，沒有使用外部模型、圖片素材或 AI 生圖。
`still/` 是本程式自己算出的畫面，供不支援 WebGL 的瀏覽器使用。

## three.js 授權全文

    The MIT License
    
    Copyright © 2010-2026 three.js authors
    
    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:
    
    The above copyright notice and this permission notice shall be included in
    all copies or substantial portions of the Software.
    
    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
    THE SOFTWARE.
