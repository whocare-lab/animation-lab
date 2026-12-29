# 產生本資料夾的 index.html 與 README.md。改內容只改這個檔，再執行 python3 build.py
import json,os,re
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC={
'syn':('Synopsys：什麼是矽中介層（繁中）','https://www.synopsys.com/zh-tw/glossary/what-is-a-silicon-interposer.html'),
'hexa':('HexaMesh 論文，arXiv 2211.13989','https://arxiv.org/pdf/2211.13989'),
'ectc':('覆晶封裝翹曲研究，ECTC 2015','https://www.lamar.edu/engineering/_files/documents/mechanical/dr.-fan-publications/2015/ECTC%202015%20SHen.pdf'),
'epoch':('Epoch AI：AI 晶片零組件估算方法','https://epoch.ai/data/ai-chip-components-documentation/methodology')}
BIO='元智 DBA博士生｜教育部部定講師\n27年半導體品管副處｜元智大學業師｜明新科大講師'
TERM=[('裸晶','裸片、裸芯片','Die'),('覆晶','倒装、倒装芯片','Flip chip'),('特定應用積體電路','专用集成电路','ASIC'),('先進封裝','先进封装','Advanced packaging'),('矽中介層','硅中介层、硅转接板','Silicon interposer'),('矽穿孔','硅通孔','TSV'),('重佈線層','重布线层、再布线层','RDL'),('高頻寬記憶體','高带宽内存','HBM'),('凸塊','凸点、凸块','Bump'),('微凸塊','微凸点','Micro bump'),('封裝基板、載板','封装基板','Substrate'),('焊球','焊球','Solder ball / BGA'),('底部填膠','底部填充胶','Underfill'),('導熱材料','热界面材料','TIM'),('散熱蓋','散热盖','Lid / IHS'),('翹曲','翘曲','Warpage'),('光罩','光罩、掩模版','Reticle / Mask'),('良率','良率','Yield')]
B=dict(dir='packaging',vid='packaging.mp4',title='一顆晶片，其實是一棟樓',tab='先進封裝：一顆晶片，其實是一棟樓',desc='59 秒 3D 動畫與專業說明，看電力與資料怎麼流過一顆 IC。',h1=['一顆晶片，','其實是一棟樓'],aria='先進封裝逐層組裝的 3D 動畫，有配樂',extra=('../take-apart/','換你親手拆開看'),
foot='結構與流動皆為示意，亮度、速度與路徑經誇張處理，播放順序不代表實際製程，也不是任何廠商的產品。配樂預設靜音，按影片上的喇叭就能聽。',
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
    g,m=guide(P);u=f'https://whocare-lab.github.io/animation-lab/works/{P["dir"]}/';ex=P.get('extra')
    html=f'''<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{P['tab']}｜石頭哥工具箱</title>
<meta name="description" content="{P['desc']}"><meta name="author" content="石頭哥 DBA Stone"><meta name="theme-color" content="#07090d"><meta property="og:title" content="{P['title']}"><meta property="og:description" content="{P['desc']}"><meta property="og:image" content="{u}cover.jpg"><link rel="canonical" href="{u}">
<link rel="icon" href="../../toolbox/icon.png"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap" rel="stylesheet"><link rel="stylesheet" href="guide.css"></head><body><div class="w">
<nav><a href="../../toolbox/play/">‹ 娛樂</a><a href="#guide">專業說明</a></nav>
<video id="v" src="{P['vid']}" poster="cover.jpg" controls muted playsinline preload="metadata" aria-label="{P['aria']}"></video>
<div class="ch" id="ch" role="group" aria-label="跳到段落"></div>
<div class="tx"><div><h1>{''.join(f'<span>{x}</span>' for x in P['h1'])}</h1><div class="gos">{f'<a class="go" href="{ex[0]}">{ex[1]}</a>' if ex else ''}</div></div>
<div class="now"><h2><span id="t"></span><small id="e" lang="en"></small></h2><p id="d"></p></div></div>
<main id="guide"><p class="lead">{e(P['intro'])}</p>{g}</main>
<footer><p>{P['foot']}</p><p><b>石頭哥</b><br><span>元智 DBA博士生</span>｜<wbr><span>教育部部定講師</span><br><span>27年半導體品管副處</span>｜<wbr><span>元智大學業師</span>｜<wbr><span>明新科大講師</span><br><a href="https://vocus.cc/salon/iiStone">方格子文章</a>　<a href="https://www.threads.net/@iistone_1">Threads</a>　<a href="https://github.com/whocare-lab/animation-lab/tree/main/works/{P['dir']}">GitHub 說明</a></p></footer></div>
<script>
{script}
</script></body></html>
'''
    open(f"{D}/{P['dir']}/index.html",'w').write(html)
    open(f"{D}/{P['dir']}/README.md",'w').write(f"# {P['tab']}\n\n{P['desc']}\n\n**▶ 觀看影片與說明：<{u}>**\n\n[![影片封面](cover.jpg)]({u})\n\n{P['intro']}\n{m}\n## 使用說明\n\n{P['foot']}\n\n## 作者\n\n**石頭哥**（DBA Stone）\n\n{BIO.replace(chr(10),'  '+chr(10))}\n\n[方格子](https://vocus.cc/salon/iiStone)．[Threads](https://www.threads.net/@iistone_1)．[石頭哥工具箱](https://whocare-lab.github.io/animation-lab/toolbox/)\n")
old=open(f'{D}/packaging/player.js').read()
B['chap']=json.loads(re.search(r'const S=(\[\[.*?\]\]);',old).group(1).replace("'",'"'))
for P in(B,):
    s=re.sub(r'const S=\[\[.*?\]\];',lambda _:'const S='+json.dumps(P['chap'],ensure_ascii=False)+';',old).replace('59.17',str(P['dur']));page(P,s)
print('完成')
