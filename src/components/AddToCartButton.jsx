import {useState} from 'react';
import {FiShoppingBag,FiCheck} from 'react-icons/fi';
import {useCart} from '../context/CartContext';
import {MAX_QUANTITY,skuOf} from '../utils/cartRules';
export default function AddToCartButton({product}){
 const {addToCart,isInCart,requestBulk,cartItems}=useCart();
 const [quantity,setQuantity]=useState('1'),[added,setAdded]=useState(false);
 const existing=cartItems.find(x=>x.sku===skuOf(product))?.quantity||0;
 function change(value){const n=Number(value);if(Number.isInteger(n)&&n>MAX_QUANTITY){requestBulk(product,n+existing);setQuantity(String(MAX_QUANTITY));}else setQuantity(value);}
 function add(){const result=addToCart(product,Number(quantity));if(!result.success){if(!result.bulk)alert(result.message);return;}setAdded(true);setTimeout(()=>setAdded(false),1500);}
 return <div className="w-full space-y-2"><label className="flex items-center justify-between gap-2 text-sm">Bulk purchase / Qty <input aria-label="Purchase quantity" type="number" min="1" max={MAX_QUANTITY+1} step="1" value={quantity} onChange={e=>change(e.target.value)} className="w-20 rounded-lg border p-2 text-center text-gray-900 bg-white"/></label><button type="button" onClick={()=>requestBulk(product,Math.max(11,existing+Number(quantity)||11))} className="text-xs underline text-green-700 dark:text-green-400">Need more than 10? Contact seller</button><button type="button" onClick={add} className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm ${added||isInCart(skuOf(product))?'bg-green-600':'bg-[#8f3424] hover:bg-[#76291d]'} text-white`}>{added?<FiCheck/>:<FiShoppingBag/>}{added?'Added':isInCart(skuOf(product))?'Add More':'Add to Cart'}</button></div>;
}
