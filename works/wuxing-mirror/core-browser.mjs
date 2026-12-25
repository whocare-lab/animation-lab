// 瀏覽器用法：先以 <script src="vendor/lunar.js"> 載入，再 createCore(window)
import {DATA} from './strokes-data.mjs';
export const ELEMENTS=['木','火','土','金','水'];
const STEM={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
// 地支藏干：本氣、中氣、餘氣
const HIDE={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','庚','戊'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
const W={1:[1],2:[.7,.3],3:[.6,.3,.1]};
const NUM={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
export function strokes(ch,{numerals=true}={}){
  if([...ch].length!==1)return null;
  if(ch==='王')return 4;                       // 王是部首「玉」的變形，字典筆畫為 4
  if(numerals&&NUM[ch])return NUM[ch];         // 姓名學慣例：數目字依數值
  const c=ch.codePointAt(0);let s;
  if(c>=0x4e00&&c<=0x9fff)s=DATA.U4E00[c-0x4e00];else if(c>=0x3400&&c<=0x4dbf)s=DATA.U3400[c-0x3400];else return null;
  const v=s.charCodeAt(0);return v===200?52:(v-40)||null}
export const numberElement=n=>['水','木','木','火','火','土','土','金','金','水'][n%10];
const GEN={木:'火',火:'土',土:'金',金:'水',水:'木'},CTL={木:'土',土:'水',水:'火',火:'金',金:'木'};
export const relation=(a,b)=>a===b?'同類':GEN[a]===b?`${a}生${b}`:GEN[b]===a?`${b}生${a}`:CTL[a]===b?`${a}剋${b}`:`${b}剋${a}`;
export function naming(surname,given,opt){
  const S=[...surname],G=[...given];if(!S.length||S.length>2||!G.length||G.length>2)throw new Error('姓氏與名字各限一到兩個字');
  const chars=[...S,...G].map(c=>({char:c,strokes:strokes(c,opt)})),miss=chars.filter(c=>!c.strokes).map(c=>c.char);if(miss.length)return{chars,missing:miss};
  const s=chars.slice(0,S.length).map(c=>c.strokes),g=chars.slice(S.length).map(c=>c.strokes),sum=a=>a.reduce((x,y)=>x+y,0);
  const total=sum(s)+sum(g),heaven=s.length===1?s[0]+1:sum(s),person=s.at(-1)+g[0],earth=g.length===1?g[0]+1:sum(g);
  const outer=(s.length===1?1:s[0])+(g.length===1?1:g[1]);
  const e={heaven:numberElement(heaven),person:numberElement(person),earth:numberElement(earth)};
  return{chars,missing:[],grids:{天格:heaven,人格:person,地格:earth,外格:outer,總格:total},sancai:[e.heaven,e.person,e.earth],relations:[relation(e.heaven,e.person),relation(e.person,e.earth)]}}
export function createCore({Solar}){
  // dayRule: 'zi23' 23:00 起換日（預設）；'midnight' 0:00 換日。longitude 有值才做真太陽時校正（時區以東八區 120 度為準）。
  function bazi({year,month,day,hour=null,minute=0,dayRule='zi23',longitude=null}){
    const t=new Date(Date.UTC(year,month-1,day));if(t.getUTCMonth()!==month-1||t.getUTCDate()!==day)throw new Error('日期不存在');
    if(year<1900||year>2100)throw new Error('僅支援 1900 到 2100 年');
    const noHour=hour===null;let y=year,m=month,d=day,h=noHour?12:hour,mi=noHour?0:minute,shift=0;
    if(!noHour&&longitude!==null){const n=Math.floor((Date.UTC(year,month-1,day)-Date.UTC(year,0,1))/864e5)+1,b=2*Math.PI*(n-81)/364;shift=Math.round((longitude-120)*4+9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b))}
    // 年柱、月柱以鐘面時間對節氣；日柱、時柱用校正後時間
    const E=Solar.fromYmdHms(y,m,d,h,mi,0).getLunar().getEightChar();
    const z=new Date(Date.UTC(y,m-1,d,h,mi)+shift*6e4),L=Solar.fromYmdHms(z.getUTCFullYear(),z.getUTCMonth()+1,z.getUTCDate(),z.getUTCHours(),z.getUTCMinutes(),0).getLunar().getEightChar();L.setSect(dayRule==='zi23'?1:2);
    const pillars={年:E.getYear(),月:E.getMonth(),日:L.getDay(),時:noHour?null:L.getTime()};
    const score={木:0,火:0,土:0,金:0,水:0},surface={木:0,火:0,土:0,金:0,水:0},hidden={};
    for(const[k,p]of Object.entries(pillars)){if(!p)continue;const[g,z]=[...p];score[STEM[g]]+=1;surface[STEM[g]]++;const H=HIDE[z];hidden[k]=H;surface[STEM[H[0]]]++;H.forEach((x,i)=>score[STEM[x]]+=W[H.length][i])}
    const sum=noHour?6:8,raw=ELEMENTS.map(e=>score[e]/sum*100),fl=raw.map(Math.floor);let left=100-fl.reduce((a,b)=>a+b,0);
    raw.map((v,i)=>[v-fl[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(([,i])=>fl[i]++);
    const L0=Solar.fromYmdHms(y,m,d,h,mi,0).getLunar(),jq=L0.getPrevJie(true),jn=L0.getNextJie(true),near=Math.min(Math.abs(Date.UTC(y,m-1,d,h,mi)-ts(jq)),Math.abs(ts(jn)-Date.UTC(y,m-1,d,h,mi)))/36e5;
    return{pillars,dayMaster:{stem:pillars.日[0],element:STEM[pillars.日[0]]},hidden,percent:Object.fromEntries(ELEMENTS.map((e,i)=>[e,fl[i]])),surface,shiftMinutes:shift,nearSolarTerm:near<(noHour?24:1)}}
  const ts=j=>{const s=j.getSolar();return Date.UTC(s.getYear(),s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),s.getSecond())};
  return{bazi,naming,strokes,relation,numberElement,ELEMENTS}}
