const text=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
const id=value=>text(value,80).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64);
const obj=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const arr=value=>Array.isArray(value)?value:[];

/** Extract editable legacy catalog entries while keeping the legacy payload intact.
 * IDs are namespaced to avoid collisions. Original descriptions and requirements
 * remain available in the original payload, which the caller must retain.
 */
export function extractCustomCatalog(payload){
  if(!obj(payload))throw Error('Некорректный архив каталога.');
  const forge=payload.version===1&&obj(payload.draft)&&!payload.kind;
  const claude=payload.format==='skazy-kalashtar-builder'&&obj(payload.build);
  if(!forge&&!claude)return {schools:[],cards:[],warnings:[]};
  const source=forge?payload.draft:(obj(payload.catalog)?payload.catalog:{});
  const rawSchools=arr(source.schools),rawCards=arr(forge?source.custom:source.cards);
  const warnings=[],schools=[],cards=[],names=new Set(),schoolIds=new Map();
  for(const entry of rawSchools.slice(0,50)){
    if(!obj(entry))continue;
    const originalId=id(entry.id),name=text(entry.name,70);
    if(!originalId||!name||schoolIds.has(originalId))continue;
    const newId='custom-school-'+(forge?'forge-':'claude-')+originalId;
    schoolIds.set(originalId,newId);
    schools.push({id:newId,originalId,name,desc:text(forge?entry.desc:entry.blurb,300),glyph:'✧',custom:true});
  }
  const knownSchoolIds={pk:'kin',emp:'emp',pm:'body',marut:'marut',limb:'limb',yama:'yama',kali:'kali',fight:'fight',stealth:'stealth',will:'will',invest:'study',city:'city',own:'custom'};
  for(const entry of rawCards.slice(0,150)){
    if(!obj(entry))continue;
    const originalId=id(entry.id),name=text(forge?entry.name:entry.title,100);
    if(!originalId||!name||names.has(originalId))continue;
    names.add(originalId);
    const rawSchool=id(entry.school),school=schoolIds.get(rawSchool)||(claude?knownSchoolIds[rawSchool]:rawSchool)||'custom';
    const type=forge?entry.kind:entry.type;
    const kind=({ab:'ability',ability:'ability',sfx:'sfx',rep:'reputation',reputation:'reputation',res:'resource',resource:'resource'})[type]||'other';
    const description=forge?[entry.desc,entry.mechanic]:[entry.scene,entry.req,entry.trig,entry.game,entry.eff];
    cards.push({id:'custom-card-'+(forge?'forge-':'claude-')+originalId,originalId,school,name,kind,desc:description.map(v=>text(v,1000)).filter(Boolean).join('\n'),price:Number.isFinite(Number(entry.price))?Math.max(0,Math.min(99,Number(entry.price))):0,requires:id(forge?entry.requires:entry.needs),future:entry.status==='future',review:true,custom:true});
  }
  if(rawSchools.length>50||rawCards.length>150)warnings.push('Часть записей осталась только в исходном архиве из-за ограничений размера.');
  if(cards.some(card=>card.kind==='other'))warnings.push('Некоторые типы карточек нужно проверить вручную.');
  if(cards.length||schools.length)warnings.push('Перенесённые личные карточки нуждаются в проверке цен и условий.');
  return {schools,cards,warnings};
}
