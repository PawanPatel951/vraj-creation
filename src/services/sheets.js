import products from "../data/products";
const endpoint = import.meta.env.VITE_SHEETS_URL?.trim();
export async function sheetRequest(action, payload) {
  if (!endpoint) {
    if (action === "products") return new Response(JSON.stringify({success:true,products:products.map(p=>({...p,_id:p.sku,sellingPrice:p.price,status:"active"}))}),{status:200});
    throw new Error("Google Sheets is not configured. Set VITE_SHEETS_URL before checkout.");
  }
  const url = new URL(endpoint);
  url.searchParams.set("action",action);
  return fetch(url.toString(), payload === undefined ? {cache:"no-store"} : {
    method:"POST", headers:{"Content-Type":"text/plain;charset=UTF-8"}, body:JSON.stringify(payload), redirect:"follow"
  });
}
