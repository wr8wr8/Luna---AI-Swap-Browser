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
