export const BRAND = 'Vraj Creation India';
export const PAGES = {
  '/': ['Handcrafted Home & Wall Decor', 'Discover handcrafted home decor, Indian wall art, table decor, resin art and unique decorative gifts at Vraj Creation India.'],
  '/home-decor': ['Handcrafted Home Decor', 'Explore decorative pieces for your home, including traditional Indian designs and handcrafted accents.'],
  '/wall-decor': ['Indian Wall Decor & Wall Art', 'Explore handcrafted wall decor, metal wall art and traditional Indian decorative accents.'],
  '/table-decor': ['Handcrafted Table Decor', 'Discover decorative showpieces and table accents for your living spaces.'],
  '/resin-art': ['Resin Art', 'Explore the resin art collection from Vraj Creation India.'],
  '/ethnic-home-furnishing': ['Ethnic Home Furnishing', 'Explore ethnic furnishing and traditional Indian decorative pieces for your home.'],
  '/desk-accessories': ['Handcrafted Desk Accessories', 'Discover decorative desk accessories, phone stands and other desk accents.'],
  '/about': ['About Vraj Creation', 'Learn about Vraj Creation India and its collection of decorative products.'],
  '/gallery': ['Handcrafted Decor Gallery', 'Browse the Vraj Creation gallery of decorative designs and handcrafted products.'],
  '/discover': ['Discover Our Collections', 'Explore the home decor and handcrafted product collections at Vraj Creation India.'],
};
export const CATEGORY_KEYS = {'/home-decor':['home decor'], '/wall-decor':['wall decor'], '/table-decor':['table decor'], '/resin-art':['resin art'], '/ethnic-home-furnishing':['ethnic home furnishing','ethnic furnishing'], '/desk-accessories':['desk accessories','desk accessory']};
export const plain = value => String(value ?? '').replace(/\s+/g,' ').trim();
export const slugify = value => plain(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90).replace(/-+$/,'');
export function siteOrigin(value){try{const u=new URL(plain(value));return u.protocol==='https:'&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash?u.origin:'';}catch{return '';}}
export function productPath(p){const sku=plain(p?.sku).toUpperCase();if(!/^[A-Z0-9_-]{1,80}$/.test(sku))return '';return `/product/${encodeURIComponent(sku)}/${slugify(p.slug||p.name)||'item'}`;}
export function imageUrl(value, origin=''){const raw=plain(value);try{if(raw.startsWith('/catalogue/'))return origin?new URL(raw,origin).href:raw;const u=new URL(raw);return u.protocol==='https:'?u.href:'';}catch{return '';}}
export function pageMeta(path, origin){const entry=PAGES[path];return {title:entry?`${entry[0]} | ${BRAND}`:BRAND,description:entry?.[1]||'',url:entry&&origin?origin+path:'',image:origin?origin+'/seo-logo.jpeg':'',noindex:!entry||!origin,type:'website'};}
export function productMeta(p, origin){const path=productPath(p);return {title:plain(p.seoTitle)||`${plain(p.name)} | ${BRAND}`,description:plain(p.seoDescription)||plain(p.description).slice(0,160)||`Explore ${plain(p.name)} at ${BRAND}.`,url:origin&&path?origin+path:'',image:imageUrl(p.image,origin)|| (origin?origin+'/seo-logo.jpeg':''),noindex:!origin||!path,type:'product'};}
export function productSchema(p,origin){const path=productPath(p),image=imageUrl(p.image,origin), price=Number(p.sellingPrice??p.price),stock=Number(p.stock);if(!origin||!path||!plain(p.name)||!image||!Number.isFinite(price)||price<0||p.stock==null||p.stock===''||!Number.isFinite(stock)||stock<0||(p.sellingPrice??p.price)==null||(p.sellingPrice??p.price)==='')return null;return {'@context':'https://schema.org','@type':'Product',name:plain(p.name),description:plain(p.description)||plain(p.name),image:[image],sku:plain(p.sku),offers:{'@type':'Offer',url:origin+path,priceCurrency:'INR',price,availability:stock>0?'https://schema.org/InStock':'https://schema.org/OutOfStock'}};}
export function categoryMatches(p,path){const keys=CATEGORY_KEYS[path];if(!keys)return false;const normalize=v=>plain(v).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return keys.includes(normalize(p.category))||(path!='/home-decor'&&keys.includes(normalize(p.subcategory)));}
