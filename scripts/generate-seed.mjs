import { readFileSync, writeFileSync } from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../frontend/catalog.json',import.meta.url),'utf8'));
const literal=v=>typeof v==='number'?String(v):`'${String(v).replace(/'/g,"''")}'`;
const render=(table,rows,key)=>{
  const fields=Object.keys(rows[0]);
  return `insert into public.${table} (${fields.join(', ')}) values\n${rows.map(row=>`(${fields.map(k=>literal(row[k])).join(', ')})`).join(',\n')}\non conflict (${key}) do update set ${fields.filter(k=>k!==key).map(k=>`${k}=excluded.${k}`).join(', ')};\n`;
};
writeFileSync(new URL('../supabase/migrations/202612070002_seed.sql',import.meta.url),`-- Generated seed catalog.\n${render('bmw_models',data.models,'slug')}\n${render('bmw_milestones',data.milestones,'year')}`);
