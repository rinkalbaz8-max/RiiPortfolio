import fs from 'node:fs';
const configPath=new URL('../src/portfolio.json',import.meta.url);
const old=fs.readFileSync(configPath,'utf8');const config=JSON.parse(old);
const media=JSON.parse(fs.readFileSync(new URL('./v5-media.json',import.meta.url),'utf8'));
const exists=p=>fs.existsSync(new URL('../public/'+p,import.meta.url));
let changed=0;
for(const p of config.projects){const mobile=media.mobile[p.id];if(mobile&&exists(mobile)&&!p.mobilePreview){p.mobilePreview=mobile;changed++;}for(const m of p.media){const fields=media.screening[m.src];if(fields&&exists(fields.preview)&&!m.preview){Object.assign(m,fields);changed++;}}}
if(changed){const backup=new URL('../src/portfolio.pre-v5.json',import.meta.url);if(!fs.existsSync(backup))fs.writeFileSync(backup,old);fs.writeFileSync(configPath,JSON.stringify(config,null,2)+'\n');console.log(`Added ${changed} preview metadata entries. Existing projects and prices preserved.`);}else console.log('V5 preview metadata is already present, or no matching media were found.');
