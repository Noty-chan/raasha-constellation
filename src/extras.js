import {legacyCatalog} from './legacy-catalog.js';
import {priorCatalog} from './claude-catalog.js';
const kindNames={ability:'Способность',resource:'Ресурс',reputation:'Репутация',sfx:'SFX'};
const old=legacyCatalog.entries.filter(x=>['ability','resource','reputation'].includes(x.kind)&&!['kinetic','empathy','metabolism'].includes(x.id)).map(x=>({id:'extra-'+x.id,name:x.name,kind:x.kind,desc:[x.desc,x.mechanic].filter(Boolean).join(' '),cost:x.kind==='ability'?5:3,future:x.status==='future'}));
const next=priorCatalog.cards.filter(x=>['ab','res','rep'].includes(x.type)&&!['pk-gift','emp-gift','pm-gift'].includes(x.id)).map(x=>({id:'extra-prior-'+x.id,name:x.title,kind:({ab:'ability',res:'resource',rep:'reputation'})[x.type],desc:[x.scene,x.req].filter(Boolean).join(' '),cost:x.type==='ab'?5:3,future:x.status==='future'}));
const resources=[
{id:'kit-throwing',name:'Метательные кинжалы',desc:'Для атаки на малой дистанции потрать и добавь в пул столько d6, сколько используешь. Эти кости занимают место оружия: не добавляй к ним другую кость оружия в том же броске. Найденные или купленные кинжалы пополняют запас. Домашняя настройка; точную дистанцию решает ведущий.',levels:[2,4]},
{id:'kit-poison',name:'Яды',desc:'Примени дозу к еде, напитку или оружию, когда это возможно. Потрать кость на попытку незаметно применить яд или усилить его действие; конкретный эффект и задержку согласуй с ведущим. Пополнение — по сюжету или при покупке.',levels:[2]},
{id:'kit-lockpicks',name:'Отмычки',desc:'Потрать кость при вскрытии подходящего замка. Восстановление — после покупки или ремонта инструментов.',levels:[2]},
{id:'kit-disguise',name:'Набор для грима',desc:'Потрать кость, чтобы подготовить или поддержать подходящую маскировку; для неё нужны время и материалы. Пополняется при доступе к материалам.',levels:[2]},
{id:'kit-boot',name:'Кинжал в ботинке',desc:'Один раз добавь d10 в пул неожиданного удара, если удалось незаметно достать спрятанный клинок. Кость не складывается с другой костью оружия; восстановление после сцены требует снова спрятать кинжал. Предложение для проверки.',levels:[1],die:10},
{id:'kit-senses',name:'Порошок ясного восприятия',desc:'Разовая доза помогает сосредоточиться на поиске или наблюдении. Потрать кость перед подходящей проверкой; действие временное. Состав и побочные последствия обсудим.',levels:[2]},
{id:'kit-pain',name:'Порошок против боли',desc:'Разовая доза позволяет ненадолго действовать, превозмогая физическую боль: потрать кость на соответствующую проверку. Рану и истощение не снимает. Длительность и последствия обсудим.',levels:[2]},
{id:'kit-medicine',name:'Набор первой помощи',desc:'Потрать кость на перевязку, остановку крови или первую помощь при подходящей проверке. Исход лечения и восстановление травмы решаются отдельно. Пополняется медицинскими материалами.',levels:[2]},
{id:'kit-smoke',name:'Дымовая смесь',desc:'Предложение: потрать кость, чтобы прикрыть отход или нарушить обзор, если дым может распространиться. Не работает там, где дым не задерживается.',levels:[2],suggestion:true},
{id:'kit-chalk',name:'Мел и нить',desc:'Предложение: потрать кость на подготовку маршрута, заметных только своим отметок или простой сигнализации прохода. Нужно время на установку.',levels:[2],suggestion:true}
].map(item=>({...item,kind:'resource',cost:item.die===10?5:4,catalogVisible:true}));
const sfx=[
{id:'draft-sfx-grip',name:'Точный захват',desc:'Когда удерживаешь одну цель психокинетикой, до броска потрать 1 Влияние и добавь ещё одну кость психокинетики того же размера. Требуется кость психокинетики; расход Влияния — при каждом применении.',cost:3},
{id:'draft-sfx-empathy',name:'Чуткий собеседник',desc:'Когда считываемые эмоции помогают подобрать слова, до броска потрать 1 Влияние и добавь d6 в пул разговора. Не раскрывает мысли и не определяет ложь. Требуется возможность чувствовать эмоции цели.',cost:3},
{id:'draft-sfx-balance',name:'Удержать равновесие',desc:'Когда психометаболизм помогает удержаться на ногах, до броска потрать 1 Влияние и добавь d6 в пул. Требуется возможность использовать психометаболизм.',cost:3}
].map(item=>({...item,kind:'sfx',catalogVisible:true,suggestion:true}));
export const extras=[...sfx,...old.map(x=>({...x,catalogVisible:x.kind==='reputation'})),...next.map(x=>({...x,catalogVisible:x.kind==='reputation'})),...resources];
export {kindNames};

// Trial prices; resources represent a number of d6, other entries a die size.
export function extraLevels(item){return item.levels||(item.kind==='resource'?[1,2,3]:item.kind==='reputation'?[6,8,10]:[6,8,10,12])}
export function extraValue(item,state){const value=state.extraValues?.[item.id];return extraLevels(item).includes(value)?value:(item.levels?item.levels[0]:item.kind==='resource'?1:6)}
export function extraCost(item,value){if(item.kind==='sfx')return item.cost;if(item.levels)return item.die===10?5:({2:4,4:7})[value]??0;if(item.kind==='resource')return ({1:3,2:5,3:7})[value]??0;if(item.kind==='reputation')return ({6:3,8:6,10:10})[value]??0;return ({6:5,8:9,10:15,12:23})[value]??0}
export function extraLabel(item,value){if(item.kind==='sfx')return 'приём';return item.kind==='resource'?value+'d'+(item.die||6):'d'+value}
