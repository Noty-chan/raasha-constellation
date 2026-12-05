import {legacyCatalog} from './legacy-catalog.js';
import {priorCatalog} from './claude-catalog.js';
const kindNames={ability:'Способность',resource:'Ресурс',reputation:'Репутация'};
const seen=new Set();
const old=legacyCatalog.entries.filter(x=>['ability','resource','reputation'].includes(x.kind)&&!['kinetic','empathy','metabolism'].includes(x.id)).map(x=>({id:'extra-'+x.id,name:x.name,kind:x.kind,desc:[x.desc,x.mechanic].filter(Boolean).join(' '),cost:x.kind==='ability'?5:3,future:x.status==='future'}));
const next=priorCatalog.cards.filter(x=>['ab','res','rep'].includes(x.type)&&!['pk-gift','emp-gift','pm-gift'].includes(x.id)).map(x=>({id:'extra-prior-'+x.id,name:x.title,kind:({ab:'ability',res:'resource',rep:'reputation'})[x.type],desc:[x.scene,x.req].filter(Boolean).join(' '),cost:x.type==='ab'?5:3,future:x.status==='future'}));
export const extras=[...old,...next].filter(x=>{const key=x.kind+'|'+x.name.toLocaleLowerCase('ru');if(seen.has(key))return false;seen.add(key);return true});
export {kindNames};
