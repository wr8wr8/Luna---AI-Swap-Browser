// Linux only. Same local environment variables as profiles.cjs.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const os=require('node:os')
const path=require('node:path')
const {spawn}=require('node:child_process')
const {chromium}=require('playwright')
const wait=ms=>new Promise(r=>setTimeout(r,ms))

function memory(root){
  const tree=new Map()
  for(const name of fs.readdirSync('/proc').filter(n=>/^\d+$/.test(n))){
    try{
      const data=fs.readFileSync('/proc/'+name+'/status','utf8')
      const parent=Number(data.match(/^PPid:\s+(\d+)/m)[1])
      const anon=Number(data.match(/^RssAnon:\s+(\d+)/m)?.[1]||0)
      tree.set(Number(name),{parent,anon})
    }catch{/* exited */}
  }
  const members=new Set([root])
  for(const pid of members){
    for(const [child,info] of tree)if(info.parent===pid)members.add(child)
  }
  const kib=[...members].reduce((n,pid)=>n+(tree.get(pid)?.anon||0),0)
  return {processes:members.size,anonMiB:Number((kib/1024).toFixed(2))}
}

async function run(){
  const data=fs.mkdtempSync(path.join(os.tmpdir(),'luna-memory-'))
  const electron=spawn(process.env.ELECTRON,['--remote-debugging-port=0',path.resolve(__dirname,'../desktop')],{
    env:{...process.env,LUNA_TEST_DATA:data},stdio:'ignore'
  })
  let browser
  try{
    const portFile=path.join(data,'DevToolsActivePort')
    for(let i=0;i<100&&!fs.existsSync(portFile);i++)await wait(100)
    const port=fs.readFileSync(portFile,'utf8').split('\n')[0]
    browser=await chromium.connectOverCDP('http://127.0.0.1:'+port)
    const context=browser.contexts()[0]
    await wait(900)
    const home=context.pages().find(t=>t.url().endsWith('index.html'))
    await home.waitForSelector('article')
    if(process.argv.includes('--dashboard')){
      console.log("home",memory(electron.pid))
      const count=Number(process.env.PROFILE_COUNT||150)
      console.log(await home.evaluate(async(count)=>{
        state.profiles=Array.from({length:count},(_,i)=>({...state.profiles[0],name:'Test '+i,id:crypto.randomUUID(),last:i%2?null:{short:51,week:87,time:Date.now(),shortReset:Date.now()+720000}}))
        const begin=performance.now()
        render()
        const renderMs=performance.now()-begin
        await new Promise(r=>setTimeout(r,1200))
        const start=performance.now()
        for(let i=0;i<10;i++)redraw()
        return {renderMs,ms:performance.now()-start,nodes:document.querySelectorAll('section *').length,loaded:document.querySelectorAll('article .launch').length,height:document.querySelector('article').offsetHeight,count:document.querySelectorAll('article').length}
      },count))
      console.log(count,memory(electron.pid))
      if(count>=100){
        const cards=home.locator('article')
        await cards.last().scrollIntoViewIfNeeded()
        await cards.last().locator('.launch').waitFor({timeout:4000})
        assert.equal(await cards.last().locator('h3').innerText(),'Test '+(count-1))
        assert(await home.locator('article .launch').count()<40)
        await home.evaluate(()=>document.querySelector('article').focus())
        await home.waitForSelector('article:first-child .tool:focus',{timeout:3000})
        await home.evaluate(()=>{state.sorted=true;render();redraw()})
        await home.waitForSelector('article:first-child .meter',{timeout:3000})
        assert.equal(await cards.first().locator('.meter strong').first().textContent(),'51%')
        await home.evaluate(()=>{
          window.pinReads=0
          const original=api
          api=(op,...args)=>{if(op==='pins')window.pinReads++;return original(op,...args)}
          hub()
        })
        await home.waitForSelector('#hub .orbit:first-child time')
        const reads=await home.evaluate(()=>pinReads)
        assert(reads>0&&reads<40)
        const last=home.locator('#hub .orbit').last()
        await last.scrollIntoViewIfNeeded()
        await last.locator('time').first().waitFor({timeout:5000})
        assert(await home.evaluate(()=>pinReads)>reads)
        console.log('Verified card remount, focus, sorting, GPT Hub and on-demand pins')
      }
      await home.close()
      return
    }
    await home.evaluate(()=>{state.start='new';return launch({...state.profiles[0],device:3})})
    const win=context.pages().find(t=>t.url().endsWith('browser.html'))
    async function measure(){
      await wait(2000)
      console.log({tabs:await win.locator('[role=tab]').count(),...memory(electron.pid)})
    }
    await measure()
    for(let i=0;i<9;i++){
      await win.evaluate(()=>bar.send('new'))
      await wait(300)
    }
    await measure()
    await home.close()
  }finally{
    await browser?.close()
    if(electron.exitCode===null)electron.kill()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
