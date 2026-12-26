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
 await ses.closeAllConnections()
 await ses.setProxy(p.proxy?{mode:'fixed_servers',proxyRules:p.proxy,proxyBypassRules:'<-loopback>'}:{mode:'system'})
 ses.webRequest.onBeforeRequest((d,cb)=>{
 let cancel=false
 try{const h=new URL(d.url).hostname;cancel=n.tracking&&third(d)&&trackers.some(x=>h===x||h.endsWith('.'+x))}catch{}
 cb({cancel:!!cancel})
 })
 ses.webRequest.onBeforeSendHeaders((d,cb)=>{
 const headers=d.requestHeaders
 if(n.signals){headers.DNT='1';headers['Sec-GPC']='1'}
 if(n.cookies&&third(d))strip(headers,['cookie'])
 cb({requestHeaders:headers})
 })
 ses.webRequest.onHeadersReceived((d,cb)=>{
 const headers=d.responseHeaders||{}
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
