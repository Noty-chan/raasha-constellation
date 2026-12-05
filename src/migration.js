import {extras,extraLevels} from './extras.js?v=20261206-6';
import {extractCustomCatalog} from './custom-migration.js';
import {fresh, cost} from './store.js?v=20261206-6';
import {attributes, skills, schools, techniques} from './data.js';

const dice = [4, 6, 8, 10, 12];
const affiliationValues = ['solo', 'pair', 'team', 'balanced'];
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value, limit = 100) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
const die = value => {
  const parsed = typeof value === 'string' && /^d(?:4|6|8|10|12)$/i.test(value) ? Number(value.slice(1)) : value;
  return dice.includes(parsed) ? parsed : null;
};
const aliases = { 'Магия Марута': 'Магия Марут' };
const schoolByPower = { kinetic: 'kin', empathy: 'emp', metabolism: 'body', psychometabolism: 'body', 'pk-gift': 'kin', 'emp-gift': 'emp', 'pm-gift': 'body' };

/** Returns {state, warnings}; throws for malformed data, never mutates the input. */
export function importBuilder(payload) {
  if (!plain(payload)) throw Error('Файл не содержит объект черновика.');
  const current = payload.kind === 'raasha-constellation' && payload.version === 1;
  const forge = payload.version === 1 && plain(payload.draft) && !payload.kind;
  const claude = payload.format === 'skazy-kalashtar-builder' && plain(payload.build);
  if (!current && !forge && !claude) throw Error('Формат файла не распознан.');
  let source = current ? payload.state : forge ? payload.draft : payload.build;
  if(current && Array.isArray(source?.customEntries) && Array.isArray(source?.techniques)){const entries=source.customEntries.map((item,i)=>item&&typeof item==='object'?{...item,id:item.id||'custom-legacy-'+i}:item);source={...source,customEntries:entries,techniques:source.techniques.map(id=>{const match=typeof id==='string'?/^custom-tech-(\d+)$/.exec(id):null;return match&&entries[+match[1]]?entries[+match[1]].id:id})};}
  if (!plain(source)) throw Error('В файле отсутствует лист персонажа.');
  const result = fresh();
  const warnings = [];
  const notes = [];
  const setDice = (target, entries, allowed, label) => {
    if (!Array.isArray(entries)) throw Error(`Некорректный раздел «${label}».`);
    for (const [rawName, rawDie] of entries.slice(0, 150)) {
      const name = aliases[rawName] || rawName;
      const score = die(rawDie);
      if (!score) throw Error(`Некорректная кость в разделе «${label}».`);
      if (allowed.includes(name)) target[name] = score;
      else if (text(rawName)) notes.push(`${label}: ${text(rawName)} d${score}`);
    }
  };
  result.name = text(current ? source.name : forge ? source.name : payload.draft?.name, 70) || 'Импортированный лист';
  if (current || forge) {
    const attrs = current ? source.attrs : source.attributes;
    if (!plain(attrs) || !plain(source.skills)) throw Error('В черновике не найдены характеристики или навыки.');
    if (current && !attributes.every(name => Object.hasOwn(attrs, name))) throw Error('В черновике не хватает обязательных характеристик.');
    if (current && !skills.every(name => Object.hasOwn(source.skills, name))) { for (const name of skills) result.skills[name]=4; warnings.push('Отсутствующие навыки добавлены с d4.'); }
    setDice(result.attrs, Object.entries(attrs), attributes, 'Характеристика');
    setDice(result.skills, Object.entries(source.skills), skills, 'Навык');
    if (!Array.isArray(source.dist)) throw Error('Некорректные личные черты.');
    result.dist = result.dist.map((_, i) => text(current ? source.dist[i] : source.dist[i]?.name));
    if (forge) source.dist.slice(0, 3).forEach(item => { if (text(item?.name) && die(item?.die) !== 4) notes.push(`Оценка личной черты: ${text(item.name)} d${die(item.die)}`); });
    result.affiliation = affiliationValues.includes(source.affiliation) ? source.affiliation : 'solo';
    if (!affiliationValues.includes(source.affiliation)) warnings.push('Принадлежности нужно проверить: поставлен временный вариант для действия в одиночку.');
    if (current) {
      if (!plain(source.powers) || !Array.isArray(source.techniques)) throw Error('Некорректные силы или приёмы.');
      for (const [id, value] of Object.entries(source.powers)) {
        if (!schools.some(s => s.id === id && s.power) || !(value === 0 || [6, 8, 10, 12].includes(value))) throw Error('В черновике есть неизвестная сила или оценка.');
        if (value) result.powers[id] = value;
      }
      if (source.techniques.length > 3 || source.techniques.some(id => typeof id !== 'string' || (!techniques.some(t => t.id === id) && !(Array.isArray(source.customEntries)&&source.customEntries.slice(0,30).some(t=>t?.id===id&&t.kind==='sfx'))))) throw Error('В черновике есть неизвестные приёмы или превышен лимит трёх приёмов.');
      result.techniques = [...new Set(source.techniques)];
      if(source.extras!==undefined){if(!Array.isArray(source.extras)||source.extras.some(id=>!extras.some(item=>item.id===id)))throw Error('В черновике есть неизвестные дополнительные возможности.');result.extras=[...new Set(source.extras)];}
      if(source.extraValues!==undefined){if(!plain(source.extraValues))throw Error('Некорректные оценки дополнительных возможностей.');for(const [id,value] of Object.entries(source.extraValues)){const item=extras.find(x=>x.id===id);if(!item||!extraLevels(item).includes(value))throw Error('Неизвестная оценка дополнительной возможности.');result.extraValues[id]=value;}}
      result.notes = [text(source.notes, 6000), ...notes].filter(Boolean).join('\n').slice(0, 6000);
      if (plain(source.legacyArchive)) result.legacyArchive = source.legacyArchive;
      if (Array.isArray(source.customEntries)) result.customEntries=source.customEntries.slice(0,30).filter(plain).map(item=>({id:text(item.id,100),kind:['idea','school','sfx'].includes(item.kind)?item.kind:'idea',school:text(item.school,100),cost:Math.max(0,Math.min(99,Number(item.cost)||0)),name:text(item.name,100),desc:text(item.desc,1000)}));
      if (notes.length) warnings.push('Неизвестные черты перенесены в заметки, проверь их.');
    }
  } else {
    if (!Array.isArray(source.attrs) || !Array.isArray(source.skills) || !Array.isArray(source.traits) || !Array.isArray(source.buys)) throw Error('В старом листе отсутствует один из основных разделов.');
    setDice(result.attrs, source.attrs.map(x => [x.name, x.die]), attributes, 'Характеристика');
    setDice(result.skills, source.skills.map(x => [x.name, x.die]), skills, 'Навык');
    result.dist = result.dist.map((_, i) => text(source.traits[i]?.text));
    source.traits.slice(0, 3).forEach(item => { if (text(item?.text)) notes.push(`Оценка личной черты: ${text(item.text)} ${text(item.die)}`); });
    if (source.kit) { notes.push(`Прежние принадлежности: ${JSON.stringify(source.kit).slice(0, 500)}`); warnings.push('Принадлежности сохранены в заметках, новый набор нужно выбрать вручную.'); }
  }
  if (forge || claude) {
    const purchases = forge ? Object.entries(plain(source.purchases) ? source.purchases : {}).map(([id, value]) => ({id, value})) : source.buys.map(x => ({id:x.cardId || x.id, value:x.die, name:x.name, type:x.type}));
    for (const item of purchases.slice(0, 150)) {
      const power = schoolByPower[item.id];
      if (power && die(item.value)) result.powers[power] = die(item.value);
      else if (extras.some(x => x.id === 'extra-'+item.id || x.id === 'extra-prior-'+item.id)) {
        const extra=extras.find(x => x.id === 'extra-'+item.id || x.id === 'extra-prior-'+item.id);
        result.extras.push(extra.id);
        const oldValue=extra.kind==='resource'?Number(item.value):die(item.value);
        if(extraLevels(extra).includes(oldValue))result.extraValues[extra.id]=oldValue;
      }
      else if (techniques.some(t => t.id === item.id || t.id === 'prior-'+item.id) && result.techniques.length < 3) result.techniques.push(techniques.find(t => t.id === item.id || t.id === 'prior-'+item.id).id);
      else notes.push(`Прежняя покупка: ${text(item.name) || text(item.id)} ${text(String(item.value ?? ''))}`);
    }
    if (forge && text(source.notes, 6000)) notes.unshift(text(source.notes, 6000));
    if (claude && text(payload.notes?.general, 6000)) notes.unshift(text(payload.notes.general, 6000));
    warnings.push('Цены и стартовые оценки в новой версии отличаются. Проверь импортированные покупки и бюджет.');
    const custom=extractCustomCatalog(payload);
    result.customEntries=[...custom.schools.map(s=>({id:s.id,kind:'school',name:s.name,desc:s.desc})),...custom.cards.map(c=>({id:c.id,kind:c.kind==='sfx'?'sfx':'idea',school:c.school,cost:c.price,name:c.name,desc:c.desc}))].slice(0,30);
    for (const purchase of purchases) {
      const card=custom.cards.find(item=>item.originalId===purchase.id&&item.kind==='sfx');
      if(card&&result.customEntries.some(item=>item.id===card.id)&&result.techniques.length<3&&!result.techniques.includes(card.id))result.techniques.push(card.id);
    }
    warnings.push(...custom.warnings);
    if(custom.schools.length+custom.cards.length>30)warnings.push('Часть записей остаётся только в исходном архиве из-за лимита листа.');
    result.legacyArchive = payload;
    warnings.push('Исходные данные вложены в новый JSON для сохранности; сохранить старый файл тоже полезно. Неперенесённые покупки нужно проверить.');
    result.notes = notes.join('\n').slice(0, 6000);
  }
  if (result.techniques.includes('grip') && !result.powers.kin) warnings.push('«Точный захват» требует психокинетики; проверь лист.');
  if (cost(result, techniques) > 60) warnings.push('Суммарная стоимость превышает пробный бюджет 60 очков.');
  return {state: result, warnings};
}
