import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {useProducts} from './ProductContext';
import BulkEnquiry from '../components/BulkEnquiry';
import {MAX_QUANTITY,normalizeCart,skuOf,priceOf,cartItem} from '../utils/cartRules';
const CartContext=createContext(null), KEY='vraj_creation_cart';
export function CartProvider({children}) {
 const {products,loading}=useProducts();
 const [cartItems,setCartItems]=useState(()=>{try{return normalizeCart(JSON.parse(localStorage.getItem(KEY)||'[]'));}catch{return [];}});
 const current=useRef(cartItems);
 const [enquiry,setEnquiry]=useState(null);
 function commit(next){current.current=next;setCartItems(next);}
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(cartItems));}catch{}},[cartItems]);
 useEffect(()=>{if(loading||!products?.length)return;const next=current.current.map(item=>{const p=products.find(x=>skuOf(x)===item.sku);return p&&priceOf(p)!==null?cartItem(p,item.quantity):item;});if(JSON.stringify(next)!==JSON.stringify(current.current))commit(next);},[products,loading]);
 function requestBulk(product,quantity){setEnquiry({product,quantity});}
 function addToCart(product,requestedQuantity=1){const sku=skuOf(product),q=Number(requestedQuantity);if(!sku||priceOf(product)===null||String(product.status||'active').toLowerCase()!=='active')return {success:false,message:'Product is unavailable.'};if(!Number.isInteger(q)||q<1)return {success:false,message:'Enter a valid whole quantity.'};const old=current.current.find(x=>x.sku===sku),total=(old?.quantity||0)+q;if(total>MAX_QUANTITY){requestBulk(product,total);return {success:false,bulk:true};}const item=cartItem(product,total);commit(old?current.current.map(x=>x.sku===sku?item:x):[...current.current,item]);return {success:true};}
 function removeFromCart(sku){commit(current.current.filter(x=>x.sku!==skuOf({sku})));}
 function updateQuantity(sku,quantity){const item=current.current.find(x=>x.sku===skuOf({sku})),q=Number(quantity);if(!item||!Number.isInteger(q))return;if(q<=0){removeFromCart(sku);return;}if(q>MAX_QUANTITY){requestBulk(item,q);return;}commit(current.current.map(x=>x.sku===item.sku?{...x,quantity:q}:x));}
 function step(sku,d){const item=current.current.find(x=>x.sku===skuOf({sku}));if(item)updateQuantity(sku,item.quantity+d);}
 const value={cartItems,addToCart,removeFromCart,updateQuantity,increaseQuantity:sku=>step(sku,1),decreaseQuantity:sku=>step(sku,-1),clearCart:()=>commit([]),isInCart:sku=>cartItems.some(x=>x.sku===skuOf({sku})),totalItems:cartItems.reduce((n,x)=>n+x.quantity,0),subtotal:cartItems.reduce((n,x)=>n+x.price*x.quantity,0),formatPrice:n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n)||0),requestBulk};
 return <CartContext.Provider value={value}>{children}{enquiry&&<BulkEnquiry {...enquiry} onClose={()=>setEnquiry(null)}/>}</CartContext.Provider>;
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error('useCart must be used inside CartProvider');return value;}
