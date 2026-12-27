// 紙雕長地圖・入口：成長規則、載入一本書、答題版 mountGarden、預存靜態圖。
// 引擎在 map.js，每本書的內容在 books/，只有正在看的那一本會被下載。
import {clamp} from './paper.js';

/** 三本書共用的成長規則。索引 0～4 對應第 1～5 區：開始上色、主角立起（一半）、完成 */
export const GROWTH=[
  {open:0, rise:[4,5],  full:10},
  {open:10,rise:[12,13],full:15},
  {open:20,rise:[29,30],full:45},
  {open:45,rise:[59,60],full:75},
  {open:15,rise:[19,20],full:90}];
export const STAGES=[0,5,10,15,20,30,45,60,75,90];
const BOOKS=['sakura','town','sky'];

/** 載入引擎與一本書的內容，只下載這一本需要的檔案 */
export async function loadBook(id){const[m,b]=await Promise.all([import('./map.js'),import(`./books/${id}-map.js`)]);return{book:b.default,build:m.build}}

export function webgl(){try{const c=document.createElement('canvas'),g=c.getContext('webgl2'),ok=!!(g&&(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float')));g?.getExtension('WEBGL_lose_context')?.loseContext();return ok}catch{return false}}

/**
 * 在 el 裡放一張長地圖。先顯示 from 題，再長到 to 題。
 * book：'sakura'、'town'、'sky'；still：true 時直接顯示 to 題的靜止畫面；onDone（選用）：畫面靜止後呼叫一次。
 */
export function mountGarden(el,{book='sakura',from=0,to=0,still=false,onDone,onFrame}={}){
  if(!BOOKS.includes(book))throw new Error('沒有這本書：'+book);
  let gone=false,g=null;const n=v=>clamp(Math.round(+v||0),0,90);to=n(to);from=Math.min(n(from),to); // 只會長大，不倒退
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)still=true;
  const pic=poster(el,book,still?to:from);
  const open=async first=>{const{book:b,build:make}=await loadBook(book);if(gone)return;
    const label=`${b.name}，已完成 ${to} 題`;pic.alt=label;
    if(!webgl()){pic.src=posterURL(el,book,to);onDone?.(to);return}
    g=await make(el,b,{from:first?from:to,to,still:first?still:true,onDone:first?onDone:null,onFrame,alive:()=>!gone,onLost:()=>{g?.destroy();g=null;pic.src=posterURL(el,book,to);if(!gone)setTimeout(()=>open(false).catch(fail),400)}});if(gone){g.destroy();g=null;return}
    el.querySelector('canvas')?.setAttribute('aria-label',label)};
  const fail=e=>{if(gone)return;console.error(e);el.querySelector('canvas')?.remove();pic.src=posterURL(el,book,to);onDone?.(to)};
  open(true).catch(fail);
  return{destroy(){if(gone)return;gone=true;g?.destroy();g=null;pic.remove()}}}

/** 預存的靜態圖：3D 準備好之前先顯示，也是不支援 WebGL 時的替代畫面 */
export const posterURL=(el,book,q)=>new URL(`./still/${book}-${typeof q==='string'?q:STAGES.filter(k=>k<=q).pop()}${el.clientWidth<el.clientHeight*1.45?'-m':''}.webp`,import.meta.url).href;
export function poster(el,book,q){const i=new Image;i.src=posterURL(el,book,q);i.alt='';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';if(getComputedStyle(el).position==='static')el.style.position='relative';el.appendChild(i);return i}
