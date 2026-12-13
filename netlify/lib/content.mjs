import {contentSeed} from './content-seed.mjs';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const fail=()=>{throw Error('بيانات المحتوى غير صالحة. تحقق من الحقول والروابط والأقسام.');};
const safeUrl=(v,anchor=false)=>v===''||(anchor&&/^#[a-zA-Z0-9_-]+$/.test(v))||(/^\/(?:media|uploads|assets|src\/assets)\/[A-Za-z0-9_./%\-]+$/.test(v)&&!v.includes('..'))||(/^https:\/\/[^\s<>"\\]+$/i.test(v)&&(()=>{try{const u=new URL(v);return !!u.hostname&&!u.username&&!u.password}catch{return false}})());
const extra={id:'',titleAr:'',titleEn:'',bodyAr:'',bodyEn:'',image:'',visible:true};
const category={id:'',nameAr:'',nameEn:'',group:'food',complianceNotice:{ar:'',en:''}};
const validId=v=>/^[a-zA-Z0-9_-]{1,80}$/.test(v);
function validate(v,t,key=''){
 if(Array.isArray(t)){
  if(!Array.isArray(v)||v.length>100||(key==='heroSlides'&&v.length<1)||(key==='categories'&&v.length<1))fail();
  const item=key==='extraSections'?extra:key==='categories'?category:t[0];if(item===undefined&&v.length)fail();
  const out=v.map(x=>validate(x,item,key==='categories'?'categoryItem':'entry'));
  const ids=out.filter(x=>x&&typeof x==='object'&&'id'in x).map(x=>x.id);if(new Set(ids).size!==ids.length)fail();return out;
 }
 if(t&&typeof t==='object'){
  if(!v||typeof v!=='object'||Array.isArray(v))fail();const out={};
  for(const k of Object.keys(t)){if(k==='complianceNotice'&&key==='categoryItem'&&!own(v,k))continue;if(!own(v,k))fail();out[k]=validate(v[k],t[k],k)}
  if(key==='categoryItem'&&(!out.nameAr.trim()||!out.nameEn.trim()||!['food','beverages','desserts','services'].includes(out.group)))fail();
  return out;
 }
 if(typeof v!==typeof t)fail();
 if(typeof v==='string'){
  if(v.length>4000||v.includes('\u0000'))fail();
  if(key==='id'&&!validId(v))fail();
  if(/^(src|image|heroPoster|.*Poster|image\d+|ambient|reel[12]|menuPdfUrl|googleMapsUrl|instagram|facebook|tiktok|snapchat|href)$/.test(key)&&!safeUrl(v,key==='href'))fail();
  if(key==='aspectClass'&&!['aspect-[16/9]','aspect-[16/10]','aspect-[4/3]','aspect-[3/2]','aspect-square','aspect-[5/4]','aspect-[4/5]','aspect-[1/1]','aspect-[3/4]'].includes(v))fail();
  if(key==='category'&&!['buffet','coffee','juices','desserts','seating','hotel'].includes(v))fail();
  if(['phone','whatsapp'].includes(key)&&!/^[+\d\s()\-]*$/.test(v))fail();
  if(key==='ga4MeasurementId'&&v&&!/^G-[A-Z0-9]+$/.test(v))fail();if(key==='metaPixelId'&&v&&!/^\d+$/.test(v))fail();
 }
 return v;
}
export function validateContent(v){if(JSON.stringify(v).length>450000)fail();return validate(v,contentSeed);}
export async function getContent(db){return await db.get('site/content-v2',{type:'json'})||contentSeed;}
