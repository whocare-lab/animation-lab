# 本專案的影片章節、解說及參考文獻只需編輯 content.json。
from pathlib import Path
import json

D = Path(__file__).resolve().parent
P = json.loads((D / 'content.json').read_text(encoding='utf-8'))
SRC = P['sources']
TERM = P['terms']
BIO = P['bio']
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
    for s in P['sec']+[('t2','用語對照',['台灣','中國大陸','English'],TERM)]:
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
    g,m=guide(P);u=P['url']
    html=f'''<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{P['tab']}｜石頭哥工具箱</title>
<meta name="description" content="{P['desc']}"><meta name="author" content="石頭哥 DBA Stone"><meta name="theme-color" content="#07090d"><meta property="og:title" content="{P['title']}"><meta property="og:description" content="{P['desc']}"><meta property="og:image" content="{u}cover.jpg"><link rel="canonical" href="{u}">
<link rel="icon" href="icon.png"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap" rel="stylesheet"><link rel="stylesheet" href="../ic-guide/guide.css"></head><body><div class="w">
<nav><a href="https://www.todo168.org/">‹ 枕著光飛翔</a><a href="#guide">專業說明</a></nav>
<video id="v" src="{P['vid']}" poster="cover.jpg" controls muted playsinline preload="metadata" aria-label="{P['aria']}"></video>
<div class="ch" id="ch" role="group" aria-label="跳到段落"></div>
<div class="tx"><div><h1>{''.join(f'<span>{x}</span>' for x in P['h1'])}</h1><div class="gos">{''.join(f'<a class="go2" href="{a}">{b}</a>' for a,b in P['links'])}</div></div>
<div class="now"><h2><span id="t"></span><small id="e" lang="en"></small></h2><p id="d"></p></div></div>
<main id="guide"><p class="lead">{e(P['intro'])}</p>{g}</main>
<footer><p>{P['foot']}</p><p><b>石頭哥</b><br><span>元智 DBA博士生</span>｜<wbr><span>教育部部定講師</span><br><span>27年半導體品管副處</span>｜<wbr><span>元智大學業師</span>｜<wbr><span>明新科大講師</span><br><a href="https://vocus.cc/salon/iiStone">方格子文章</a>　<a href="https://www.threads.net/@iistone_1">Threads</a>　<a href="{P['github']}">GitHub 說明</a></p><div style="width:100%;margin:1em auto;text-align:center;font-size:15px;line-height:1.8;color:#ddd">知識值得分享，創作值得尊重。<br>歡迎學習與分享原始連結，請保留署名。<br>© 2027 石頭哥 · <a style="color:#f0c890;text-decoration:underline" href="https://todo168.org/copyright/">著作權與使用說明</a></div></footer></div>
<script>
{script}
</script><script src="../ic-guide/player.js"></script></body></html>
'''
    open(f"{D}/index.html",'w',encoding='utf-8').write(html)
    open(f"{D}/README.md",'w',encoding='utf-8').write(f"# {P['tab']}\n\n{P['desc']}\n\n**▶ 觀看影片與說明：<{u}>**\n\n[![影片封面](cover.jpg)]({u})\n\n{P['intro']}\n{m}\n## 使用說明\n\n{P['foot']}\n\n## 自行執行與更新\n\n直接開啟 index.html 或執行 `python3 -m http.server 8000`。修改 content.json 後執行 `python3 build.py` 更新網頁和本說明。影片為原始作品的 MP4 成片，本程式產生播放器頁面，未提供 3D 建模工程檔。\n\n{'、'.join(f'[{b}]({a})' for a,b in P['links'])}\n\n## 作者\n\n**石頭哥**（DBA Stone）\n\n{BIO.replace(chr(10),'  '+chr(10))}\n\n[方格子](https://vocus.cc/salon/iiStone)．[Threads](https://www.threads.net/@iistone_1)．[石頭哥工具箱](https://whocare-lab.github.io/animation-lab/toolbox/)\n")

if __name__ == '__main__':
    page(P, 'const S=' + json.dumps(P['chap'], ensure_ascii=False) + ';')
