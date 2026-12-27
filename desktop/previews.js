// One application-wide LRU. Keys are WebContents objects, never URLs or tab ids.
function previews({maxBytes=4*1024*1024,maxItems=24,ttl=45000,now=Date.now}={}){
  const entries=new Map(),pending=new WeakMap()
  let bytes=0
  function drop(tab){
    const row=entries.get(tab)
    if(!row)return
    bytes-=row.image.length
    entries.delete(tab)
    clearTimeout(row.timer)
  }
  function forget(tab){
    drop(tab)
    pending.delete(tab)
  }
  function get(tab){
    const hit=entries.get(tab)
    if(hit&&hit.until>now()){
      entries.delete(tab)
      entries.set(tab,hit)
      return Promise.resolve(hit.image)
    }
    drop(tab)
    return pending.get(tab)||Promise.resolve()
  }
  function capture(tab){
    if(pending.has(tab))return pending.get(tab)
    drop(tab)
    const task=(async()=>{
      const shot=await tab.capturePage()
      if(pending.get(tab)!==task||tab.isDestroyed()||shot.isEmpty())return
      const {width,height}=shot.getSize()
      if(!width||!height)return
      const scale=Math.min(1,260/width,180/height)
      const image=shot.resize({width:Math.max(1,Math.round(width*scale)),
        height:Math.max(1,Math.round(height*scale))}).toJPEG(78)
      if(!image.length||image.length>maxBytes||maxItems<1)return
      while(entries.size>=maxItems||bytes+image.length>maxBytes)drop(entries.keys().next().value)
      const timer=setTimeout(()=>drop(tab),ttl)
      timer.unref()
      entries.set(tab,{image,timer,until:now()+ttl})
      bytes+=image.length
      return image
    })().catch(()=>undefined).finally(()=>{
      if(pending.get(tab)===task)pending.delete(tab)
    })
    pending.set(tab,task)
    return task
  }
  return {capture,get,forget}
}
module.exports={previews}
