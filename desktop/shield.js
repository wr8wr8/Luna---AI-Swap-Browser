const adDomains=['doubleclick.net','googlesyndication.com','googleadservices.com','adservice.google.com','ads.twitter.com','ads.linkedin.com','adsystem.com','amazon-adsystem.com','taboola.com','outbrain.com','criteo.com','adsrvr.org','adnxs.com','rubiconproject.com','pubmatic.com','openx.net','adform.net','smartadserver.com','adroll.com','ads.yahoo.com']
const domains=text=>new Set(String(text||'').split(/[\s,]+/).map(x=>x.toLowerCase().replace(/\.$/,'')).filter(x=>/^[a-z0-9._-]{1,253}$/.test(x)))
function matches(set,host){
  let h=host.toLowerCase().replace(/\.$/,'')
  while(h){
    if(set.has(h))return true
    if(!h.includes('.'))return false
    h=h.slice(h.indexOf('.')+1)
  }
  return false
}
function local(host){
  return /^(localhost$|.*\.localhost$|.*\.local$|127\.|0\.|10\.|169\.254\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|\[(::1\]|::ffff:|f[cd]|fe[89ab]))/i.test(host)
}
function filters(p,n){
  const ads=new Set([...adDomains,...domains(p.adsList)])
  const bad=domains(p.denyList)
  const allow=domains(p.compat)
  return d=>{
    let u
    try{u=new URL(d.url)}catch{return null}
    if(!['http:','https:','ws:','wss:'].includes(u.protocol))return null
    if(matches(bad,u.hostname))return {cancel:true}
    if(n.local&&local(u.hostname))return {cancel:true}
    if(n.upgrade&&u.protocol==='http:'&&d.method==='GET'&&d.resourceType==='mainFrame'){
      u.protocol='https:'
      return {redirectURL:u.href}
    }
    if(n.ads&&d.resourceType!=='mainFrame'&&matches(ads,u.hostname)){
      let site=''
      try{site=new URL(d.webContents?.getURL()||d.referrer).hostname}catch{}
      if(!matches(allow,site))return {cancel:true}
    }
    return null
  }
}
function protectHeaders(n,headers,type){
  if(!['mainFrame','subFrame'].includes(type))return
  const deny=['geolocation','display-capture','clipboard-read','usb','serial','hid']
  if(n.media)deny.push('camera','microphone')
  if(n.sensors)deny.push('accelerometer','gyroscope','magnetometer','ambient-light-sensor','battery','local-fonts','window-management','speaker-selection')
  if(n.hints)deny.push('ch-ua-arch','ch-ua-bitness','ch-ua-model','ch-ua-platform-version','ch-ua-full-version-list','ch-device-memory')
  const append=(key,value)=>{
    const original=Object.keys(headers).find(k=>k.toLowerCase()===key.toLowerCase())||key
    headers[original]=[...(headers[original]||[]),value]
  }
  append('Permissions-Policy',deny.map(item=>item+'=()').join(', '))
  if(n.noScript)append('Content-Security-Policy',"script-src 'none'; worker-src 'none'; object-src 'none'")
}
function dnsSettings(mode){
  const endpoints={cloudflare:'https://cloudflare-dns.com/dns-query',google:'https://dns.google/dns-query',quad9:'https://dns.quad9.net/dns-query'}
  if(!Object.hasOwn(endpoints,mode))return null
  return {enableBuiltInResolver:true,secureDnsMode:'secure',secureDnsServers:[endpoints[mode]]}
}
function report(lib,n){
  const today=new Date().toISOString().slice(0,10)
  const rows=lib.read('reports')
  let day=rows.find(x=>x.date===today)
  if(!day){day={date:today,blocked:0,cleaned:0,referrers:0};rows.unshift(day)}
  for(const key of ['blocked','cleaned','referrers'])day[key]+=n.stats[key]-(n.lastReport?.[key]||0)
  n.lastReport={...n.stats}
  lib.save('reports',rows.slice(0,31))
  return rows.filter(x=>Date.parse(x.date)>=Date.parse(today)-6*86400000)
}
module.exports={filters,domains,local,protectHeaders,dnsSettings,report}
function guardPreferences(n){
  const flags=['canvas','audio','hardware','devices','clipboard','noRtc','screen','fontsLocal'].filter(k=>n[k])
  if(!flags.length)return {}
  return {preload:require('node:path').join(__dirname,'guard.js'),additionalArguments:['--luna-guards='+flags.join(',')]}
}
module.exports.guardPreferences=guardPreferences
