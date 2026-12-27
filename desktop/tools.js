const {dialog,app,shell}=require('electron')
const {bookmarks,valid}=require('./library')
const fs=require('node:fs/promises')
async function bookmarkFile(w,mode,marks){
  if(mode==='export'){
    const {filePath}=await dialog.showSaveDialog(w,{defaultPath:'Luna-bookmarks.json'})
    if(filePath)await fs.writeFile(filePath,JSON.stringify(marks,null,2))
    return marks
  }
  const {filePaths}=await dialog.showOpenDialog(w,{filters:[{name:'JSON',extensions:['json']}]})
  if(!filePaths.length)return marks
  if((await fs.stat(filePaths[0])).size>8*1024*1024)throw Error('Файл больше 8 МБ')
  return bookmarks([...marks,...bookmarks(JSON.parse(await fs.readFile(filePaths[0],'utf8')))])
}
async function capture(w,t,mode){
  let bytes
  if(mode==='full'){
    const debug=t.debugger
    if(debug.isAttached())throw Error('Закройте инструменты разработчика')
    debug.attach('1.3')
    try{
      const {cssContentSize:{width,height}}=await debug.sendCommand('Page.getLayoutMetrics')
      if(width*height>36000000||height>30000)throw Error('Страница слишком велика для полного снимка')
      const shot=await debug.sendCommand('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}})
      bytes=Buffer.from(shot.data,'base64')
    }finally{if(debug.isAttached())debug.detach()}
  }else bytes=(await t.capturePage()).toPNG()
  const {filePath}=await dialog.showSaveDialog(w,{defaultPath:'Luna.png',filters:[{name:'PNG',extensions:['png']}]})
  if(filePath)await fs.writeFile(filePath,bytes)
}
function tasks(tabs){
  const stats=app.getAppMetrics()
  return tabs.map(t=>{
    const pid=t.getOSProcessId()
    const proc=stats.find(x=>x.pid===pid)
    return {title:t.getTitle(),id:t.id,pid,mb:Math.round((proc?.memory.workingSetSize||0)/1024),cpu:(proc?.cpu.percentCPUUsage||0).toFixed(1)}
  })
}
async function pageTool(w,t,kind,show){
  if(!valid(t.getURL()))throw Error('Сначала откройте сайт')
  if(['full','visible'].includes(kind))return capture(w,t,kind)
  if(kind==='pip'){
    const result=await t.executeJavaScript(`(async()=>{
      if(document.pictureInPictureElement){await document.exitPictureInPicture();return true}
      const video=[...document.querySelectorAll('video')].find(v=>v.readyState>0&&!v.disablePictureInPicture)
      if(!video)return false
      await video.requestPictureInPicture();return true
    })()`,true)
    if(!result)throw Error('Нет подходящего видео')
    return
  }
  const text=await t.executeJavaScript("(document.querySelector('article,main')||document.body).innerText.slice(0,160000)")
  if(typeof text==='string'&&!t.isDestroyed())show('reader',{title:t.getTitle(),text})
}
module.exports={bookmarkFile,pageTool,tasks,reveal:file=>shell.showItemInFolder(file)}
