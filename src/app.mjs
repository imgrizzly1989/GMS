import {quote,wa,fmt} from './quote.mjs';
const $=s=>document.querySelector(s), lang=document.documentElement.lang, ar=lang==='ar';
const weight=$('#weight'),form=$('#estimate'),result=$('#amount'),send=$('#request'),err=$('#error');
function update(){const url=wa(lang,$('#destination').value,$('#kind').value,weight.value),valid=!!url;
 result.textContent=valid?fmt(quote(weight.value,$('#destination').value),lang):'—'; err.hidden=valid;weight.setAttribute('aria-invalid',String(!valid));
 if(valid){send.href=url;send.removeAttribute('aria-disabled')}else{send.removeAttribute('href');send.setAttribute('aria-disabled','true')}
 document.querySelectorAll('[data-kg]').forEach(b=>b.setAttribute('aria-pressed',String(quote(b.dataset.kg,$('#destination').value)===quote(weight.value,$('#destination').value))));return valid;
}
// The fragment selects a route without creating another indexable calculator URL.
const routeHint = location.hash.slice(1);
if (['dakar', 'nouakchott'].includes(routeHint)) $('#destination').value = routeHint;
form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('submit',e=>{e.preventDefault();if(update())send.click();else weight.focus()});
send.addEventListener('click',e=>{if(!update()){e.preventDefault();weight.focus()}});
for(const b of document.querySelectorAll('[data-kg]'))b.onclick=()=>{weight.value=b.dataset.kg;update()};update();
const nav=$('#navlist'),toggle=$('#menubtn');if(toggle){toggle.hidden=false;
function menu(open){toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true');nav.onclick=()=>menu(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){menu(false);toggle.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)});} 
const places=[...document.querySelectorAll('[data-place]')];function select(id){places.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===id)));document.querySelectorAll('[data-info]').forEach(el=>el.hidden=el.dataset.info!==id)}places.forEach(b=>b.onclick=()=>select(b.dataset.place));select('dakar');
// Keep a customer's draft on this device only while switching page language.
const other=$('#language');other?.addEventListener('click',()=>{try{sessionStorage.setItem('gms-language-draft',JSON.stringify([weight.value,$('#kind').value,location.hash,$('#destination').value]))}catch{}});
try{const stored=sessionStorage.getItem('gms-language-draft');sessionStorage.removeItem('gms-language-draft');if(stored){const [w,k,h,d='dakar']=JSON.parse(stored);if(quote(w,d)!==null&&['bag','parcel','effects'].includes(k)){weight.value=w;$('#kind').value=k;$('#destination').value=d;update()}if(['#tarifs','#contact','#destinations','#etapes','#services','#faq'].includes(h))location.hash=h}}catch{}
