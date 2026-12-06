import {useEffect} from 'react';
import {useLocation,useMatch} from 'react-router-dom';
import {useProducts} from '../context/ProductContext';
import {siteOrigin,pageMeta,productMeta,productSchema} from '../utils/seoConfig';
const origin=siteOrigin(import.meta.env.VITE_SITE_URL);
function meta(attr,key,value){let node=document.head.querySelector(`meta[${attr}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(attr,key);document.head.append(node);}node.content=value||'';}
export default function SEO(){
 const {pathname}=useLocation();const match=useMatch('/product/:sku/:slug?');const {getProductBySKU,loading,error}=useProducts();const product=match?getProductBySKU(match.params.sku):null;
 useEffect(()=>{
   // Preserve the build-time snapshot while the live product request is in flight.
   if(match&&loading&&!product)return;
   const m=product&&product.status!=='inactive'?productMeta(product,origin):pageMeta(pathname.replace(/\/$/,'')||'/',origin);
   if(match&&error)m.noindex=true;
   document.title=m.title;meta('name','description',m.description);meta('name','robots',m.noindex?'noindex, follow':'index, follow, max-image-preview:large');
   for(const [k,v] of Object.entries({title:m.title,description:m.description,url:m.url,image:m.image,type:m.type,site_name:'Vraj Creation India'}))meta('property','og:'+k,v);
   for(const [k,v] of Object.entries({card:'summary_large_image',title:m.title,description:m.description,image:m.image}))meta('name','twitter:'+k,v);
   let canonical=document.head.querySelector('link[rel="canonical"]');if(m.url){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=m.url;}else canonical?.remove();
   document.getElementById('vraj-seo-schema')?.remove();
   const schema=product&&!error&&product.status!=='inactive'?productSchema(product,origin):pathname==='/'&&origin?{'@context':'https://schema.org','@type':'WebSite',name:'Vraj Creation India',url:origin+'/'}:null;
   if(schema){const el=document.createElement('script');el.id='vraj-seo-schema';el.type='application/ld+json';el.textContent=JSON.stringify(schema);document.head.append(el);}
 },[pathname,match?.params.sku,product,loading,error]);
 return null;
}
