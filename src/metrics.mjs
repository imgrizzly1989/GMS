const id=document.querySelector('script[data-id]').dataset.id;
const panel=document.querySelector('#analytics-panel');
const pref='gms-audience';
let enabled=false;
function consent(value){try{localStorage.setItem(pref,value)}catch{}}
function activate(){
 if(enabled || navigator.globalPrivacyControl)return;
 enabled=true;
 window.dataLayer=window.dataLayer||[];
 function tag(){window.dataLayer.push(arguments)}
 const canonical=document.querySelector('[rel=canonical]').href;
 tag('js',new Date());
 tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:canonical,page_referrer:document.referrer?new URL(document.referrer).origin:''});
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script);
 const track=(event,fields={})=>{if(enabled)tag('event',event,{...fields,page_location:canonical,language:document.documentElement.lang})};
 track('page_view');
 const select=document.querySelector('#destination');
 let used=false;
 const calculation=()=>{if(!used && document.querySelector('#weight')?.getAttribute('aria-invalid')==='false'){used=true;track('calculator_use',{destination:select.value})}};
 document.addEventListener('change',e=>{if(e.target===select)track('destination_select',{destination:select.value});if(e.target.closest('#estimate'))calculation()});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a'),place=e.target.closest('[data-place]')?.dataset.place;
  if(place && place!=='casa')track('destination_select',{destination:place});
  if(e.target.closest('[data-kg],#request'))calculation();
  if(a?.hostname==='wa.me')track('whatsapp_click');
  if(a?.protocol==='tel:')track('phone_click');
 });
}
document.querySelector('#analytics-choice').onclick=()=>{panel.hidden=!panel.hidden};
document.querySelector('#analytics-yes').onclick=()=>{consent('yes');panel.hidden=true;activate()};
document.querySelector('#analytics-no').onclick=()=>{consent('no');panel.hidden=true;if(enabled){window['ga-disable-'+id]=true;location.reload()}};
try{if(localStorage.getItem(pref)==='yes')activate()}catch{}
