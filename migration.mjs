// Run locally, before deployment, after the destination has DNS and TLS.
import fs from 'node:fs';
const target=new URL(process.argv[2]);
const oldHost='gms-bagages.vercel.app';
if(target.protocol!=='https:' || target.host===oldHost || target.origin+'/'!==target.href)throw Error('Supply a different HTTPS origin');
const config=JSON.parse(fs.readFileSync('vercel.json'));
config.redirects=[{source:'/:path*',has:[{type:'host',value:oldHost}],destination:target.origin+'/:path*',statusCode:301},...(config.redirects||[]).filter(rule=>!rule.has?.some(h=>h.type==='host'&&h.value===oldHost))];
fs.writeFileSync('vercel.json',JSON.stringify(config,null,2)+'\n');
