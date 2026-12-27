// End-to-end test. Set ELECTRON and LUNA_CORE to a local Electron executable and
// the release Rust core. Place luna-mcp next to the core. Requires playwright.
const assert=require('node:assert/strict')
const test=require('node:test')
const {spawn}=require('node:child_process')
const path=require('node:path')
const os=require('node:os')
const fs=require('node:fs')
const {createInterface}=require('node:readline')
const {chromium}=require('playwright')
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function client({command,session}){
  const child=spawn(command,[],{env:{...process.env,LUNA_SESSION:session}})
  let id=0
  const lines=createInterface({input:child.stdout})
  function request(method,params={}){
    return new Promise(resolve=>{
      lines.once('line',line=>resolve(JSON.parse(line)))
      child.stdin.write(JSON.stringify({jsonrpc:'2.0',method,id:++id,params})+'\n')
    })
  }
  return {request,call:async(name,args={})=>(await request('tools/call',{name,arguments:args})).result,stop:()=>child.stdin.end()}
}
test('Two clients and a human profile are isolated; restore loads on demand',{timeout:45000},async teardown=>{
  const data=fs.mkdtempSync(path.join(os.tmpdir(),'luna-browser-e2e-'))
  const electron=spawn(process.env.ELECTRON,['--remote-debugging-port=0',path.resolve(__dirname,'../desktop')],{
    env:{...process.env,LUNA_TEST_DATA:data},stdio:'ignore'
  })
  teardown.after(()=>{if(electron.exitCode===null)electron.kill()})
  const portFile=path.join(data,'DevToolsActivePort')
  for(let n=0;n<100&&!fs.existsSync(portFile);n++)await delay(100)
  const port=fs.readFileSync(portFile,'utf8').split('\n')[0]
  const browser=await chromium.connectOverCDP('http://127.0.0.1:'+port)
  const context=browser.contexts()[0]
  const dashboard=()=>context.pages().find(t=>t.url().endsWith('index.html'))
  for(let n=0;n<100&&!dashboard();n++)await delay(100)
  const home=dashboard()
  await home.waitForSelector('article')
  const id=await home.evaluate(()=>state.profiles[0].id)
  const rows=Array.from({length:50},(_,i)=>({url:'https://personal.test/'+i,active:i===24}))
  fs.writeFileSync(path.join(data,id+'.session.json'),JSON.stringify(rows))
  const seen=[]
  await context.route('https://personal.test/**',r=>{
    seen.push(new URL(r.request().url()).pathname)
    return r.fulfill({contentType:'text/html',body:'<h1>Local user</h1>'})
  })
  await context.route('https://agent.test/**',r=>r.fulfill({contentType:'text/html',body:
    '<h1>Demo</h1><input type=text><button onclick="document.querySelector(\'h1\').innerText=document.querySelector(\'input\').value">Change</button>'}))
  await home.evaluate(()=>{state.start='restore';state.preview=true;return launch({...state.profiles[0],device:3})})
  const win=context.pages().find(t=>t.url().endsWith('browser.html'))
  await win.waitForSelector('[role=tab]:nth-child(50)')
  await delay(500)
  assert.deepEqual(seen.filter(x=>x!=='/favicon.ico'),['/24'])
  await win.locator('[role=tab]').first().click()
  await delay(500)
  assert(seen.includes('/0'))
  const previous=win.locator('[role=tab]').nth(24)
  await previous.hover()
  await win.waitForSelector('.thumb:not([hidden])',{timeout:3500})
  assert(await win.evaluate(()=>document.querySelector('.thumb').src.startsWith('data:image/jpeg;base64,')))
  await win.locator('nav').hover()
  await win.waitForSelector('.thumb[hidden]',{state:'attached',timeout:2000})
  const setup=edit=>home.evaluate(edit=>api('agentStart',{origins:'https://agent.test',label:edit?'Editor':'Viewer',edit}),edit)
  const first=await setup(true),second=await setup(false)
  if(process.env.LUNA_CODEX_TEST==='1'){
    // Keep the session tokens off command lines and out of test logs.
    await new Promise((resolve,reject)=>{
      const cli=spawn('python3',[path.join(__dirname,'codex_inventory.py')],{
        stdio:['pipe','inherit','inherit'],timeout:20000
      })
      cli.on('error',reject)
      cli.on('exit',code=>code===0?resolve():reject(Error('MCP inventory failed')))
      cli.stdin.end(JSON.stringify([first,second]))
    })
  }
  if(process.env.CLAUDE_CLI){
    const config=await home.evaluate(rows=>({
      mcpServers:Object.assign({},...rows.map(row=>claudeServer(row.id,row)))
    }),[first,second])
    assert.equal(Object.keys(config.mcpServers).length,2)
    await new Promise((resolve,reject)=>{
      const cli=spawn('python3',[path.join(__dirname,'claude_inventory.py')],{
        stdio:['pipe','inherit','inherit'],timeout:30000
      })
      cli.on('error',reject)
      cli.on('exit',code=>code===0?resolve():reject(Error('Claude handshake failed')))
      cli.stdin.end(JSON.stringify(config))
    })
  }
  const a=client(first),b=client(second)
  teardown.after(()=>{a.stop();b.stop()})
  await Promise.all([a.request('initialize'),b.request('initialize')])
  await delay(600)
  assert.equal((await a.request('tools/list')).result.tools.length,17)
  assert.equal((await b.request('tools/list')).result.tools.length,15)
  assert(!(await a.call('snapshot')).isError)
  assert(!(await a.call('fill',{index:1,text:'Hello'})).isError)
  assert(!(await a.call('click',{index:2})).isError)
  assert((await a.call('text')).content[0].text.includes('Hello'))
  assert(!(await b.call('text')).content[0].text.includes('Hello'))
  assert((await a.call('navigate',{url:'https://unauthorized.test/'})).isError)
  assert((await a.call('select_tab',{tab:await win.evaluate(()=>current)})).isError)
  assert((await b.call('select_tab',{tab:JSON.parse((await a.call('tabs')).content[0].text)[0].tab})).isError)
  assert((await b.call('click',{index:2})).isError)
  assert((await a.call('screenshot')).content[0].data.length>0)
  await home.evaluate(id=>api('agentPause',id),first.id)
  assert((await a.call('text')).isError)
  await home.evaluate(id=>api('agentStop',id),first.id)
  assert(!(await b.call('text')).isError)
  await home.evaluate(id=>api('agentStop',id),second.id)
  assert(await win.isVisible('nav'))
  const blanks=()=>context.pages().filter(t=>t.url().includes('/blank.html?'))
  const add=async()=>{
    const ready=context.waitForEvent('page')
    await win.evaluate(()=>bar.send('new'))
    const page=await ready
    await page.waitForSelector('form input')
    return page
  }
  const draft=await add()
  await draft.locator('form input').fill('keep this query')
  const empty=await add()
  await win.waitForSelector("[role=tab]:nth-child(52)")
  const original=await win.evaluate(()=>current)
  await add()
  for(let n=0;n<50&&!empty.isClosed();n++)await delay(100)
  assert(empty.isClosed())
  assert.equal(await draft.locator('form input').inputValue(),'keep this query')
  const wake=context.waitForEvent('page')
  await win.evaluate(id=>bar.send('select',id),original)
  const restored=await wake
  await restored.waitForSelector('form input')
  assert.equal(await restored.locator('form input').inputValue(),'')
  assert(blanks().includes(draft))
  // Delay fixtures so a concurrent second reader would be observable.
  let pending=0,peak=0,calls=0
  await context.route('https://chatgpt.com/codex/settings/usage',async route=>{
    const value=++calls===1?76:38
    peak=Math.max(peak,++pending)
    await delay(500)
    await route.fulfill({contentType:'text/html',body:
      '<p>5-hour usage limit</p><p>'+value+'% left</p><p>Resets in 1h</p><p>Weekly usage limit</p><p>30% left</p><p>Resets in 2d</p>'})
    pending--
  })
  await home.evaluate(async()=>{
    state.start='new'
    for(const p of state.profiles.slice(1,3)){
      p.poll=true;p.archive=true;p.device=3
      await launch(p)
    }
  })
  await home.waitForFunction(()=>state.profiles.slice(1,3).every(p=>p.last?.week===30),null,{timeout:12000,polling:150})
  assert.equal(peak,1)
  assert.equal(calls,2)
  assert.deepEqual(await home.evaluate(()=>state.profiles.slice(1,3).map(p=>p.last.short)),[76,38])
  await context.pages().filter(p=>p.url().endsWith("browser.html")).at(-1).evaluate(()=>bar.send("home"))
  await home.evaluate(()=>hub())
  const row=home.locator('#hub .orbit').nth(1)
  await row.locator('summary').click()
  await row.getByText('5 ч 76%',{exact:false}).first().waitFor({timeout:3000})
  const clock=row.locator('time').first()
  const before=await clock.textContent()
  await home.waitForFunction(value=>document.querySelectorAll("#hub .orbit")[1].querySelector("time").textContent!==value,before,{timeout:5000})
  assert.notEqual(await clock.textContent(),before)
  await home.close()
})
