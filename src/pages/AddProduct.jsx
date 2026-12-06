import { productPath, productMeta, slugify } from "../utils/seoConfig";
import { useEffect, useRef, useState } from 'react';
import { FiX, FiImage, FiUpload, FiSave, FiPackage } from 'react-icons/fi';
import catalogueImages from './catalogueImages.json';

const categories = ['home decor','wall decor','table decor','resin art','ethnic furnishing','desk accessories'];
const units = ['cm','inch','mm','ft'];
const parseSize = (size='') => {
  const match = String(size).trim().match(/^(\d+(?:\.\d+)?)(?:\s*[×xX*]\s*(\d+(?:\.\d+)?))?(?:\s*[×xX*]\s*(\d+(?:\.\d+)?))?\s*(cm|inch|mm|ft)$/i);
  return match ? [match[1],match[2]||'',match[3]||'',match[4].toLowerCase()] : ['','','','cm'];
};

// Controlled modal for the Google Sheets admin. Parent owns the authenticated request.
export default function AddProduct({ product, create = true, onChange, onSave, onClose, busy = false, error = '' }) {
  const dialog = useRef(null);
  const fileInput = useRef(null);
  const [localPreview,setLocalPreview] = useState('');
  const [fileName,setFileName] = useState('');
  const [selectedFile,setSelectedFile] = useState(null);
  const [imageError,setImageError] = useState(false);
  const [validation,setValidation] = useState('');
  const [dimensions,setDimensions] = useState(() => parseSize(product.size));
  const preview = localPreview || String(product.image || '').trim();
  const validImage = /^(https:\/\/[^\s]+|\/catalogue\/[^\s]+)$/i.test(String(product.image || '').trim());

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = old; if(el?.open) el.close(); };
  }, []);
  useEffect(() => () => { if(localPreview) URL.revokeObjectURL(localPreview); }, [localPreview]);
  useEffect(() => setImageError(false), [preview]);

  function change(key,value) {
    setValidation('');
    if(key==='sku') value=value.toUpperCase().replace(/\s+/g,'-').replace(/[^A-Z0-9_-]/g,'').slice(0,80);
    if(key==='slug') value=value.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'').slice(0,90);
    if(key==='hsnCode') value=value.replace(/\D/g,'').slice(0,8);
    onChange({...product,[key]:value});
  }
  function clearFile(){setSelectedFile(null);setLocalPreview('');setFileName('');if(fileInput.current)fileInput.current.value='';}
  function changeImage(value){clearFile();change('image',value);}
  function selectFile(e){
    const file=e.target.files?.[0]; if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){setValidation('Choose a JPG, PNG or WEBP file under 5 MB.');e.target.value='';return;}
    setSelectedFile(file);setLocalPreview(URL.createObjectURL(file));setFileName(file.name);setValidation('');
  }
  function dimensionChange(i,value){
    const next=[...dimensions];next[i]=value;setDimensions(next);
    change('size',next.slice(0,3).filter(v=>v!=='').join(' × ')+(next.slice(0,3).some(v=>v!=='')?' '+next[3]:''));
  }
  function submit(e){
    e.preventDefault(); if(busy)return;
    if(!selectedFile&&!validImage){setValidation('Enter a public HTTPS image URL or /catalogue/ image path.');return;}
    if(product.slug&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)){setValidation('Use a lowercase SEO slug with letters, numbers and single hyphens.');return;}
    if(product.hsnCode && ![4,6,8].includes(String(product.hsnCode).length)){setValidation('HSN code must contain 4, 6 or 8 digits.');return;}
    if(!String(product.name||'').trim()||!String(product.sku||'').trim()||!String(product.category||'').trim()){setValidation('Name, SKU and category are required.');return;}
    onSave(e, selectedFile);
  }
  const field=(key,label,options={})=><label key={key}>{label}<input name={key} value={product[key]??''} onChange={e=>change(key,e.target.value)} {...options}/></label>;
  const allCategories=[...new Set([...categories,product.category].filter(Boolean))];

  return <dialog ref={dialog} className="sa-product-dialog" aria-labelledby="sa-product-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}} onClick={e=>{if(e.target===dialog.current&&!busy)onClose();}}>
    <div className="sa-modal-inner">
      <header className="sa-modal-header"><div className="sa-modal-title"><span className="sa-modal-icon"><FiPackage/></span><div><h2 id="sa-product-title">{create?'Add Product':'Edit Product'}</h2><p>Manage catalogue, images, pricing and inventory</p></div></div><button type="button" className="secondary" aria-label="Close popup" disabled={busy} onClick={onClose}><FiX size={22}/></button></header>
      <form className="sa-modal-form" onSubmit={submit}>
        <div className="sa-modal-body">
          {(validation||error)&&<p role="alert" className="sa-error">{validation||error}</p>}
          <fieldset disabled={busy}>
          <section className="sa-modal-section"><h3>Product Image</h3><div className="sa-modal-image-grid">
            <div className="sa-modal-preview">{preview&&!imageError&&(localPreview||validImage)?<img src={preview} alt={product.name||'Product preview'} onError={()=>setImageError(true)}/>:<div><FiImage size={36}/><p>{imageError?'Image could not load':'Image preview'}</p></div>}{preview&&<button className="sa-image-remove" type="button" aria-label="Remove image" onClick={()=>changeImage('')}><FiX/></button>}</div>
            <div className="sa-modal-image-fields"><label>Image URL / Path *<input type="text" value={product.image||''} onChange={e=>changeImage(e.target.value)} placeholder="https://example.com/product.webp" required={!localPreview}/></label><label>Choose existing store image<select value={catalogueImages.includes(product.image)?product.image:''} onChange={e=>{if(e.target.value)changeImage(e.target.value);}}><option value="">Select from catalogue</option>{catalogueImages.map(x=><option key={x} value={x}>{x.split('/').pop()}</option>)}</select></label><label className="sa-upload-label"><FiUpload size={22}/> Choose image file<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectFile}/><small>JPG, PNG, WEBP · up to 5 MB. Uploaded on save.</small></label>{fileName&&<div className="sa-file-note">{fileName} <button type="button" className="secondary" onClick={clearFile}>Cancel file</button></div>}</div>
          </div></section>
          <section className="sa-modal-section"><h3>Basic Information</h3><div className="sa-modal-grid">{field('sku','SKU *',{required:true,readOnly:!create,placeholder:'VRJ-1001'})}{field('name','Product Name *',{required:true})}{field('hsnCode','HSN Code',{inputMode:'numeric',maxLength:8})}<label>Category *<select value={product.category||''} onChange={e=>change('category',e.target.value)} required><option value="">Select category</option>{allCategories.map(c=><option key={c}>{c}</option>)}</select></label>{field('subcategory','Subcategory')}</div></section>
          <section className="sa-modal-section"><h3>Product Dimensions</h3><div className="sa-modal-grid sa-dimensions">{['Length','Breadth','Height'].map((label,i)=><label key={label}>{label}<input type="number" min="0" step="any" value={dimensions[i]} onChange={e=>dimensionChange(i,e.target.value)}/></label>)}<label>Unit<select value={dimensions[3]} onChange={e=>dimensionChange(3,e.target.value)}>{units.map(u=><option key={u}>{u}</option>)}</select></label></div>{field('size','Size / display text',{placeholder:'10 × 5 × 2 cm'})}</section>
          <section className="sa-modal-section"><h3>Price & Inventory</h3><div className="sa-modal-grid sa-price-grid">{[['sellingPrice','Selling Price (₹) *'],['stock','Stock *'],['minimumStock','Minimum Stock'],['weightGrams','Weight (grams)']].map(([k,l])=>field(k,l,{type:'number',min:0,step:k==='sellingPrice'?'0.01':'1',required:['sellingPrice','stock'].includes(k)}))}</div></section>
          <section className="sa-modal-section"><h3>Additional Information</h3><div className="sa-modal-grid"><label>Status<select value={product.status||'active'} onChange={e=>change('status',e.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option></select></label><label className="sa-modal-wide">Description<textarea rows={4} value={product.description||''} onChange={e=>change('description',e.target.value)}/></label></div></section>
          <section className="sa-modal-section"><h3>Search Engine Optimization (SEO)</h3><p>Optional fields. Blank values use your product name and description automatically.</p><div className="sa-modal-grid">{field('seoTitle','SEO title',{maxLength:120,placeholder:'Product name | Vraj Creation India'})}{field('slug','URL slug',{maxLength:90,placeholder:'handcrafted-elephant-stand'})}{field('imageAlt','Image ALT text',{maxLength:250,placeholder:'Describe the actual product photo'})}<label className="sa-modal-wide">Meta description<textarea rows={3} maxLength={320} value={product.seoDescription||''} onChange={e=>change('seoDescription',e.target.value)}/></label></div><button type="button" className="secondary" onClick={()=>onChange({...product,seoTitle:`${product.name||'Product'} | Vraj Creation India`.slice(0,120),seoDescription:String(product.description||`Explore ${product.name||'this product'} at Vraj Creation India.`).slice(0,160),slug:slugify(product.name),imageAlt:String(product.name||'').slice(0,250)})}>Generate SEO from product</button><div className="mt-4 rounded-xl border border-current/20 p-3"><small>Search preview (illustrative)</small><p className="break-all text-sm opacity-70">{productPath(product)||'/product/…'}</p><strong className="text-[#537cc5]">{productMeta(product,'').title}</strong><p>{productMeta(product,'').description}</p></div></section>
          </fieldset>
        </div>
        <footer className="sa-modal-footer"><small>* Required fields</small><div><button type="button" className="secondary" disabled={busy} onClick={onClose}>Cancel</button><button type="submit" disabled={busy}><FiSave/>{busy?'Uploading / saving…':create?'Create Product':'Update Product'}</button></div></footer>
      </form>
    </div>
  </dialog>;
}
