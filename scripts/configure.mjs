import { readFileSync, writeFileSync } from 'node:fs';
const path=new URL('../frontend/config.js',import.meta.url);
const url=process.env.SUPABASE_URL||'';
const key=process.env.SUPABASE_PUBLISHABLE_KEY||'';
if(!url&&!key){console.log('Using repository frontend configuration.'); process.exit(0);}
if(!url||!key)throw Error('Provide both SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.');
const parsed=new URL(url); if(parsed.protocol!=='https:'||!parsed.hostname.endsWith('.supabase.co'))throw Error('Invalid Supabase URL');
if(!key.startsWith('sb_publishable_')){
  const payload=JSON.parse(Buffer.from(key.split('.')[1]||'','base64url').toString('utf8'));
  if(payload.role!=='anon')throw Error('Only publishable or anon keys may be used in public Pages');
}
writeFileSync(path,`window.BMW_CONFIG = ${JSON.stringify({supabaseUrl:parsed.origin,supabaseKey:key})};\n`);
