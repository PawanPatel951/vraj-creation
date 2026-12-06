import {sheetRequest} from './sheets';
async function call(action,payload){const r=await sheetRequest(action,payload);const x=await r.json();if(!r.ok||!x.success)throw new Error(x.message||'Spin request failed');return x;}
export const startSpinSession=({name,mobile})=>call('spinStart',{name,mobile});
export const spinCoupon=sessionId=>call('spinPlay',{sessionId});
export const validateCoupon=({code,mobile})=>call('spinValidate',{code,mobile});
export const spinAPI={start:startSpinSession,spin:spinCoupon};
export const spinCampaignAPI={get:()=>call('spinCampaign')};
