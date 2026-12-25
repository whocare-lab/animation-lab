import {CATS,COUNT} from '../data.js'
import {scene} from '../scene.js'
const $=id=>document.getElementById(id)
const visual=scene($('art'),'../')
visual.show('paper')
const number=n=>String(n).padStart(2,'0')
$('count').textContent=CATS.length+' 個分類　／　'+COUNT+' 個工具'
const create=(tag,text,href)=>{
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(href)el.href=href
 return el
}
let order=0
const groups=CATS.map((category,i)=>{
 const {id,hot,name,tools}=category
 const group=create('section')
 group.id=id
 group.style.setProperty('--accent',hot)
 const tab=create('a',category.tab,'#'+id)
 tab.onclick=()=>{ $('filter').value='';filter();visual.show(id) }
 document.querySelector('nav').append(tab)
 const heading=create('h2')
 heading.append(create('span',number(i+1)),create('a',name,'../'+id+'/'))
 const list=create('ol')
 const items=tools.map(t=>{
  const row=create('li')
  const card='../'+id+'/#tool-'+t.img
  const target=t.lock?card:t.url
  const link=create('a','',target)
  link.className='launch'
  const img=create('img')
  img.src='../img/'+t.img+'.webp'
  img.alt=''
  img.loading='lazy'
  const words=create('div')
  words.append(create('strong',t.t),create('p',t.one))
  if(t.lock)words.append(create('small','需核對學號'))
  link.append(create('span',number(++order)),img,words)
  const detail=create('a','看卡片 →',card)
  detail.className='detail'
  detail.setAttribute('aria-label',t.t+'，查看工具卡片')
  row.append(link,detail)
  list.append(row)
  return {row,text:[name,t.t,t.one,...t.how].join(' ').toLowerCase()}
 })
 group.append(heading,list)
 $('catalog').append(group)
 return {group,items}
})
function filter(){
 const terms=$('filter').value.toLowerCase().trim().split(/\s+/).filter(Boolean)
 let count=0
 for(const {items,group} of groups){
  const before=count
  for(const {row,text} of items){
   row.hidden=!terms.every(term=>text.includes(term))
   if(!row.hidden)count++
  }
  group.hidden=count===before
 }
 $('feedback').textContent=!terms.length?'':count?'找到 '+count+' 個工具':'沒有符合的工具，請換個關鍵字。'
}
$('filter').oninput=filter
filter()
if(CATS.some(c=>'#'+c.id===location.hash))$(location.hash.slice(1)).scrollIntoView()
