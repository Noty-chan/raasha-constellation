import {visibleSkills} from './visible-skills.js?v=20261206-4';
import {extras,extraCost,extraValue} from './extras.js?v=20261206-6';
import {attributes,skills,steps} from './data.js';
const key='raasha-constellation-v1';
export function fresh(){return {name:'Рааша Шаадрин',attrs:Object.fromEntries(attributes.map((n,i)=>[n,[8,6,6,4][i]])),skills:Object.fromEntries(skills.map((n,i)=>[n,[8,6,6,6][i]||4])),dist:['','',''],affiliation:'solo',powers:{},techniques:[],notes:'',customEntries:[],extras:[],extraValues:{}};}
export let loadWarning = '';
let invalidRaw = null;
export function load(){
  try {
    const raw=localStorage.getItem(key);
    invalidRaw=raw;
    if(!raw)return fresh();
    const x=JSON.parse(raw);
    const validObject=v=>v&&typeof v==='object'&&!Array.isArray(v);
    if(!validObject(x)||!validObject(x.attrs)||!validObject(x.skills)||!validObject(x.powers)||!Array.isArray(x.dist)||!Array.isArray(x.techniques))throw Error('invalid');
    const validDie=d=>[4,6,8,10,12].includes(d);
    if(x.extraValues!==undefined&&(!validObject(x.extraValues)||Object.values(x.extraValues).some(v=>!Number.isInteger(v))))throw Error('invalid');
    if(x.extras!==undefined&&(!Array.isArray(x.extras)||x.extras.some(id=>typeof id!=='string')))throw Error('invalid');
    if(x.customEntries!==undefined&&(!Array.isArray(x.customEntries)||x.customEntries.length>30||x.customEntries.some(item=>!validObject(item)||typeof item.name!=='string'||typeof item.desc!=='string')))throw Error('invalid');
    if(Object.keys(x.attrs).some(name=>!attributes.includes(name))||Object.keys(x.skills).some(name=>!skills.includes(name))||Object.values(x.attrs).some(d=>!validDie(d))||Object.values(x.skills).some(d=>!validDie(d))||Object.values(x.powers).some(d=>![0,6,8,10,12].includes(d))||x.dist.some(v=>typeof v!=='string')||x.techniques.some(v=>typeof v!=='string'))throw Error('invalid');
    const initial=fresh();
    invalidRaw=null;
    const customEntries=(x.customEntries||[]).map((item,i)=>({...item,id:item.id||'custom-legacy-'+i}));
    const techniques=x.techniques.map(id=>{const match=/^custom-tech-(\d+)$/.exec(id);return match&&customEntries[+match[1]]?customEntries[+match[1]].id:id});
    return {...initial,...x,customEntries,techniques,attrs:{...initial.attrs,...x.attrs},skills:{...initial.skills,...x.skills}};
  } catch {
    loadWarning='Сохранение повреждено. Создан временный лист; исходные данные пока остаются в браузере.';
    return fresh();
  }
}
export function save(s){try{if(invalidRaw!==null){localStorage.setItem(key+'-recovery-'+Date.now(),invalidRaw);invalidRaw=null}localStorage.setItem(key,JSON.stringify(s));return true}catch{return false}}
export function recoveryCopies(){
  try {
    const copies=[];
    if(invalidRaw!==null)copies.push({id:key,label:'Текущее повреждённое сохранение'});
    for(let i=0;i<localStorage.length;i++){
      const id=localStorage.key(i);
      if(id?.startsWith(key+'-recovery-'))copies.push({id,label:'Копия от '+new Date(Number(id.slice((key+'-recovery-').length))).toLocaleString('ru-RU')});
    }
    return copies.reverse();
  } catch {return []}
}
export function readRecovery(id){
  if(id!==key&&!id.startsWith(key+'-recovery-'))return null;
  try{return localStorage.getItem(id)}catch{return null}
}
export function cost(s,techniques){
  const value=die=>[6,8,10,12].filter(d=>d<=die).reduce((sum,d)=>sum+steps[d],0);
  function price(values,free){
    const actual=Object.values(values).slice().sort((a,b)=>b-a);
    const bases=free.slice().sort((a,b)=>b-a);
    return actual.reduce((sum,die,i)=>sum+Math.max(0,value(die)-value(Math.min(die,bases[i]||4))),0);
  }
  let total=price(s.attrs,[8,6,6,4])+price(Object.fromEntries(visibleSkills.map(name=>[name,s.skills[name]??4])),[8,6,6,6]);
  // Hidden power choices remain in the saved draft but do not consume the temporary visible budget.
  total+=(Array.isArray(s.extras)?s.extras:[]).reduce((sum,id)=>sum+(()=>{const item=extras.find(item=>item.id===id);return item&&item.catalogVisible?extraCost(item,extraValue(item,s)):0})(),0);
  return total;
}
export function baseComplete(s){
 const covers=(values,base)=>{let actual=Object.values(values).sort((a,b)=>b-a);return base.sort((a,b)=>b-a).every((die,i)=>actual[i]>=die)};
 return covers(s.attrs,[8,6,6,4])&&covers(Object.fromEntries(visibleSkills.map(name=>[name,s.skills[name]??4])),[8,6,6,6]);
}
