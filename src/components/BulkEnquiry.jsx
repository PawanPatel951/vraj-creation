import {useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {FaWhatsapp} from 'react-icons/fa';
import {FiX} from 'react-icons/fi';
import {bulkUrl} from '../utils/cartRules';
export default function BulkEnquiry({product,quantity,onClose}){
 const ref=useRef(null);
 useEffect(()=>{const dialog=ref.current;dialog.showModal();return ()=>{if(dialog.open)dialog.close();};},[]);
 return createPortal(<dialog ref={ref} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===ref.current)onClose();}} className="fixed m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#eadbc8] bg-[#fffaf3] p-0 text-[#33251e] shadow-2xl backdrop:bg-black/60" aria-labelledby="bulk-title"><div className="relative p-6 text-center"><button type="button" aria-label="Close enquiry" onClick={onClose} className="absolute right-3 top-3 rounded-full p-2 hover:bg-black/5"><FiX size={22}/></button><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700"><FaWhatsapp size={30}/></div><h2 id="bulk-title" className="text-xl font-bold">Bulk Order Enquiry</h2><p className="mt-3 text-sm">For orders of more than 10 units of a product, please contact our sales team on WhatsApp for pricing, availability and delivery confirmation.</p><div className="my-4 rounded-xl border border-[#eadbc8] bg-white p-3 text-sm"><strong>{product.name}</strong><p>Requested quantity: {quantity}</p></div><a href={bulkUrl(product,quantity)} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16803d] px-4 py-3 font-semibold text-white"><FaWhatsapp/> Chat with Seller on WhatsApp</a><button type="button" onClick={onClose} className="mt-3 text-sm underline">Continue shopping</button></div></dialog>,document.body);
}
