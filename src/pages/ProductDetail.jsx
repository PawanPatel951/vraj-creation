import {Link,useParams} from 'react-router-dom';
import {useProducts} from '../context/ProductContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import AddToCartButton from '../components/AddToCartButton';
import CatalogueImage from '../components/CatalogueImage';
import {imageUrl} from '../utils/seoConfig';
export default function ProductDetail(){
 const {sku}=useParams();const {getProductBySKU,loading,error,refreshProducts}=useProducts();const p=getProductBySKU(sku);
 const price=Number(p?.sellingPrice??p?.price);const image=imageUrl(p?.image);
 return <><Header/><main className="mx-auto min-h-[65vh] max-w-6xl px-5 py-12 sm:py-20"><nav aria-label="Breadcrumb" className="mb-8 text-sm"><Link to="/" className="underline">Home</Link> / <Link to="/discover" className="underline">Collections</Link>{p&&<> / {p.name}</>}</nav>
 {loading&&!p?<p role="status">Loading product…</p>:error&&!p?<div role="alert">Unable to load this product. <button type="button" className="underline" onClick={()=>refreshProducts(true)}>Retry</button></div>:!p||p.status==='inactive'?<><h1 className="text-3xl font-bold">Product unavailable</h1><Link to="/discover" className="mt-4 inline-block underline">Explore other products</Link></>:<div className="grid gap-10 md:grid-cols-2"><div className="overflow-hidden rounded-2xl bg-white dark:bg-[#211914]"><CatalogueImage src={image} alt={p.imageAlt||p.name} className="aspect-square w-full object-contain" fallbackClassName="flex aspect-square w-full items-center justify-center bg-[#efe8dc] dark:bg-[#14100e]" loading="eager"/></div><div className="space-y-5"><p className="text-sm uppercase tracking-widest text-[#8f3424] dark:text-[#d39a72]">{p.category}</p><h1 className="text-3xl font-bold sm:text-4xl">{p.name}</h1>{Number.isFinite(price)&&p.sellingPrice!=null&&<p className="text-2xl font-bold">₹{price.toLocaleString('en-IN')}</p>}<p className="leading-7">{p.description}</p>{p.size&&<p><strong>Size:</strong> {p.size}</p>}<p className="text-sm">SKU: {p.sku}</p><AddToCartButton product={p}/><Link to="/discover" className="inline-block text-sm underline">Explore more products</Link></div></div>}
 </main><Footer/></>;
}
