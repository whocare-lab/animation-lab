// 書架：三本書的封面，可以自己選，也可以請它挑一本還沒完成的。
import {BOOKS,FULL} from './books.js';

const CSS=`.gs{--n:3;color:inherit}.gs *{box-sizing:border-box}.gs ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,2.4vw,28px);align-items:start}
.gs li button{display:block;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.gs .c{position:relative;display:block;aspect-ratio:2/3;border-radius:3px 8px 8px 3px;overflow:hidden;box-shadow:inset 7px 0 9px -6px #0008,3px 5px 0 -1px #e9dfca,4px 7px 0 -1px #b9ab90,0 14px 26px #0005;transition:transform .2s}
.gs li button:hover .c{transform:translateY(-5px)}.gs button:focus-visible{outline:3px solid #dd9c3c;outline-offset:4px;border-radius:8px}.gs img{display:block;width:100%;height:100%;object-fit:cover}
.gs .m{position:absolute;right:6px;top:6px;padding:2px 9px;border-radius:99px;background:#fff8e8;color:#a5383f;font-weight:900;font-size:14px;box-shadow:0 2px 6px #0004}.gs b{display:block;margin-top:.9em;font-weight:900;font-size:1.05em;line-height:1.3}.gs small{display:block;font-size:.86em;line-height:1.45;opacity:.82}
.gs .g{width:100%;min-height:52px;margin-top:20px;border:0;border-radius:10px;background:#b5414c;color:#fff;font:inherit;font-weight:900;cursor:pointer}@media(prefers-reduced-motion:reduce){.gs .c{transition:none}}`;

/**
 * done：已完成的書（代號陣列）；progress（選用）：各書題數；onPick(代號)：選好時呼叫。
 * 三本都完成後，任選一本都會重新開始，由呼叫端把題數歸零。
 */
export function mountShelf(el,{done=[],progress,onPick}={}){
  const box=document.createElement('div');box.className='gs';const left=BOOKS.filter(b=>!done.includes(b.id));
  const note=b=>done.includes(b.id)?'已完成':progress?.[b.id]?`${progress[b.id]} / ${FULL} 題`:b.when;
  box.innerHTML=`<style>${CSS}</style><ul>${BOOKS.map(b=>`<li><button type="button" data-b="${b.id}" aria-label="${b.name}，${b.when}，${note(b)}"><span class="c"><img src="${new URL(`./still/${b.id}-front.webp`,import.meta.url).href}" alt="" width="400" height="600">${done.includes(b.id)?'<span class="m">完成</span>':''}</span><b>${b.name}</b><small>${note(b)}</small></button></li>`).join('')}</ul><button type="button" class="g">${left.length?'幫我挑一本':'三本都完成了，選一本重新開始'}</button>`;
  const pick=id=>onPick?.(id);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)pick(b.dataset.b);else if(e.target.closest('.g')){const l=left.length?left:BOOKS;pick(l[Math.random()*l.length|0].id)}});
  if(!left.length)box.querySelector('.g').textContent='幫我挑一本重新開始';
  el.appendChild(box);return{destroy(){box.remove()}}}
