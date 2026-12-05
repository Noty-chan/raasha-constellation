import {legacyCatalog} from './legacy-catalog.js';
import {priorCatalog} from './claude-catalog.js';
const kindNames={ability:'Способность',resource:'Ресурс',reputation:'Репутация'};
const old=legacyCatalog.entries.filter(x=>['ability','resource','reputation'].includes(x.kind)&&!['kinetic','empathy','metabolism'].includes(x.id)).map(x=>({id:'extra-'+x.id,name:x.name,kind:x.kind,desc:[x.desc,x.mechanic].filter(Boolean).join(' '),cost:x.kind==='ability'?5:3,future:x.status==='future'}));
const next=priorCatalog.cards.filter(x=>['ab','res','rep'].includes(x.type)&&!['pk-gift','emp-gift','pm-gift'].includes(x.id)).map(x=>({id:'extra-prior-'+x.id,name:x.title,kind:({ab:'ability',res:'resource',rep:'reputation'})[x.type],desc:[x.scene,x.req].filter(Boolean).join(' '),cost:x.type==='ab'?5:3,future:x.status==='future'}));
export const extras=[...old,...next];
export {kindNames};

// Trial prices; resources represent a number of d6, other entries a die size.
export function extraLevels(item){return item.kind==='resource'?[1,2,3]:item.kind==='reputation'?[6,8,10]:[6,8,10,12]}
export function extraValue(item,state){const value=state.extraValues?.[item.id];return extraLevels(item).includes(value)?value:(item.kind==='resource'?1:6)}
export function extraCost(item,value){if(item.kind==='resource')return ({1:3,2:5,3:7})[value]??0;if(item.kind==='reputation')return ({6:3,8:6,10:10})[value]??0;return ({6:5,8:9,10:15,12:23})[value]??0}
export function extraLabel(item,value){return item.kind==='resource'?value+'d6':'d'+value}
