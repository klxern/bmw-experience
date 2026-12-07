import {readFileSync,existsSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
const data=JSON.parse(readFileSync('frontend/catalog.json','utf8'));
assert.ok(data.models.length>=44);assert.equal(data.milestones.length,7);
assert.equal(new Set(data.models.map(m=>m.slug)).size,data.models.length);
for(const m of data.models){assert.ok(existsSync(`frontend/assets/photos/${m.image}`));assert.match(m.photo_source,/^https:\/\/commons\.wikimedia\.org\//);assert.ok(m.description.length>20);}
for(const file of ['frontend/app.js','frontend/config.js','scripts/configure.mjs','scripts/server.mjs'])execFileSync(process.execPath,['--check',file]);
const migration=readFileSync('supabase/migrations/202612070001_bmw_catalog.sql','utf8');assert.match(migration,/enable row level security/);assert.match(migration,/grant select/);
const seed=readFileSync('supabase/migrations/202612070002_seed.sql','utf8')+readFileSync('supabase/migrations/202612070003_expand_catalog.sql','utf8');for(const m of data.models)assert.ok(seed.includes(m.slug));
const {LANGUAGES,validateLocales}=await import('../frontend/i18n.js');validateLocales();assert.equal(Object.keys(LANGUAGES).length,12);
console.log('Verified model catalog, images, app syntax, row-level security and database seed.');
