// Temporary map topology: paths follow the visible lines, not established lore.
export const sectorIds=[['kin'],['emp'],['body'],['marut'],['limb','yama','kali'],['fight','stealth'],['will','study','city']];
export function sectorGroups(schools){const groups=sectorIds.map(ids=>schools.filter(s=>ids.includes(s.id)));const assigned=new Set(sectorIds.flat());groups[6].push(...schools.filter(s=>!s.locked&&!assigned.has(s.id)));return groups}
export function buildPaths(schools,techniques){
 const links=new Map(),entries=new Set(),edges=[];
 for(const sector of sectorGroups(schools)){
  const cards=sector.flatMap(s=>techniques.filter(t=>t.school===s.id));
  cards.forEach((card,j)=>{if(!links.has(card.id))links.set(card.id,new Set());for(const k of [j-1,j-3]){const other=cards[k];if(!other||other.school!==card.school||!!other.future!==!!card.future)continue;links.get(card.id).add(other.id);links.get(other.id).add(card.id);edges.push([card.id,other.id])}});
  const visited=new Set();for(const card of cards){if(card.future||visited.has(card.id))continue;entries.add(card.id);const pending=[card.id];visited.add(card.id);while(pending.length){for(const id of links.get(pending.pop())||[]){if(!visited.has(id)){visited.add(id);pending.push(id)}}}}
 }
 return {links,entries,edges};
}
export function pathStatus(item,selected,graph){if(item.future)return 'future';if(selected.includes(item.id))return 'selected';if(graph.entries.has(item.id))return 'entry';if([...graph.links.get(item.id)||[]].some(id=>selected.includes(id)))return 'available';return 'locked'}
export function removalBreaksPath(id,selected,graph){
 const connected=ids=>{const chosen=new Set(ids),visited=new Set([...graph.entries].filter(x=>chosen.has(x))),queue=[...visited];while(queue.length){for(const n of graph.links.get(queue.shift())||[])if(chosen.has(n)&&!visited.has(n)){visited.add(n);queue.push(n)}}return visited};
 const before=connected(selected),after=connected(selected.filter(x=>x!==id));return [...before].some(x=>x!==id&&!after.has(x));
}
