"""Run from the project root after node build.mjs. Requires lxml and Playwright."""
import json, threading, functools, os, shutil
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from urllib.request import urlopen
from urllib.error import HTTPError
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from lxml import html, etree
from playwright.sync_api import sync_playwright
root=Path('dist')
urls=etree.parse(root/'sitemap.xml').xpath('//*[local-name()="loc"]/text()')
origin=urlsplit(urls[0]).netloc
docs={urlsplit(u).path:html.fromstring((root/urlsplit(u).path.strip('/')/'index.html').read_text()) for u in urls}
titles,descs,heads=set(),set(),set()
links=0
for p,d in docs.items():
 def one(q):
  a=d.xpath(q);assert len(a)==1,(p,q);return a[0]
 t=one('//title/text()'); desc=one('//meta[@name="description"]/@content'); h=one('//h1').text_content()
 assert t not in titles and desc not in descs and h not in heads
 titles.add(t);descs.add(desc);heads.add(h)
 assert one('//link[@rel="canonical"]/@href')=='https://'+origin+p
 for lang in ['ar','fr','x-default']:
  alt=urlsplit(one(f'//link[@hreflang="{lang}"]/@href')).path
  assert docs[alt].xpath('//link[@hreflang=$l]/@href',l=d.get('lang'))==['https://'+origin+p]
 graph=json.loads(one('//script[@type="application/ld+json"]/text()'))['@graph']
 assert any('LocalBusiness' in x['@type'] and x['address']['addressCountry']=='MA' for x in graph)
 for x in graph:
  if x['@type']=='Service':
   for o in x['offers']:assert o['priceSpecification']['referenceQuantity']['unitCode']=='KGM' and o['priceSpecification']['priceCurrency']=='MAD'
 if p not in ['/','/ar/']: assert next(x for x in graph if x['@type']=='BreadcrumbList')['itemListElement'][-1]['item'].endswith(p)
 assert one('//meta[@property="og:url"]/@content').endswith(p)
 assert not d.xpath('//meta[contains(@content,"noindex")]')
 for a in d.xpath('//@href|//@src|//meta[@property="og:image"]/@content'):
  u=urlsplit(urljoin('https://'+origin+p,a))
  if u.netloc!=origin or u.scheme!='https':continue
  links+=1
  if u.path in docs:
   if u.fragment:assert docs[u.path].xpath('//*[@id=$id]',id=u.fragment),(p,a)
  else:assert (root/u.path.lstrip('/')).is_file(),(p,a)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
for p in docs:assert urlopen(base+p).status==200
try:urlopen(base+'/nonexistent-audit-url/');raise AssertionError('soft 404')
except HTTPError as e:assert e.code==404
metrics=[]
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for p in docs:
  context=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
  page=context.new_page()
  page.on('pageerror',lambda err:errors.append(str(err)))
  cdp=context.new_cdp_session(page)
  cdp.send('Network.enable');cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
  cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':100,'downloadThroughput':200000,'uploadThroughput':90000})
  cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
  page.add_init_script("""window.m={lcp:0,cls:0,interaction:0};for(const [type,fn] of [['largest-contentful-paint',e=>m.lcp=e.startTime],['layout-shift',e=>{if(!e.hadRecentInput)m.cls+=e.value}],['event',e=>{if(e.interactionId)m.interaction=Math.max(m.interaction,e.duration)}]])new PerformanceObserver(l=>l.getEntries().forEach(fn)).observe({type,buffered:true,durationThreshold:16});""")
  page.goto(base+p);page.evaluate('document.fonts.ready');page.wait_for_timeout(350)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),p
  if page.locator('#estimate').count():
   page.locator('#destination').select_option('nouakchott');page.locator('#weight').fill('١٢٫٥');assert '125' in page.locator('#request').get_attribute('href')
   page.locator('#weight').fill('-1');assert not page.locator('#request').get_attribute('href')
   page.locator('[data-kg="25"]').tap();assert '250' in page.locator('#request').get_attribute('href')
  else:
   page.locator('h1').tap()
  page.wait_for_timeout(150)
  assert page.evaluate('m.lcp>0'),p
  metrics.append({'path':p,**page.evaluate('m')})
  context.close()
 browser.close()
server.shutdown()
assert not errors,errors
result=dict(pages=len(docs),internal_references=links,runtime_errors=errors,mobile=metrics)
Path('audit.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result))
