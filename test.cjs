const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const {usage}=require('./extension/usage.js')
const now=new Date(2026,11,30,22,10).getTime()
test('Usage windows and midnight rollover',()=>{
 const q=usage('5-hour usage limit\n76%\nleft\nResets 1:15 AM\nWeekly usage limit\n30% left\nResets Jan 2 at 4:30 PM',now)
 assert.equal(q.short,76);assert.equal(q.week,30);assert.equal(q.shortReset,new Date(2026,11,31,1,15).getTime());assert.equal(q.weekReset,new Date(2027,0,2,16,30).getTime())
})
test('Russian locale and partial data',()=>{
 const q=usage('Лимит на 5 часов\nОсталось 0%\nСброс через 2 ч 12 мин\nНедельный лимит\nОсталось 96%\nСброс 31 дек. в 22:30',now)
 assert.equal(q.shortReset,now+132*60000);assert.equal(q.weekReset,+new Date(2026,11,31,22,30))
 assert.equal(usage('Weekly limit\n42% left',now).short,undefined)
})
test('No guesses',()=>{
 for(const t of ['Please log in','Weekly limit 150% left','5-hour limit 57% used','5-hour limit 45% left 12%'])assert.equal(usage(t),null)
 assert.equal(usage('5-hour limit 20% left Resets 17:00',now).shortReset,null)
})
test('sleep guard and protection via mocked Chrome APIs',async()=>{
 const discarded=[],calls=[],events=[]
 const tabs=Array.from({length:6},(_,id)=>({id,url:'https://example.org/',lastAccessed:0,autoDiscardable:true,status:'complete',groupId:-1}))
 tabs[1].url='https://meet.google.com/abc';tabs[2].pinned=true;tabs[3].audible=true;tabs[4].url='https://test.org'
 const pref={set:o=>calls.push(o),clear:()=>{}}
 const fake={tabs:{query:async()=>tabs,get:async i=>tabs[i],discard:async i=>discarded.push(i)},scripting:{executeScript:async o=>[{result:o.target.tabId!==5}]},privacy:{websites:{thirdPartyCookiesAllowed:pref,doNotTrackEnabled:pref},network:{webRTCIPHandlingPolicy:pref,networkPredictionEnabled:pref}},contentSettings:{camera:pref,location:pref,microphone:pref,notifications:pref},declarativeNetRequest:{updateDynamicRules:o=>calls.push(o)},alarms:{onAlarm:{addListener:()=>{}}}}
 const ctx=vm.createContext({chrome:fake,config:{privacy:true,except:['test.org'],sleep:5},importScripts(){},URL,console})
 vm.runInContext(fs.readFileSync('extension/worker.js','utf8').split('init().catch')[0],ctx)
 await ctx.sleep();assert.deepEqual(discarded,[0]);assert.equal(await ctx.protect(),'on');assert.equal(calls.length,9);assert.equal(calls[8].addRules[0].condition.requestDomains.length,12)
})
test('Codex worker visits the exact URL, extracts visible text and closes only its own tab',async()=>{
 const url='https://chatgpt.com/codex/settings/usage'
 let closed=false,payload
 const tab={id:7,url,active:false,status:'complete'}
 const chrome={tabs:{query:async()=>[],create:async opts=>{assert.equal(opts.url,url);assert.equal(opts.active,false);return tab},get:async()=>tab,remove:async id=>{assert.equal(id,7);closed=true}},scripting:{executeScript:async o=>[{result:o.func()}]},alarms:{onAlarm:{addListener(){}}}}
 const ctx=vm.createContext({chrome,config:{poll:true},location:new URL(url),document:{body:{innerText:'5-hour usage limit\n78% left\nResets in 21m\nWeekly limit\n10% left\nResets in 1d'}},importScripts(){},usage,URL,console,setTimeout:f=>f(),fetch:async (u,o)=>{payload=JSON.parse(o.body);return {ok:true,json:async()=>[]}}})
 vm.runInContext(fs.readFileSync('extension/worker.js','utf8').split('init().catch')[0],ctx)
 await ctx.check();assert.equal(payload.quota.short,78);assert.equal(payload.quota.week,10);assert.ok(closed)
 ctx.location=new URL('https://example.org/codex/settings/usage')
 await ctx.check();assert.equal(payload.quota,null)
})
test('Luna search keeps case, quotes query characters, and opens bare domains',()=>{
 const {searchLink}=require('./ui/engines.js')
 for(const engine of ['Google','DuckDuckGo','Яндекс','Brave','Bing','Startpage']){
 const q='Луна & Earth #1'
 const url=new URL(searchLink(engine,q))
 assert.equal([...url.searchParams.values()][0],q)
 assert.equal(searchLink(engine,'example.com/AbC'),'https://example.com/AbC')
 }
})

const {cleanLink,requestPolicy,crossOriginReferrer}=require('./desktop/privacy')
test('Clean only known campaign fields and preserve raw bytes',()=>{
  const base='https://shop.test/Путь?q=a%20b&x=%2f&x=3'
  assert.equal(cleanLink(base+'&UTM_source=news&gclid=2#top'),base+'#top')
  assert.equal(cleanLink('https://x.test/?fbclid=1#x'),'https://x.test/#x')
  for(const s of ['?sig=ok&utm_id=a','?X-Amz-Signature=A&gclid=x','#?utm_source=x','?id=f&ref=ab']){
    assert.equal(cleanLink('https://x.test/'+s),'https://x.test/'+s)
  }
})
test('Cleaning is opt-in and limited to GET navigations',()=>{
  const d={method:'GET',resourceType:'mainFrame',url:'https://x.test/?utm_source=test'}
  assert.equal(requestPolicy(d,{clean:true}).redirectURL,'https://x.test/')
  for(const req of [{...d,method:'POST'},{...d,resourceType:'xhr'}]){
    assert.deepEqual(requestPolicy(req,{clean:true}),{cancel:false})
  }
  assert.deepEqual(requestPolicy(d,{}),{cancel:false})
})
test('Profile filters are independent',()=>{
  const d={url:'http://example.test',resourceType:'font'}
  assert(requestPolicy(d,{secure:true}).cancel)
  assert(requestPolicy({...d,url:'ws://example.test'},{secure:true}).cancel)
  assert(!requestPolicy({...d,url:'https://example.test'},{secure:true}).cancel)
  assert(!requestPolicy(d,{fonts:true},false).cancel)
  assert(requestPolicy(d,{fonts:true},true).cancel)
  assert(requestPolicy({...d,resourceType:'ping'},{pings:true}).cancel)
  assert(!requestPolicy(d,{pings:true}).cancel)
  assert(requestPolicy(d,{tracking:true},true,true).cancel)
})
test('Keep same-origin referrers',()=>{
  const d={url:'https://a.test/profile',requestHeaders:{Referer:'https://a.test/home'}}
  assert(!crossOriginReferrer(d))
  assert(crossOriginReferrer({...d,url:'https://b.test/'}))
})
test('Selected domain is searched rather than opened',()=>{
  assert.equal(require('./ui/engines').searchLink('Brave','a.org',true),'https://search.brave.com/search?q=a.org')
})

test('Window geometry never covers active controls',()=>{
  const {layout}=require('./desktop/layout')
  assert.deepEqual(layout({},1180,800),{x:0,y:88,width:1180,height:712})
  assert.equal(layout({tabs:'left'},390,720).x,0)
  assert.equal(layout({tabs:'auto'},1180,800,false).x,52)
  assert.equal(layout({tabs:'auto'},1180,800,true).x,216)
  assert.equal(layout({hideBar:true},1180,800,false,false).y,5)
  assert.equal(layout({density:'compact'},1180,800).y,80)
})
test('Exported themes include only known appearance values',()=>{
  const design=vm.runInNewContext(fs.readFileSync('ui/design.js','utf8')+';designOf')
  const theme=design({palette:'aurora',radius:'1500',profiles:['secret'],wall:'photo'})
  assert.equal(theme.palette,'aurora')
  assert.equal(theme.radius,'18')
  assert(!('profiles' in theme || 'wall' in theme))
})
const {library,bookmarks}=require('./desktop/library')
test('Bookmark import rejects file URLs, credentials and duplicates',()=>{
 const rows=bookmarks(['file:///etc/hosts','javascript:alert(1)','https://u:p@example.org/','https://x.test/','https://x.test/'].map(url=>({url})))
 assert.deepEqual(rows,[{url:'https://x.test/',title:'https://x.test/',folder:''}])
})
test('History and sessions stay isolated and private storage never writes',()=>{
 const root=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'luna-'))
 const user={id:'a',remember:true,start:'restore'}
 const page={getURL:()=> 'https://x.test/',isLoading:()=>false}
 const guest=library(root,user,true)
 guest.visit(page.getURL(),'test')
 guest.snapshot([page],page)
 assert.deepEqual(fs.readdirSync(root),[])
 const first=library(root,user,false)
 first.visit(page.getURL(),'test')
 first.snapshot([page],page)
 assert.equal(library(root,user,false).read('session')[0].url,page.getURL())
 assert.equal(library(root,{...user,id:'b'},false).read('history').length,0)
 assert.equal(library(root,user,true).read('history').length,0)
})
test('Custom hotkeys keep defaults and reject collisions',()=>{
 const {keyMap}=require('./ui/keys')
 assert.equal(keyMap().T,'new')
 assert.equal(keyMap({new:'Shift+B'})['Shift+B'],'new')
 assert.throws(()=>keyMap({new:'W'}))
})
const {filters,protectHeaders,report,dnsSettings}=require('./desktop/shield')
test('Ads and user deny lists use domain boundaries and HTTPS upgrade never rewrites POST',()=>{
 const check=filters({denyList:'bad.org',adsList:'ad.org'},{ads:true,upgrade:true,local:true})
 assert(check({url:'https://foo.bad.org/'}).cancel)
 assert.equal(check({url:'https://notbad.org/'}),null)
 assert(check({url:'https://ad.org/',resourceType:'image'}).cancel)
 assert.equal(check({url:'https://ad.org/',resourceType:'mainFrame'}),null)
 assert(check({url:'https://192.168.3.4/'}).cancel)
 const main={url:'http://example.org/a',resourceType:'mainFrame'}
 assert.equal(check({...main,method:'GET'}).redirectURL,'https://example.org/a')
 assert.equal(check({...main,method:'POST'}),null)
})
test('Keep existing site CSP and restrict only documents',()=>{
 const headers={'content-security-policy':["default-src 'self'"]}
 protectHeaders({noScript:true,hints:true},headers,'script')
 assert.equal(headers['content-security-policy'].length,1)
 protectHeaders({noScript:true,hints:true},headers,'mainFrame')
 assert.equal(headers['content-security-policy'].length,2)
 assert(headers['Permissions-Policy'][0].includes('clipboard-read=()'))
 assert.equal(dnsSettings('system'),null)
 assert.equal(dnsSettings('quad9').secureDnsMode,'secure')
})
test('Do not count reports twice',()=>{
 const lib=library('',{id:'a'},true),n={stats:{blocked:2,cleaned:1,referrers:0}}
 report(lib,n);report(lib,n);n.stats.blocked++
 assert.equal(report(lib,n)[0].blocked,3)
})
test('Warn about executable names and directional overrides',()=>{
 const {risky}=require('./desktop/library')
 assert(risky('picture.jpg.ExE'))
 assert(risky('file\u202edoc.pdf'))
 assert(!risky('report.pdf'))
})
test('Vault requires exact HTTPS origin, locks, persists and restores only authenticated copies',async()=>{
 const {createVault}=require('./desktop/vault')
 const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'luna-test-'))
 const one=createVault(dir+'/one'),two=createVault(dir+'/two')
 const master='this is a test passphrase'
 const site='https://a.test'
 await one.unlock(master)
 assert.throws(()=>one.add('http://a.test','u','s'))
 one.add(site,'tester','testvalue123')
 const id=one.describe().rows[0].id
 const bytes=one.backup()
 assert(!bytes.includes('testvalue123'))
 assert(!JSON.stringify(one.describe()).includes('testvalue123'))
 assert.throws(()=>one.lookup('https://b.test',id))
 one.lock()
 assert.throws(()=>one.lookup(site,id))
 await assert.rejects(one.unlock(master+'wrong'))
 await one.unlock(master)
 assert.equal(one.lookup(site,id).secret,'testvalue123')
 const damaged=Buffer.from(bytes);damaged[damaged.length-1]^=1
 await assert.rejects(two.unlock(master,damaged))
 await two.unlock(master,bytes)
 assert.equal(two.lookup(site,id).login,'tester')
 two.remove(id)
 assert(!two.describe().rows.length)
 one.lock();two.lock()
})
test('GPT reset alerts require evidence; history is opt in and counts last daily reading',()=>{
 const {recordLimit,dailyLimit,counter}=require('./ui/quota')
 const profile={}
 const time=Date.now()
 const value={short:0,week:87,time}
 assert.deepEqual(recordLimit(profile,value),[])
 assert.equal(profile.samples,undefined)
 profile.archive=true
 assert.deepEqual(recordLimit(profile,{...value,short:99,time:time+10}),['short'])
 recordLimit(profile,{...value,time:time+20})
 assert.equal(dailyLimit(profile,7,time+20)[0][1].short,0)
 assert.equal(counter(time+86399000,time),'23:59:59')
 assert.equal(counter(time,time),'Ждём данных')
})
test('Pins are limited to HTTPS ChatGPT conversations',()=>{
 const {chatAddress,saveItem}=require('./desktop/assistant')
 const lib=library('',{id:'x'},true)
 assert(!chatAddress('https://chatgpt.com.evil.example/c/abc'))
 assert(!chatAddress('https://chatgpt.com/'))
 assert.throws(()=>saveItem(lib,{kind:'chat',text:'file:///etc/hosts'}))
 saveItem(lib,{kind:'chat',text:'https://chatgpt.com/c/abc-123',title:'Demo'})
 assert.equal(lib.read('items')[0].title,'Demo')
})
test('Master protection migrates library data, leaves downloads alone, and requires the passphrase',async()=>{
 const root=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'luna-protection-'))
 const pass='Local demonstration password'
 const {protection}=require('./desktop/protection')
 const secure=protection(root)
 const p={id:'a'.repeat(32)}
 fs.writeFileSync(root+'/settings.json',JSON.stringify({name:'Luna test'}))
 fs.writeFileSync(root+'/download.txt','public')
 library(root,p,false).save('items',[{text:'hidden content'}])
 await secure.unlock(pass,true)
 assert(!fs.readFileSync(root+'/settings.json').includes('Luna test'))
 assert.equal(fs.readFileSync(root+'/download.txt','utf8'),'public')
 const again=protection(root)
 await assert.rejects(again.unlock('a different passphrase'))
 await again.unlock(pass)
 assert.equal(again.read(root+'/settings.json').name,'Luna test')
 assert.equal(library(root,p,false,again).read('items')[0].text,'hidden content')
})
test('MCP origin policy requires exact HTTPS origins; edit tools are opt-in',()=>{
 const {scope,tools}=require('./desktop/agent')
 const origins=['https://a.example']
 assert(scope('https://a.example/news',origins))
 for(const url of ['https://a.example.evil.org','https://a.example@evil.org','file:///etc/hosts','http://a.example'])assert(!scope(url,origins))
 assert(!tools(false).some(x=>x.name==='fill'||x.name==='click'))
 assert(tools(true).some(x=>x.name==='fill'))
})
test('Dormant tabs retain navigation state without a renderer',()=>{
 const {dormant}=require('./desktop/dormant')
 const t=dormant({url:'https://test.example/path',space:2,pinned:true,muted:true})
 assert.equal(t.getOSProcessId(),-1)
 assert.equal(t.sleeping,'https://test.example/path')
 assert.equal(t.space,2)
 assert(t.isAudioMuted())
})
test('empty start pages release their renderer only while idle and still in background',async()=>{
 const {canPark,blankSlot}=require('./desktop/dormant')
 let idle=true,history=1,inactive=true
 const t={id:78,blankURL:'file:///blank.html',space:2,group:1,isDestroyed:()=>false,isLoading:()=>false,
  navigationHistory:{length:()=>history},isAudioMuted:()=>true,getURL:()=>t.blankURL,executeJavaScript:async()=>idle}
 const check=()=>canPark(t,()=>inactive)
 assert(await check())
 const slot=blankSlot(t)
 assert(slot.blank&&slot.isAudioMuted()&&!slot.isLoading())
 assert.deepEqual([slot.id,slot.space,slot.group],[78,2,1])
 idle=false
 assert.equal(await check(),false)
 idle=true;history=2
 assert.equal(await check(),false)
 history=1;t.pinned=true
 assert.equal(await check(),false)
 t.pinned=false
 const pending=check()
 inactive=false
 assert.equal(await pending,false)
})
test('GPT queue shares a pending check and advances after failure',async()=>{
 const schedule=require('./desktop/usage-queue').usageQueue()
 const events=[]
 let release
 const a=schedule('a',()=>new Promise(resolve=>{events.push('a');release=resolve}))
 assert.equal(a,schedule('a',()=>events.push('duplicate')))
 const b=schedule('b',async()=>{events.push('b');throw Error('offline')})
 const c=schedule('c',async()=>events.push('c'))
 await Promise.resolve()
 assert.deepEqual(events,['a'])
 release()
 await assert.rejects(b,/offline/)
 await c
 await schedule('a',()=>events.push('again'))
 assert.deepEqual(events,['a','b','c','again'])
})
test('preview cache shares captures, bounds bytes and items, expires and invalidates stale results',async()=>{
 const {previews}=require('./desktop/previews')
 let time=0,count=0
 const cache=previews({maxBytes:7,maxItems:2,ttl:45000,now:()=>time})
 const image=n=>({isEmpty:()=>false,getSize:()=>({width:800,height:400}),
   resize:({width,height})=>{assert.equal(width,260);assert.equal(height,130);return {toJPEG:()=>Buffer.alloc(n)}}})
 const tab=n=>({capturePage:async()=>{count++;return image(n)},isDestroyed:()=>false})
 const a=tab(2),b=tab(2),c=tab(2)
 assert.equal(await cache.get(a),undefined)
 await Promise.all([cache.capture(a),cache.capture(a)])
 assert.equal(count,1)
 await cache.capture(b)
 assert.equal((await cache.get(a)).length,2)
 await cache.capture(c)
 assert.equal(await cache.get(b),undefined)
 const large=tab(7)
 await cache.capture(large)
 assert.equal(await cache.get(a),undefined)
 assert.equal(await cache.get(c),undefined)
 time=45001
 assert.equal(await cache.get(large),undefined)
 assert.equal(await cache.capture(tab(8)),undefined)
 const stale=cache.capture(a)
 cache.forget(a)
 assert.equal(await stale,undefined)
 assert.equal(await cache.get(a),undefined)
})
function githubFixture(tag){
 const name='Luna-'+tag+'-Portable-mac-arm64.zip'
 const url='https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/'+tag+'/'+name
 const digest='sha256:'+require('node:crypto').createHash('sha256').update('good').digest('hex')
 return {tag_name:tag,prerelease:tag.includes('beta'),draft:false,assets:[
   {state:'uploaded',name,browser_download_url:url,digest,size:4}
 ]}
}
test('updater picks a newer verified portable asset by platform and numeric channel',()=>{
 const {candidate}=require('./desktop/updates')
 const list=['v1.0.0-beta.9','v1.0.0-beta.10','v0.9.9'].map(githubFixture)
 const choose=(beta=true)=>candidate(list,'1.0.0-beta.4','mac-arm64',beta)
 assert.equal(choose().tag,'v1.0.0-beta.10')
 assert.equal(choose(false),null)
 list.push(githubFixture('v1.0.0'))
 assert.equal(choose().tag,'v1.0.0')
 assert.equal(choose(false).tag,'v1.0.0')
 assert.equal(candidate(list,'1.0.0','mac-arm64',true),null)
 assert.equal(candidate(list,'0.5.0','windows-x64',true),null)
 for(const change of [{size:0},{digest:null},{browser_download_url:'https://example.com/file.zip'},{name:'../Luna.zip'},{state:'pending'}]){
   const bad=githubFixture('v2.0.0')
   Object.assign(bad.assets[0],change);list.push(bad)
 }
 list.push({...githubFixture('v3.0.0'),draft:true},githubFixture('v2.0.0/../evil'))
 assert.equal(choose().tag,'v1.0.0')
})
test('wrong hash never publishes an archive, successful download keeps Data intact',async ctx=>{
 const {EventEmitter}=require('node:events')
 const {updater}=require('./desktop/updates')
 const path=require('node:path')
 const directory=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'luna-zip-'))
 ctx.after(()=>fs.rmSync(directory,{recursive:true,force:true}))
 const ses=new EventEmitter()
 ses.webRequest={onBeforeRequest(){}}
 ses.fetch=async()=>({ok:true,json:async()=>[githubFixture('v1.0.0')]})
 let content='fail',reveal
 ses.downloadURL=url=>{
   const item=new EventEmitter()
   item.getURLChain=()=>[url]
   item.getTotalBytes=()=>4
   item.setSavePath=file=>fs.writeFileSync(file,content)
   ses.emit('will-download',null,item)
   item.emit('done',null,'completed')
 }
 const api=updater({session:{fromPartition:()=>ses},app:{getPath:()=>directory},shell:{showItemInFolder:f=>reveal=f}},'1.0.0-beta.1','mac-arm64')
 const release=await api.check(true)
 await assert.rejects(api.download('v9.0.0',()=>{}))
 await assert.rejects(api.download(release.tag,()=>{}),/SHA-256/)
 assert.deepEqual(fs.readdirSync(directory),[])
 content='good'
 assert(await api.download(release.tag,()=>{}))
 api.reveal()
 assert.equal(path.basename(reveal),release.name)
 assert.equal(fs.readFileSync(reveal,'utf8'),'good')
})
test('installed macOS accepts a DMG for its own architecture only',()=>{
 const {candidate}=require('./desktop/updates')
 const row=githubFixture('v1.0.0-beta.7')
 const a=row.assets[0]
 const pick=()=>candidate([row],'1.0.0-beta.6','mac-arm64',true,true)
 assert.equal(pick(),null)
 a.name='Luna-v1.0.0-beta.7-mac-arm64.dmg'
 a.browser_download_url=a.browser_download_url.replace(/[^/]+$/,a.name)
 assert.equal(pick().name,a.name)
 assert.equal(candidate([row],'1.0.0-beta.6','mac-x64',true,true),null)
 assert.equal(candidate([row],'1.0.0-beta.6','mac-arm64',true),null)
})
test('address recognition keeps URLs, ports and Unicode domains separate from queries',()=>{
 const go=text=>require('./ui/engines').searchLink('Google',text)
 assert.equal(go('localhost:8080/a'),'http://localhost:8080/a')
 assert.equal(go('пример.рф'),'https://xn--e1afmkfd.xn--p1ai/')
 assert.equal(go('example.org:8443/path'),'https://example.org:8443/path')
 assert.equal(go('two words'),'https://www.google.com/search?q=two%20words')
 assert(go('javascript:alert(1)').startsWith('https://www.google.com/'))
})
