"""Run python3 build.py after updating one of the original Markdown files."""
import json
import re
from pathlib import Path
from html import escape

root = Path(__file__).parent
topics = {
    'fashion': ('日系手寫穿搭', '日系手寫標註穿搭／姿態分析', 'japanese-annotation-fashion-prompts.md',
                '用日文手寫評語和箭頭標註穿搭與姿態，再讓人物輕輕換個姿勢。'),
    'guitar': ('漫畫吉他演奏', '漫畫分格背景＋寫實人物吉他演奏', 'manga-comic-guitar-prompts.md',
               '讓真人站在黑白漫畫分格前演奏，搭配 SNAP!、BONK! 等手繪音效字。')
}
for slug,(title,full,file,description) in topics.items():
    source = (root/file).read_text()
    cases = []
    for block in re.split(r'^## ',source,flags=re.M)[2:]:
        name = re.sub(r'^案例 \d+：','',block.splitlines()[0])
        image, video = re.findall(r'```\n(.*?)\n```',block,re.S)
        cases.append([name,image,video])
    assert len(cases)==5
    data=json.dumps(cases,ensure_ascii=False).replace('<',r'\u003c')
    nav=''.join(f'<a href="../{key}/" '+('aria-current="page"' if slug==key else '')+f'>{topic[0]}</a>' for key,topic in topics.items())
    options=''.join(f'<option value="{i}">{i+1:02}　{escape(row[0].replace('（經典款）',''))}</option>' for i,row in enumerate(cases))
    prompts=''
    for i,(tag,hint) in enumerate([('圖片','先貼到圖片生成工具，產生一張靜態圖。'),('影片','將成圖上傳至 Grok Imagine，再貼上這段文字。')]):
        prompts+=f'''<section><div class="head"><h2><em>0{i+1}</em>{tag}提示詞</h2>
<button data-copy="{i}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>複製{tag}提示詞</button></div>
<p>{hint}</p><pre tabindex="0" aria-label="{tag}提示詞" lang="en">{escape(cases[0][i+1])}</pre></section>'''
    (root/slug/'index.html').write_text(f'''<!doctype html>
<html lang="zh-Hant-TW"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{full}提示詞｜石頭哥工具箱</title>
<meta name="description" content="{description}四個案例與通用模板，圖片和影片提示詞可分開複製。">
<meta property="og:image" content="https://whocare-lab.github.io/animation-lab/toolbox/prompts/{slug}/poster.webp">
<link rel="icon" href="../../icon.png"><link rel="stylesheet" href="../studio.css">
<script type="application/json" id="cases">{data}</script>
<script defer src="../players.js"></script><script defer src="../studio.js"></script></head>
<body><header><a href="../../">‹ 石頭哥工具箱</a><nav aria-label="系列"><a href="../">作品集</a>{nav}</nav></header>
<main><aside>
<div class="label">GROK IMAGINE　 /　圖生影片</div>
<h1>{title}</h1><p>{description}</p>
<figure><video playsinline controls preload="none" poster="poster.webp" src="demo.mp4" aria-label="{title}原音示範">請開啟下方影片連結。</video>
<figcaption>經典款示範　·　保留原音<a href="demo.mp4">開啟影片 ↗</a></figcaption></figure>
</aside>
<article>
<label for="pick">選擇案例</label>
<div class="picker"><select id="pick">{options}</select><button id="prev" aria-label="上一個案例">‹</button><button id="next" aria-label="下一個案例">›</button></div>
<form hidden><p>填入想替換的內容，提示詞會同步更新。留白可複製原始模板。</p><div id="fields"></div><button type="reset">還原模板</button></form>
{prompts}
<div class="links"><a href="https://grok.com/imagine" target="_blank" rel="noopener noreferrer">開啟 Grok Imagine ↗</a>
<a download="{file}" id="download" href="https://github.com/whocare-lab/animation-lab/blob/main/toolbox/prompts/{file}">下載完整 Markdown</a></div>
</article></main>
<footer><a href="https://vocus.cc/user/@iiStone">創作者：石頭哥/元智DBA博士生</a></footer>
<div id="status" role="status"></div>
<script type="application/json" id="original">{json.dumps(source,ensure_ascii=False).replace('<',chr(92)+'u003c')}</script>
</body></html>
''')
