import fs from 'node:fs';
import path from 'node:path';
import {pages} from './src/pages.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const biz=JSON.parse(read('src/business.json'));
const origin=process.env.SITE_ORIGIN || 'https://gms-bagages.vercel.app';
if(!/^https:\/\/[a-z0-9.-]+$/.test(origin)) throw Error('Invalid SITE_ORIGIN');
const ga=process.env.GA4_ID||'', gsc=process.env.GSC_TOKEN||'';
if(ga && !/^G-[A-Z0-9]+$/.test(ga)) throw Error('Invalid GA4_ID');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
const tpl=n=>read('src/templates/'+n+'.html');
function url(k,i){return (i?'/ar/':'/')+(k==='home'?'':pages[k][i][0]+'/')}
const keys=Object.keys(pages), {routes,phone,email}=biz, sn=routes.dakar.rate,mr=routes.nouakchott.rate;
const links={sn:['ps','pack','dates'],mr:['pm','terms','dates'],ps:['sn','calc'],pm:['mr','calc'],calc:['ps','pm','terms'],dates:['agency','sn','mr'],pack:['terms','calc'],terms:['pack','agency'],agency:['dates','calc','pack']};
const output='dist';
fs.rmSync(output,{recursive:true,force:true});
fs.mkdirSync(output);
fs.cpSync('src/assets',output+'/assets',{recursive:true});
for(const f of ['app.mjs','quote.mjs','edition.css','guides.css','metrics.mjs'])fs.copyFileSync('src/'+f,output+'/'+f);
write(output+'/rates.mjs','export const routes='+JSON.stringify(routes)+';\nexport const phone='+JSON.stringify(phone)+';\n');
for(let i=0;i<2;i++){
 const lang=i?'ar':'fr', L=(fr,ar)=>i?ar:fr, home=url('home',i), digits=phone.slice(1);
 const displayPhone=('0'+phone.slice(4)).match(/.{1,2}/g).join(' ');
 const vars={sn,mr,sn25:25*sn,mr25:25*mr,sn10:10*sn,mr10:10*mr,sn50:50*sn,sn100:100*sn,snFraction:String(sn*12.5).replace('.',','),digits,displayPhone,email,locality:biz.locality[lang]};
 function fill(s){return s.replace(/{{(\w+)}}/g,(_,k)=>{if(!(k in vars))throw Error(k);return esc(vars[k])})}
 const label=k=>fill(pages[k][i][1]), link=k=>'<a href="'+url(k,i)+'">'+label(k)+'</a>';
 const directory=keys.filter(k=>k!=='home').map(link).join(' ');
 for(const k of keys){
  const [,rawTitle,rawIntro,...sections]=pages[k][i], title=label(k), desc=fill(rawIntro), u=origin+url(k,i);
  const dest=['ps','sn'].includes(k)?['dakar']:['pm','mr'].includes(k)?['nouakchott']:Object.keys(routes);
  const rates=dest.map(d=>routes[d].city[lang]+' · '+routes[d].rate+' '+L('DH/kg','درهم/كغ')).join(' / ');
  const msg=L('Bonjour GMS, ma demande concerne « '+title+' ». Pouvez-vous confirmer les modalités de mon envoi ?','مرحباً، أود الاستفسار عن «'+title+'». هل يمكنكم تأكيد تفاصيل الشحن؟');
  const wa='<a class="button order" href="https://wa.me/'+digits+'?text='+encodeURIComponent(msg)+'">'+L('Demander sur WhatsApp','استفسر عبر واتساب')+' ↗</a>';
  const graph=[{'@type':['Organization','LocalBusiness'],'@id':origin+'/#gms',name:biz.name,alternateName:'GMS',url:origin+'/',telephone:phone,email,logo:origin+'/assets/gms-logo.png',address:{'@type':'PostalAddress',addressLocality:biz.locality.fr,addressCountry:'MA'}},{'@type':'WebPage','@id':u+'#page',url:u,name:title,description:desc,inLanguage:lang}];
  if(['home','sn','mr','ps','pm'].includes(k))graph.push({'@type':'Service','@id':u+'#service',name:title,provider:{'@id':origin+'/#gms'},areaServed:dest.map(d=>({'@type':'City',name:routes[d].city[lang]})),offers:dest.map(d=>({'@type':'Offer',name:routes[d].city[lang],url:origin+url(d==='dakar'?'ps':'pm',i),priceSpecification:{'@type':'UnitPriceSpecification',price:routes[d].rate,priceCurrency:'MAD',referenceQuantity:{'@type':'QuantitativeValue',value:1,unitCode:'KGM'}}}))});
  if(biz.streetAddress)graph[0].address.streetAddress=biz.streetAddress;
  if(biz.postalCode)graph[0].address.postalCode=biz.postalCode;
  if(biz.googleBusinessProfile)graph[0].sameAs=[new URL(biz.googleBusinessProfile).href];
  if(k!=='home')graph.push({'@type':'BreadcrumbList','@id':u+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:L('Accueil','الرئيسية'),item:origin+home},{'@type':'ListItem',position:2,name:title,item:u}]});
  let head='<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f6f4ed"><title>'+title+' | GMS</title><meta name="description" content="'+desc+'"><link rel="canonical" href="'+u+'">';
  for(const [h,j] of [['fr',0],['ar',1],['x-default',0]])head+='<link rel="alternate" hreflang="'+h+'" href="'+origin+url(k,j)+'">';
  for(const [prop,val] of Object.entries({type:'website',site_name:biz.name,title:title+' | GMS',description:desc,url:u,image:origin+'/assets/gms-partage.jpg','image:width':'1200','image:height':'630',locale:i?'ar_MA':'fr_MA','locale:alternate':i?'fr_MA':'ar_MA'}))head+='<meta property="og:'+prop+'" content="'+val+'">';
  head+='<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/edition.css"><link rel="stylesheet" href="/guides.css"><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>';
  if(!i)head+='<link rel="preload" href="/assets/barlow.woff2" as="font" type="font/woff2" crossorigin>';
  if(k==='home'||k==='calc')head+='<script type="module" src="/app.mjs"></script>';
  if(gsc && k==='home')head+='<meta name="google-site-verification" content="'+esc(gsc)+'">';
  if(ga)head+='<script type="module" src="/metrics.mjs" data-id="'+ga+'"></script>';
  let body;
  const form=fill(tpl('form-'+lang));
  if(k==='home'){
   body=fill(tpl('home-'+lang).replace('{{form}}',form).replace('{{directory}}',directory));
   body=body.replace('© GMS','© '+biz.name);
  }else{
   let content=sections.map(s=>{const [h,p]=s.split('|');return '<section><h2>'+fill(h)+'</h2><p>'+fill(p)+'</p></section>'}).join('');
   if(k==='sn'||k==='ps')content+=fill(tpl((k==='sn'?'route':'price')+'-'+lang));
   if(k==='sn')content+='<h2>'+L('Envoyer un colis du Maroc au Sénégal','إرسال طرد من المغرب إلى السنغال')+'</h2><p>'+L('Pour un carton, relevez ses dimensions après fermeture. Si le destinataire réside en dehors de Dakar, demandez le point de remise disponible avant de lui annoncer un lieu de retrait.','قِس أبعاد الصندوق بعد إغلاقه. إذا كان المستلم يسكن خارج داكار، فتأكّد من نقطة التسليم قبل أن تطلب منه التنقل.')+'</p>';
   if(k==='pm')content+='<table><caption>'+L('Transport estimé vers Nouakchott','تكلفة النقل المقدّرة إلى نواكشوط')+'</caption><thead><tr><th>kg</th><th>MAD</th></tr></thead><tbody>'+[5,12.5,20,50].map(w=>'<tr><th scope="row">'+w.toLocaleString(lang)+'</th><td>'+w*mr+'</td></tr>').join('')+'</tbody></table>';
   if(k==='dates')for(const [key,r] of Object.entries(routes)){
    const today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Casablanca'});
    const dates=biz.departures.filter(x=>x.route===key && x.date>=today).sort((a,b)=>a.date.localeCompare(b.date));
    content+='<section><h2>'+r.city[lang]+'</h2><p>'+(dates.length?dates.map(x=>'<time datetime="'+esc(x.date)+'">'+new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}).format(new Date(x.date+'T12:00:00Z'))+'</time>').join(' · '):L('Aucune date confirmée publiée. Demandez le prochain départ avant de déposer vos colis.','لم يُنشر موعد مؤكّد بعد. استفسر عن الرحلة المقبلة قبل إيداع طرودك.'))+'</p></section>';
   }
   if(k==='calc')content+='<div id="dakar"><div id="nouakchott">'+form+'</div></div>';
   body='<body class="guide" dir="'+L('ltr','rtl')+'"><a class="skip" href="#main">'+L('Aller au contenu','انتقل إلى المحتوى')+'</a><header class="head"><div class="wrap guide-nav"><a class="brand" href="'+home+'"><img src="/assets/mark.svg" width="43" height="38" alt=""><b dir="ltr">GMS</b></a><a class="lang" id="language" hreflang="'+L('ar','fr')+'" lang="'+L('ar','fr')+'" href="'+url(k,1-i)+'">'+L('العربية','Français')+'</a><a href="'+home+'#contact">'+L('Contact','اتصل بنا')+'</a></div></header><main class="wrap" id="main"><nav class="crumbs" aria-label="'+L('Fil d’Ariane','مسار الصفحة')+'"><a href="'+home+'">'+L('Accueil','الرئيسية')+'</a> / <span aria-current="page">'+title+'</span></nav><div class="guide-layout"><article><h1>'+title+'</h1><p class="intro">'+desc+'</p>'+content+'<nav class="guide-links">'+links[k].map(key=>key==='calc' && dest.length===1 ? '<a href="'+url(key,i)+'#'+dest[0]+'">'+label(key)+'</a>' : link(key)).join(' ')+'</nav></article><aside><h2>'+L('Votre envoi','شحنتك')+'</h2><p>'+rates+'</p><p>'+L('Indiquez le nombre de pièces, leur poids et la destination.','اذكر عدد القطع ووزنها والوجهة.')+'</p>'+wa+'<a href="tel:'+phone+'"><bdi>'+displayPhone+'</bdi></a></aside></div></main><footer><div class="guide-foot wrap">'+biz.name+' · '+biz.locality[lang]+' <a href="mailto:'+email+'">'+email+'</a></div></footer></body>';
  }
  if(biz.googleBusinessProfile && (k==='agency'||k==='home')){
   const map='<div class="wrap"><a href="'+esc(biz.googleBusinessProfile)+'">'+L('Voir la fiche Google de GMS','عرض ملف الوكالة على خرائط Google')+'</a></div>';
   body=body.replace('</footer>',map+'</footer>');
  }
  if(ga)body=body.replace('</footer>','<div class="wrap"><button type="button" id="analytics-choice">'+L('Mesure d’audience : gérer mon choix','إدارة تفضيلات قياس الزيارات')+'</button><div id="analytics-panel" hidden><p>'+L('Autoriser Google Analytics à mesurer les visites et les clics de contact ?','هل تسمح باستخدام Google Analytics لقياس الزيارات والنقرات على وسائل الاتصال؟')+'</p><button id="analytics-yes">'+L('Autoriser','أوافق')+'</button> <button id="analytics-no">'+L('Refuser','أرفض')+'</button></div></div></footer>');
  write(output+url(k,i)+'index.html','<!doctype html><html lang="'+lang+'" dir="'+L('ltr','rtl')+'"><head>'+head+'</head>'+body+'</html>');
 }
}
const urls=keys.flatMap(k=>[url(k,0),url(k,1)]);
write(output+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+origin+u+'</loc></url>').join('')+'</urlset>');
write(output+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
write(output+'/404.html','<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page introuvable | GMS</title><main><h1>Page introuvable</h1><a href="/">Accueil GMS</a> · <a lang="ar" href="/ar/">الرئيسية</a></main></html>');
