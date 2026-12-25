import{CATS}from'./data.js';import{scene,thumb,paint}from'./scene.js';
const c=CATS.find(x=>x.id===document.documentElement.dataset.cat),$=i=>document.getElementById(i);
paint(c);scene($('dio'),'../').show(c.id);
$('list').innerHTML='<div class="w">'+c.tools.map((t,i)=>`<article class="tool"><a class="cv" href="${t.url}" tabindex="-1" aria-hidden="true">${t.img?`<img src="../img/${t.img}.webp" alt="" ${i>1?'loading="lazy"':''}>`:`<ul>${t.words.map(w=>`<li>${w}</li>`).join('')}</ul>`}</a><div><h2>${t.t}</h2><p class="one">${t.one}</p><ol>${t.how.map(h=>`<li>${h}</li>`).join('')}</ol>${t.note?`<p class="nt">${t.note}</p>`:''}<div class="ac"><a class="go" href="${t.url}">${t.url.includes('github.com')?'看說明與下載':'打開來用'}</a>${t.src?`<a href="${t.src}">原始碼</a>`:''}</div></div></article>`).join('')+'</div>';
$('cats').innerHTML=CATS.map(x=>`<a href="../${x.id}/" ${x===c?'aria-current="true"':''}><img src="${thumb('../',x.id)}" alt="">${x.tab}</a>`).join('');
