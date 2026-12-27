const {filters,protectHeaders}=require('./shield')
const {requestPolicy,crossOriginReferrer}=require('./privacy')
const trackers=['google-analytics.com','googletagmanager.com','doubleclick.net','connect.facebook.net','mc.yandex.ru','hotjar.com','clarity.ms','segment.io','mixpanel.com','amplitude.com','adsrvr.org','scorecardresearch.com']
function third(d){
 try{
 const dest=new URL(d.url),source=new URL(d.webContents?.getURL()||d.referrer)
 return d.resourceType!=='mainFrame'&&dest.hostname!==source.hostname
 }catch{return d.resourceType!=='mainFrame'}
}
function strip(headers,names){
 for(const key of Object.keys(headers))if(names.includes(key.toLowerCase()))delete headers[key]
}
async function configure(ses,p){
 const n={tracking:p.privacy,cookies:p.privacy,signals:p.privacy,rtc:p.privacy,media:p.privacy,...p.net}
 if(n.requireProxy&&!p.proxy)throw Error('Для этого профиля обязателен прокси')
 const check=filters(p,n)
 await ses.closeAllConnections()
 await ses.setProxy(p.proxy?{mode:'fixed_servers',proxyRules:p.proxy,proxyBypassRules:'<-loopback>'}:{mode:'system'})
 n.stats={blocked:0,cleaned:0,referrers:0}
 ses.webRequest.onBeforeRequest((d,cb)=>{
   if(p.agent&&d.resourceType==='mainFrame'&&!d.url.startsWith('file:')&&!require('./agent').scope(d.url,p.agent.origins)){
     n.stats.blocked++
     return cb({cancel:true})
   }
   let host=''
   try { host=new URL(d.url).hostname } catch {}
   const result=check(d)||requestPolicy(d,n,third(d),trackers.some(x=>host===x||host.endsWith('.'+x)))
   if(result.cancel)n.stats.blocked++
   if(result.redirectURL)n.stats.cleaned++
   cb(result)
 })
 ses.webRequest.onBeforeSendHeaders((d,cb)=>{
 const headers=d.requestHeaders
 if(n.hints)strip(headers,['sec-ch-ua-arch','sec-ch-ua-bitness','sec-ch-ua-model','sec-ch-ua-platform-version','sec-ch-ua-full-version-list','device-memory','sec-ch-device-memory'])
 if(n.referrer&&crossOriginReferrer(d)){
   strip(headers,['referer'])
   n.stats.referrers++
 }
 if(n.signals){headers.DNT='1';headers['Sec-GPC']='1'}
 if(n.cookies&&third(d))strip(headers,['cookie'])
 cb({requestHeaders:headers})
 })
 ses.webRequest.onHeadersReceived((d,cb)=>{
 const headers=d.responseHeaders||{}
 if(/^https?:/i.test(d.url))protectHeaders(n,headers,d.resourceType)
 if(n.hints)strip(headers,['accept-ch','critical-ch'])
 if(n.cookies&&third(d))strip(headers,['set-cookie'])
 cb({responseHeaders:headers})
 })
 ses.setPermissionCheckHandler(()=>false)
 ses.setPermissionRequestHandler((wc,perm,cb,details)=>{
 if(n.media||perm!=='media'||!details.isMainFrame||!wc?.getURL().startsWith('https://'))return cb(false)
 require('electron').dialog.showMessageBox({message:'Разрешить камеру или микрофон для '+new URL(wc.getURL()).origin+'?',buttons:['Нет','Да'],cancelId:0}).then(r=>cb(r.response===1),()=>cb(false))
 })
 return n
}
module.exports={configure,strip,third}
