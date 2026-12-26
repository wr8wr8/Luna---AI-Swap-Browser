importScripts("config.js","usage.js")
const page='https://chatgpt.com/codex/settings/usage'
const sites=['google-analytics.com','googletagmanager.com','doubleclick.net','connect.facebook.net','mc.yandex.ru','hotjar.com','clarity.ms','segment.io','mixpanel.com','amplitude.com','adsrvr.org','scorecardresearch.com']
async function protect(){
 const on=config.privacy
 const opts=[[chrome.privacy.websites.thirdPartyCookiesAllowed,false],[chrome.privacy.websites.doNotTrackEnabled,true],[chrome.privacy.network.webRTCIPHandlingPolicy,'disable_non_proxied_udp'],[chrome.privacy.network.networkPredictionEnabled,false]]
 const jobs=opts.map(([o,value])=>on?o.set({value}):o.clear({}))
 for(const key of ['location','microphone','camera','notifications']){
 const o=chrome.contentSettings[key]
 jobs.push(on?o.set({primaryPattern:'<all_urls>',setting:'block'}):o.clear({}))
 }
 const rules=[{id:1,action:{type:'block'},condition:{domainType:'thirdParty',requestDomains:sites,excludedResourceTypes:['main_frame']}},
 {id:2,action:{type:'modifyHeaders',requestHeaders:[{header:'Sec-GPC',operation:'set',value:'1'}]},condition:{urlFilter:'|http',resourceTypes:['main_frame','sub_frame','xmlhttprequest']}}]
 jobs.push(chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds:[1,2],addRules:on?rules:[]}))
 const results=await Promise.allSettled(jobs)
 for(const x of results)if(x.status==='rejected')console.warn(String(x.reason))
 return results.some(x=>x.status==='rejected')?'partial':on?'on':'off'
}
async function focus(id){
 const t=await chrome.tabs.update(id,{active:true});await chrome.windows.update(t.windowId,{focused:true})
}
async function command(c){
 if(c.tab)return focus(c.tab)
 if(c.route==='home'){
 const tabs=await chrome.tabs.query({lastFocusedWindow:true,active:true})
 if(tabs.length)return focus(tabs[0].id)
 }
 if(c.route==='check')return check()
 if(c.replace){
 const blank=(await chrome.tabs.query({active:true})).find(t=>t.url==='about:blank')
 if(blank)return chrome.tabs.update(blank.id,{url:c.url})
 }
 const t=await chrome.tabs.create({url:c.url})
 await chrome.windows.update(t.windowId,{focused:true})
}
let protection='pending'
async function send(data){
 const r=await fetch('http://'+config.host+'/event',{method:'POST',headers:{'X-Luna':config.token},body:JSON.stringify(data)})
 if(r.ok)for(const c of await r.json())command(c).catch(console.warn)
}
async function sync(){
 const tabs=await chrome.tabs.query({})
 await send({protection,asleep:tabs.filter(t=>t.discarded).length,tabs:tabs.map(t=>({id:t.id,title:t.title?.slice(0,120),asleep:t.discarded}))})
}
async function sleep(){
 if(!config.sleep)return
 for(const t of await chrome.tabs.query({active:false,discarded:false,audible:false,pinned:false,autoDiscardable:true})){
 if(!/^https?:/.test(t.url)||Date.now()-t.lastAccessed<config.sleep*60000||t.status!=='complete'||t.groupId>=0)continue
 const host=new URL(t.url).hostname
 if(['meet.google.com','teams.microsoft.com','zoom.us','discord.com','web.whatsapp.com','web.telegram.org',...(config.except||[])].some(s=>host===s||host.endsWith('.'+s)))continue
 try{
 const [guard]=await chrome.scripting.executeScript({target:{tabId:t.id},func:()=>document.hidden&&!document.querySelector('input,textarea,form,[contenteditable],iframe,video,audio,canvas')&&!document.pictureInPictureElement})
 const current=await chrome.tabs.get(t.id)
 if(guard.result&&current.url===t.url&&!current.active&&!current.audible&&!current.pinned&&current.autoDiscardable&&current.lastAccessed===t.lastAccessed)await chrome.tabs.discard(t.id)
 }catch{}
 }
}
let reading=false
async function check(){
 if(!config.poll||reading)return
 reading=true
 let created
 try{
 const tabs=await chrome.tabs.query({url:page+'*'})
 const open=tabs.find(x=>new URL(x.url).pathname==='/codex/settings/usage')
 const t=open|| (created=await chrome.tabs.create({url:page,active:false}))
 if(open&&!open.active)await chrome.tabs.reload(open.id)
 for(let i=0;i<20;i++){
 await new Promise(r=>setTimeout(r,1000))
 const current=await chrome.tabs.get(t.id)
 if(current.status!=='complete')continue
 if(new URL(current.url).origin!=='https://chatgpt.com'||new URL(current.url).pathname!=='/codex/settings/usage')break
 const [result]=await chrome.scripting.executeScript({target:{tabId:t.id},func:()=>location.origin==='https://chatgpt.com'&&location.pathname==='/codex/settings/usage'?document.body.innerText:''})
 const q=usage(result.result)
 if(q){await send({quota:q,message:''});return}
 }
 }catch{}
 finally{
 reading=false
 if(created)try{const cur=await chrome.tabs.get(created.id);if(!cur.active&&[page,'https://chatgpt.com/auth/login','https://chatgpt.com/'].includes(cur.url))await chrome.tabs.remove(created.id)}catch{}
 }
 await send({quota:null,message:'Нет данных. Проверьте вход или язык страницы Codex.'})
}
chrome.alarms.onAlarm.addListener(a=>{if(a.name==='sleep')sleep();if(a.name==='limits')check();sync().catch(()=>{})})
async function init(){
 try{protection=await protect()}catch{protection='partial'}
 await chrome.alarms.create('sleep',{periodInMinutes:1})
 if(config.poll){await chrome.alarms.create('limits',{periodInMinutes:5});check()}else await chrome.alarms.clear('limits')
 sync().catch(()=>{})
 setInterval(()=>sync().catch(()=>{}),3000)
}
init().catch(console.error)
