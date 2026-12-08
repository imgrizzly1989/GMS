import {routes,phone} from './rates.mjs';
export function quote(input,dest) {
 if(!Object.hasOwn(routes,dest))return null;
 const value=String(input).trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٫,]/,'.');
 if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(value))return null;
 const [kg,decimal='']=value.split('.');const hundredths=Number(kg)*100+Number(decimal.padEnd(2,'0'));
 return hundredths>0?hundredths*routes[dest].rate/100:null;
}
export const types={fr:{bag:'Bagage',parcel:'Colis',effects:'Effets personnels'},ar:{bag:'أمتعة',parcel:'طرد',effects:'أغراض شخصية'}};
export function fmt(n,lang){return new Intl.NumberFormat(lang==='ar'?'ar-MA':'fr-MA',{maximumFractionDigits:2}).format(n)}
export function wa(lang,dest,type,weight){const sum=quote(weight,dest);if(sum===null||!Object.hasOwn(types,lang)||!Object.hasOwn(types[lang],type))return null;
 const w=String(weight).trim(); const t=types[lang][type];const msg=lang==='ar'?`مرحبا GMS، أود إرسال شحنة من المغرب إلى ${routes[dest].city.ar} (${routes[dest].country.ar}). النوع: ${t}. الوزن: ${w} كغ. التقدير: ${fmt(sum,lang)} درهم (${routes[dest].rate} درهما للكيلوغرام). هل يمكن تأكيد تفاصيل الإرسال؟`:`Bonjour GMS, je souhaite envoyer un bagage ou un colis du Maroc à ${routes[dest].city.fr} (${routes[dest].country.fr}). Type : ${t}. Poids : ${w} kg. Estimation : ${fmt(sum,lang)} DH (${routes[dest].rate} DH/kg). Pouvez-vous confirmer les modalités ?`;
 const url=new URL('https://wa.me/'+phone.slice(1));url.searchParams.set('text',msg);return url.href;
}