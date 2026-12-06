import { fetchCatalogue } from "./catalogueFetch.js";
import products from "../data/products";
const endpoint = import.meta.env.VITE_SHEETS_URL?.trim();
let catalogueRequest;
export async function sheetRequest(action, payload, {fresh=false}={}) {
  if (!endpoint) {
    if (action === "products") return new Response(JSON.stringify({success:true,products:products.map(p=>({...p,_id:p.sku,sellingPrice:p.price,status:"active"}))}),{status:200});
    throw new Error("Google Sheets is not configured. Set VITE_SHEETS_URL before checkout.");
  }
  const url = new URL(endpoint);
  url.searchParams.set("action",action);
  if (action === "products" && payload === undefined) {
    if (fresh || !catalogueRequest) {
      const pending=fetchCatalogue(url.toString());
      catalogueRequest=pending;
      pending.then(()=>{if(catalogueRequest===pending)catalogueRequest=null;},()=>{if(catalogueRequest===pending)catalogueRequest=null;});
    }
    const result=await catalogueRequest;
    return new Response(result.body,{status:result.status,headers:{"Content-Type":"application/json"}});
  }
  return fetch(url.toString(), payload === undefined ? {cache:"no-store"} : {
    method:"POST", headers:{"Content-Type":"text/plain;charset=UTF-8"}, body:JSON.stringify(payload), redirect:"follow"
  });
}
