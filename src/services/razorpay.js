import { sheetRequest } from "./sheets";

async function request(action, payload) {
  console.info("[Razorpay] API action:", action);
  const response = await sheetRequest(action, payload);
  console.info("[Razorpay] HTTP status:", response.status);
  let data;
  try { data = await response.json(); }
  catch { throw new Error("Payment server returned an invalid response. Check Apps Script deployment access."); }
  if (!response.ok || data?.success !== true) {
    const message = data?.message || data?.error?.description || "Payment service unavailable.";
    console.error("[Razorpay] Failed action:", action, message);
    throw new Error(message);
  }
  console.info("[Razorpay] API successful:", action);
  return data;
}

function validateInit(init, requireToken = false) {
  if (!/^rzp_(test|live)_/.test(String(init?.key || "")) ||
      !/^order_[A-Za-z0-9]+$/.test(String(init?.orderId || "")) ||
      !Number.isSafeInteger(init?.amount) || init.amount <= 0 ||
      (requireToken && !init.token)) {
    throw new Error("Payment server returned incomplete order details. Contact the store before retrying.");
  }
}

let sdk;
function load() {
  if (window.Razorpay) return Promise.resolve();
  if (!sdk) sdk = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    const timer = setTimeout(() => fail("Payment gateway loading timed out. Check your connection."), 20000);
    function fail(message) { clearTimeout(timer); script.remove(); reject(new Error(message)); }
    script.onload = () => { clearTimeout(timer); if (window.Razorpay) resolve(); else fail("Payment SDK unavailable."); };
    script.onerror = () => fail("Unable to load payment gateway. Check browser restrictions or your connection.");
    document.head.append(script);
  }).catch(error => { sdk = null; throw error; });
  return sdk;
}

const storageKey = "vraj_pending_payment";
function saved() {
  try { return JSON.parse(sessionStorage.getItem(storageKey) || "null"); }
  catch { return null; }
}
export function hasPendingPayment() { return Boolean(saved()); }
export async function recoverPendingPayment() {
  const pending = saved();
  if (!pending) return null;
  const result = await request("razorpayStatus", pending);
  if (result.order?.orderNumber) {
    sessionStorage.setItem("vraj_order", JSON.stringify(result.order));
    sessionStorage.removeItem(storageKey);
  }
  return result;
}

async function fingerprint(payload) {
  if (!globalThis.crypto?.subtle) throw new Error("Online payment needs a secure HTTPS website or localhost.");
  const c = payload.customer;
  const raw = JSON.stringify([c.fullName,c.mobile,c.email,c.address,c.city,c.state,c.pincode,payload.items.map(x=>[x.sku,x.quantity]).sort(),payload.couponCode||"",Math.round(payload.finalAmount*100)]);
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(hash), x=>x.toString(16).padStart(2,"0")).join("");
}

export async function payWithRazorpay(payload) {
  const fp = await fingerprint(payload);
  let pending = saved(), init;
  if (pending) {
    const recovered = await recoverPendingPayment();
    if (recovered?.order?.orderNumber) return recovered;
    if (!recovered?.canResume) throw new Error("Previous payment is still processing. Check status before paying again.");
    if (pending.fingerprint !== fp) throw new Error("Restore the original delivery details, cart and amount to resume the pending checkout, or contact the store.");
    init = recovered;
    validateInit(init);
    if (init.orderId !== pending.orderId) throw new Error("Payment session mismatch. Contact the store.");
    await load();
  } else {
    await load();
    init = await request("razorpayCreate", payload);
    validateInit(init, true);
    pending = {orderId:init.orderId, token:init.token, fingerprint:fp};
    sessionStorage.setItem(storageKey, JSON.stringify(pending));
  }
  if (init.amount !== Math.round(payload.finalAmount * 100)) throw new Error("Server total differs from the displayed total. Do not pay; contact the store to resolve this checkout.");
  return openCheckout(init, pending, payload.customer);
}

// Resume the original server-owned order, even after page reload.
export async function retryPendingPayment() {
  const pending = saved();
  if (!pending) throw new Error("No pending payment found.");
  const init = await recoverPendingPayment();
  if (init?.order?.orderNumber) return init;
  if (init?.canResume !== true) throw new Error("Previous payment is awaiting confirmation or needs review. Do not pay again. Check payment status shortly or contact the store.");
  validateInit(init);
  if (init.orderId !== pending.orderId || !init.checkout?.customer || !Array.isArray(init.checkout?.items) || Math.round(init.checkout.finalAmount*100)!==init.amount) throw new Error("Original checkout details unavailable. Contact the store.");
  const c = init.checkout.customer;
  const items = init.checkout.items.map(x => `${x.name} × ${x.quantity}`).join("\n");
  if (!window.confirm(`Resume original order?\n${items}\nTotal: ₹${(init.amount/100).toFixed(2)}\nDeliver to: ${c.fullName}, ${c.address}, ${c.city}, ${c.state}, ${c.pincode}\nYour current cart will be cleared after successful payment.`)) return null;
  await load();
  return openCheckout(init, pending, c);
}

function openCheckout(init, pending, customer) {
  return new Promise((resolve, reject) => {
    let handling = false;
    const checkout = new window.Razorpay({
      key:init.key, order_id:init.orderId, amount:init.amount, currency:"INR",
      name:"Vraj Creation", description:"Online order",
      prefill:{name:customer.fullName,email:customer.email,contact:customer.mobile},
      theme:{color:"#8f3424"},
      handler:async result => {
        handling = true;
        try {
          const verified = await request("razorpayVerify", {...pending, ...result});
          if (!verified.order?.orderNumber) throw new Error("Order confirmation not received.");
          sessionStorage.setItem("vraj_order",JSON.stringify(verified.order));
          sessionStorage.removeItem(storageKey);
          resolve(verified);
        } catch(e) { reject(new Error("Payment confirmation pending. Do not pay again. Check previous online payment. " + e.message)); }
      },
      modal:{ondismiss:()=>{if(!handling)reject(new Error("Payment window closed. Resume the same checkout or check payment status."));}}
    });
    checkout.on("payment.failed", response => {
      console.warn("[Razorpay] Payment failed:", response?.error?.code || "Payment failed");
      // Razorpay may allow another attempt inside the same checkout window.
      // Keep the pending order until server verification or recovery.
    });
    checkout.open();
  });
}
