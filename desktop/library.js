const fs=require('node:fs')
const path=require('node:path')
function valid(url){
  try{
    const u=new URL(url)
    return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password&&url.length<8192
  }catch{return false}
}
function bookmarks(rows){
  if(!Array.isArray(rows))throw Error('Требуется JSON со списком закладок')
  const seen=new Set()
  return rows.filter(x=>{
    if(!x||!valid(x.url)||seen.has(x.url))return false
    seen.add(x.url);return true
  }).map(x=>({url:x.url,title:String(x.title||x.url).slice(0,180),folder:String(x.folder||'').slice(0,80)}))
}
function library(root,p,privateMode){
  const file=key=>path.join(root,p.id+'.'+key+'.json')
  const cache={}
  function read(key){
    if(cache[key])return cache[key]
    if(!privateMode&&fs.existsSync(file(key))){
      try{
        const list=JSON.parse(fs.readFileSync(file(key),'utf8'))
        if(Array.isArray(list))return cache[key]=list
      }catch{}
    }
    return cache[key]=[]
  }
  function save(key,rows){
    cache[key]=rows
    if(privateMode)return
    const name=file(key)
    fs.writeFileSync(name+'.tmp',JSON.stringify(rows),{mode:0o600})
    fs.renameSync(name+'.tmp',name)
  }
  function visit(url,title){
    if(!p.remember||!valid(url))return
    const list=read('history')
    if(list[0]?.url===url)list.shift()
    list.unshift({url,title:title||url,time:Date.now()})
    save('history',list.slice(0,3000))
  }
  function snapshot(tabs,active){
    if(privateMode||p.start!=='restore')return
    const entries=tabs.map(t=>({url:t.sleeping||t.failed||t.getURL(),active:t===active,pinned:!!t.pinned,group:t.group||'',space:t.space||''}))
    const safe=entries.filter(x=>valid(x.url))
    if(safe.length || !tabs.some(t=>t.isLoading()))save('session',safe)
  }
  return {save,read,visit,snapshot}
}
function downloads(ses,lib,notice){
  const jobs=new Map()
  const records=lib.read('downloads')
  const send=()=>{
    try{lib.save('downloads',records.slice(0,100))}catch{notice('Не удалось записать список загрузок')}
  }
  function start(event,item){
    const id=require('node:crypto').randomUUID()
    const row={id,title:item.getFilename(),time:Date.now()}
    jobs.set(id,{item,row})
    item.once('done',(_,state)=>{
      jobs.delete(id)
      records.unshift({...row,state,path:item.getSavePath()})
      send()
      notice(state==='completed'?'Загрузка завершена':'Загрузка остановлена')
    })
    notice('Загрузка · '+row.title)
  }
  ses.on('will-download',start)
  return {
    list:()=>[...Array.from(jobs.values(),({item,row})=>({...row,received:item.getReceivedBytes(),total:item.getTotalBytes(),paused:item.isPaused(),state:'loading'})),...records],
    change(id,op){
      const job=jobs.get(id)
      if(!job)return
      if(op==='cancel')job.item.cancel()
      if(op==='toggle')job.item.isPaused()?job.item.resume():job.item.pause()
    },
    clear(){records.length=0;send()},
    close(){ses.off('will-download',start);for(const {item} of jobs.values())item.cancel()}
  }
}
module.exports={library,downloads,bookmarks,valid}
