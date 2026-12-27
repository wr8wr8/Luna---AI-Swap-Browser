// Linux only. Same local environment variables as profiles.cjs.
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {spawn}=require('node:child_process')
const {chromium}=require('playwright')
const wait=ms=>new Promise(r=>setTimeout(r,ms))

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
    const assert=require('node:assert/strict')
    await home.evaluate(()=>{
      const original=api
      api=(op,...args)=>{
        if(op==='version')return Promise.resolve('1.0.0-beta.5')
        if(op==='releaseCheck')return Promise.resolve({tag:'v1.0.0-beta.6',bytes:109060000,name:'Luna-v1.0.0-beta.6-Portable-mac-arm64.zip'})
        if(op==='releaseDownload')return new Promise(resolve=>{showProgress(52);setTimeout(()=>resolve(true),500)})
        return original(op,...args)
      }
      release.version='1.0.0-beta.5'
    })
    await home.locator('#releaseToast .accept').click({timeout:8000})
    await home.waitForSelector('#releases.hasRelease')
    assert(await home.evaluate(()=>state.autoUpdates))
    await wait(450)
    if(process.env.LUNA_SHOTS)await home.screenshot({path:'/workspace/Luna-notification.png'})
    await home.locator('#releaseToast .accept').click()
    await home.waitForSelector('#releaseCard')
    await wait(450)
    if(process.env.LUNA_SHOTS)await home.screenshot({path:'/workspace/Luna-updates.png'})
    await home.getByText('Пропустить версию',{exact:true}).click()
    assert.equal(await home.evaluate(()=>state.skipRelease),'v1.0.0-beta.6')
    await home.getByText('Вернуть уведомления',{exact:true}).click()
    await home.locator('#releaseCard .accept').click()
    await home.waitForSelector('#releaseCard progress[value="52"]',{timeout:2000})
    await home.getByText('Архив проверен',{exact:true}).waitFor()
    await home.locator('[data-key="autoUpdates"]').uncheck()
    assert.equal(await home.evaluate(()=>state.autoUpdates),false)
    console.log('Update notification, skip, progress, completion and opt-out passed')
    await home.close()
  }finally{
    await browser?.close()
    if(electron.exitCode===null)electron.kill()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
