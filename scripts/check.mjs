import fs from 'node:fs';
import assert from 'node:assert/strict';
const config=JSON.parse(fs.readFileSync(new URL('../src/portfolio.json',import.meta.url),'utf8'));
const ids=new Set();let media=0;
assert.match(config.email,/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
for(const p of config.projects){assert(!ids.has(p.id),`Duplicate id ${p.id}`);ids.add(p.id);assert(['client','design','motion','web'].includes(p.group));if(p.enabled===false)continue;if(p.demo){assert(/^https?:\/\//i.test(p.demo)||(/^demos\/[\w.-]+\.html$/.test(p.demo)&&fs.existsSync(new URL('../public/'+p.demo,import.meta.url))),`Invalid demo ${p.demo}`);}assert(p.media.length,`No media: ${p.title}`);if(p.mobilePreview){assert(p.mobilePreview.startsWith('assets/')&&!p.mobilePreview.includes('..')&&fs.existsSync(new URL('../public/'+p.mobilePreview,import.meta.url)),`Invalid mobile screenshot ${p.mobilePreview}`);}for(const m of p.media){for(const path of [m.src,m.poster,m.preview].filter(Boolean)){assert(path.startsWith('assets/')&&!path.includes('..'),`Invalid path: ${path}`);assert(fs.existsSync(new URL('../public/'+path,import.meta.url)),`Missing ${path}`);}assert(['image','video'].includes(m.type));media++;}}
for(const p of config.pricing){assert(Number.isFinite(p.min)&&Number.isFinite(p.max)&&p.min>=0&&p.max>=p.min,`Invalid pricing ${p.title}`);}
console.log(`Configuration valid: ${config.projects.length} projects, ${media} media, ${config.pricing.length} pricing tiers.`);
