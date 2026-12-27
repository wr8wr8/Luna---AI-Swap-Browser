// Linux only. Same local environment variables as profiles.cjs.
const fs=require('node:fs')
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
      console.log(await home.evaluate(async()=>{
        state.profiles=Array.from({length:150},(_,i)=>({...state.profiles[0],name:'Test '+i,id:crypto.randomUUID(),last:i%2?null:{short:51,week:87,time:Date.now(),shortReset:Date.now()+720000}}))
        render()
        await new Promise(r=>setTimeout(r,1200))
        const start=performance.now()
        for(let i=0;i<10;i++)redraw()
        return {ms:performance.now()-start,count:document.querySelectorAll('article').length}
      }))
      console.log("150",memory(electron.pid))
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
