import fs from 'node:fs/promises';
import path from 'node:path';
import {PAGES,BRAND,plain,siteOrigin,productPath,productMeta,pageMeta,productSchema,categoryMatches,imageUrl} from '../src/utils/seoConfig.js';
const escape = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = value=>JSON.stringify(value).replace(/</g,'\\u003c');
const tag = (attr,k,v)=>`<meta ${attr}="${escape(k)}" content="${escape(v)}">`;
const link = (url,name)=>`<a href="${escape(url)}">${escape(name)}</a>`;
const headings = p=>`<h1>${escape(p.name)}</h1><p>${escape(p.description||'')}</p>`;
const nav = `<nav aria-label="Main navigation">${Object.entries(PAGES).map(([p,[n]])=>link(p,n)).join(' · ')}</nav>`;
const list = products=>`<ul>${products.map(p=>`<li>${link(productPath(p),p.name)}${p.description?` — ${escape(plain(p.description).slice(0,140))}`:''}</li>`).join('')}</ul>`;
const stockKnown = p=>p.stock!==''&&p.stock!=null&&Number.isFinite(Number(p.stock));
function snapshotProduct(p){const img=imageUrl(p.image),raw=p.sellingPrice??p.price,price=Number(raw);return `<main>${nav}<article>${headings(p)}${img?`<img src="${escape(img)}" alt="${escape(p.imageAlt||p.name)}" width="480" height="480" style="max-width:100%;height:auto">`:''}${raw!==''&&raw!=null&&Number.isFinite(price)?`<p>₹${escape(price)}</p>`:''}${stockKnown(p)?`<p>${Number(p.stock)>0?'Available':'Out of stock'}</p>`:''}${p.size?`<p>Size: ${escape(p.size)}</p>`:''}<p>SKU: ${escape(p.sku)}</p></article></main>`;}
function render(template,m,body,schema){const head=[tag('name','description',m.description),tag('name','robots',m.noindex?'noindex, follow':'index, follow, max-image-preview:large'),...Object.entries({title:m.title,description:m.description,url:m.url,image:m.image,type:m.type,site_name:BRAND}).map(([k,v])=>tag('property','og:'+k,v)),...Object.entries({card:'summary_large_image',title:m.title,description:m.description,image:m.image}).map(([k,v])=>tag('name','twitter:'+k,v)),m.url?`<link rel="canonical" href="${escape(m.url)}">`:'',schema?`<script type="application/ld+json" id="vraj-seo-schema">${json(schema)}</script>`:''].join('\n');
 if(!template.includes('<!-- SEO:START -->')||!template.includes('<!-- SEO:END -->'))throw new Error('SEO template markers missing.');
 return template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/,()=>`<!-- SEO:START -->\n<title>${escape(m.title)}</title>\n${head}\n<!-- SEO:END -->`).replace(/<div id="root"><\/div>/,()=>`<div id="root">${body}</div>`);
}
export async function generateSEO({outDir,origin,products}){
 origin=siteOrigin(origin);const template=await fs.readFile(path.join(outDir,'index.html'),'utf8');
 const active=[];const seen=new Set();for(const p of products){const url=productPath(p),sku=plain(p.sku).toUpperCase();if(!url||!plain(p.name)||String(p.status||'active').toLowerCase()!=='active'||seen.has(sku))continue;seen.add(sku);active.push(p);}
 async function writePage(route,html){const file=path.join(outDir,route==='/'?'index.html':route.slice(1)+'/index.html');await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,html);}
 for(const [route,[title,desc]] of Object.entries(PAGES)){
 const selected=['/','/discover'].includes(route)?active:active.filter(p=>categoryMatches(p,route));
 const body=`<main>${nav}<h1>${escape(title)}</h1><p>${escape(desc)}</p>${selected.length?list(selected):''}</main>`;
 const schema=route==='/'&&origin?{'@context':'https://schema.org','@type':'WebSite',name:BRAND,url:origin+'/'}:null;
 await writePage(route,render(template,pageMeta(route,origin),origin?body:"",schema));
 }
 for(const p of active)await writePage(productPath(p),render(template,productMeta(p,origin),snapshotProduct(p),productSchema(p,origin)));
 for(const route of ['/admin','/admin/dashboard','/admin/products','/admin/orders','/admin/spin','/admin/login','/cart','/checkout','/order-success'])await writePage(route,render(template,pageMeta(route,origin),'',null));
 const routes=[...Object.keys(PAGES),...active.map(productPath)];
 if(origin){await fs.writeFile(path.join(outDir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(r=>`  <url><loc>${escape(origin+r)}</loc></url>`).join('\n')}\n</urlset>\n`);await fs.writeFile(path.join(outDir,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);}else{await fs.writeFile(path.join(outDir,'robots.txt'),'User-agent: *\nAllow: /\n');await fs.rm(path.join(outDir,'sitemap.xml'),{force:true});}
 // Use a separate noindex SPA fallback so unknown and newly added product URLs do not receive home-page canonical tags.
 await fs.writeFile(path.join(outDir,'spa.html'),render(template,pageMeta('/unknown',origin),'',null));
 return {pages:routes.length,products:active.length,indexable:!!origin};
}
export async function buildSEO({outDir,siteUrl,endpoint}){
 const origin=siteOrigin(siteUrl);let products=[];
 if(origin){if(!endpoint)throw new Error('Set VITE_SHEETS_URL before generating live product SEO.');const url=new URL(endpoint);url.searchParams.set('action','products');const response=await fetch(url,{signal:AbortSignal.timeout(45000)});if(!response.ok)throw new Error(`Catalogue HTTP ${response.status}`);const data=await response.json();if(data.success!==true||!Array.isArray(data.products))throw new Error('Catalogue API failed: '+(data.message||'Invalid product response'));products=data.products;}
 else console.warn('[SEO] VITE_SITE_URL is missing or invalid; built pages use noindex until the actual HTTPS domain is configured.');
 const result=await generateSEO({outDir,origin,products});console.log('[SEO]',result);
}
