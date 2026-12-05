import {priorCatalog} from './claude-catalog.js';
import {legacyCatalog} from './legacy-catalog.js';
export const attributes=["Тело","Разум","Присутствие","Воля"];
export const skills=["Псионика","Бой","Наблюдательность","Скрытность","Общение","Знания","Выживание","Лимб","Магия Марут","Атлетика","Самообладание","Расследование","Первая помощь","Уличная чуйка","Этикет","Выступление","Ремесло","Верховая езда"];
export const schools=[{id:"kin",name:"Психокинетика",glyph:"✦",desc:"Движение, захват и воздействие на предметы.",power:"Психокинетика"},{id:"emp",name:"Эмпатия",glyph:"◈",desc:"Чувствовать эмоции и понимать собеседника.",power:"Эмпатия"},{id:"body",name:"Психометаболизм",glyph:"✺",desc:"Усиление собственного тела.",power:"Психометаболизм"},{id:"marut",name:"Магия Марут",glyph:"ϟ",desc:"Изучение разрушения и его форм."},{id:"limb",name:"Лимб и Межа",glyph:"☾",desc:"Знания о пограничном мире."},{id:"yama",name:"Яма",glyph:"☍",desc:"Направление ожидает согласования."},{id:"kali",name:"Кали",glyph:"✧",desc:"Направление ожидает согласования."},{id:"fight",name:"Бой и защита",glyph:"◇",desc:"Выучка и боевые приёмы."},{id:"future",name:"Новые пути",glyph:"✶",desc:"Место для будущих открытий.",locked:true}];
const starterTechniques=[{id:"grip",school:"kin",name:"Точный захват",cost:4,desc:"При удержании одной цели за 1 Влияние добавить кость психокинетики. Требует сверки.",review:true},{id:"listener",school:"emp",name:"Чуткий собеседник",cost:0,desc:"Эмпатия помогает подстраиваться под эмоции собеседника. Способ оформления обсуждается.",review:true},{id:"distant",school:"kin",name:"Удар на расстоянии",cost:4,desc:"Идея приёма для дальнейшей настройки по игровым заметкам.",review:true}];
const ids=new Set(starterTechniques.map(item=>item.id));
export const techniques=[...starterTechniques,...legacyCatalog.entries.filter(item=>item.kind==='sfx'&&!ids.has(item.id)).map(item=>({id:item.id,school:item.school,name:item.name,cost:item.price||4,desc:item.mechanic||item.desc,review:true,future:item.status==='future',requires:item.requires}))];
// The second draft provides additional candidates. These are proposals, not established rules.
const priorSchoolIds={pk:'kin',emp:'emp',pm:'body',marut:'marut',limb:'limb',yama:'yama',kali:'kali',fight:'fight',stealth:'stealth',will:'will',invest:'study',city:'city'};
const priorRequirements={'pk-gift':'kinetic','emp-gift':'empathy','pm-gift':'metabolism'};
for(const card of priorCatalog.cards){
  if(card.type!=='sfx')continue;
  if(techniques.some(item=>item.school===(priorSchoolIds[card.school]||card.school)&&item.name===card.title))continue;
  techniques.push({id:'prior-'+card.id,school:priorSchoolIds[card.school]||card.school,name:card.title,cost:card.price||4,desc:[card.scene,card.trig,card.game,card.eff].filter(Boolean).join(' '),review:true,future:card.status==='future',requires:priorRequirements[card.needs]||card.needs});
}
for(const school of legacyCatalog.schools){if(!schools.some(item=>item.id===school.id))schools.push({...school,desc:school.desc||"Направление ожидает согласования."})}
export const dice=[4,6,8,10,12];export const steps={6:2,8:3,10:5,12:8};
