const path=require('node:path')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const repo='wr8wr8/Luna---AI-Swap-Browser'
const releases='https://github.com/'+repo+'/releases'
const endpoint='https://api.github.com/repos/'+repo+'/releases?per_page=30'
const targets={'darwin-arm64':'mac-arm64','darwin-x64':'mac-x64','win32-x64':'windows-x64'}
function version(tag){
  const match=/^v(0|[1-9]\d{0,6})\.(0|[1-9]\d{0,6})\.(0|[1-9]\d{0,6})(?:-beta\.([1-9]\d{0,6}))?$/.exec(tag)
  if(match)return [...match.slice(1,4).map(Number),match[4]?Number(match[4]):Infinity]
}
function higher(a,b){
  for(let i=0;i<4;i++)if(a[i]!==b[i])return a[i]>b[i]
  return false
}
function candidate(rows,current,target,beta,installed=false){
  let best=version('v'+current),result=null
  if(!best||!Array.isArray(rows))throw Error('Неверные данные релиза')
  for(const row of rows){
    const tag=row?.tag_name
    const next=typeof tag==='string'&&version(tag)
    if(!next||row.draft||(!beta&&(row.prerelease||next[3]!==Infinity))||!higher(next,best))continue
    const name=installed?'Luna-'+tag+'-'+target+'.dmg':'Luna-'+tag+'-Portable-'+target+'.zip'
    const url=releases+'/download/'+tag+'/'+name
    const asset=Array.isArray(row.assets)&&row.assets.find(a=>a.name===name&&a.browser_download_url===url&&
      a.state==='uploaded'&&Number.isSafeInteger(a.size)&&a.size>0&&a.size<=512*1024*1024&&/^sha256:[0-9a-f]{64}$/.test(a.digest))
    if(!asset)continue
    best=next
    result={tag,name,url,bytes:asset.size,digest:asset.digest.slice(7)}
  }
  return result
}
async function verify(file,asset){
  const hash=createHash('sha256')
  let size=0
  for await(const chunk of fs.createReadStream(file)){
    size+=chunk.length
    if(size>asset.bytes)return false
    hash.update(chunk)
  }
  return size===asset.bytes&&hash.digest('hex')===asset.digest
}
function updater({app,session,shell},current,target=targets[process.platform+'-'+process.arch],installed=false){
  let net,offer,active,checking=false,saved,waiting
  function transport(){
    if(!net){
      net=session.fromPartition('luna-updates',{cache:false})
      net.on('will-download',(event,item)=>{
        const handler=waiting
        waiting=null
        if(handler)handler(event,item)
        else event.preventDefault()
      })
      net.webRequest.onBeforeRequest((d,cb)=>{
        const u=new URL(d.url)
        const ok=['https://api.github.com','https://github.com','https://release-assets.githubusercontent.com','https://objects.githubusercontent.com'].includes(u.origin)
        cb({cancel:!ok})
      })
    }
    return net
  }
  async function check(beta){
    if(active||checking)throw Error('Дождитесь окончания операции')
    if(!target)throw Error('Для этой платформы нет portable-сборки')
    checking=true
    offer=null
    try{
      const response=await transport().fetch(endpoint,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Accept:'application/vnd.github+json'}})
      if(!response.ok)throw Error('GitHub · HTTP '+response.status)
      offer=candidate(await response.json(),current,target,beta===true,installed)
      return offer&&{tag:offer.tag,bytes:offer.bytes,name:offer.name}
    }finally{checking=false}
  }
  async function download(tag,progress){
    if(!offer||offer.tag!==tag||active||checking)throw Error('Проверьте версию ещё раз')
    const asset=offer
    const ses=transport()
    const job=active={cancelled:false}
    let file,dir
    try{
      dir=await fs.promises.mkdtemp(path.join(app.getPath('downloads'),'Luna-'))
      file=path.join(dir,asset.name+'.part')
      await new Promise((resolve,reject)=>{
        let timer
        function stop(error){
          clearTimeout(timer)
          waiting=null
          if(error)reject(error)
          else resolve()
        }
        function start(event,item){
          if(item.getURLChain()[0]!==asset.url||item.getTotalBytes()>asset.bytes){
            event.preventDefault()
            return stop(Error('Неверный архив GitHub'))
          }
          item.setSavePath(file)
          job.item=item
          item.on('updated',()=>{
            if(item.getReceivedBytes()>asset.bytes)item.cancel()
            else progress(Math.floor(100*item.getReceivedBytes()/asset.bytes))
          })
          item.once('done',(_,state)=>stop(state==='completed'?null:Error('Загрузка прервана')))
        }
        job.abort=()=>{
          if(job.item)job.item.cancel()
          else stop(Error('Загрузка прервана'))
        }
        if(job.cancelled)return job.abort()
        waiting=start
        timer=setTimeout(()=>job.abort(),300000)
        try{ses.downloadURL(asset.url)}catch(e){stop(e)}
      })
      job.item=null
      progress(100)
      if(!await verify(file,asset))throw Error('SHA-256 архива не совпадает с данными GitHub')
      if(job.cancelled)return false
      const final=path.join(dir,asset.name)
      await fs.promises.rename(file,final)
      saved=final
      file=null
      return true
    }catch(error){
      if(job.cancelled)return false
      throw error
    }finally{
      if(file)await fs.promises.unlink(file).catch(()=>{})
      if(file&&dir)await fs.promises.rmdir(dir).catch(()=>{})
      active=null
    }
  }
  return {check,download,get active(){return !!active},
    cancel(){if(active){active.cancelled=true;active.abort?.()}},
    reveal(){if(saved)shell.showItemInFolder(saved)},
    notes(){return shell.openExternal(offer?releases+'/tag/'+offer.tag:releases)}}
}
module.exports={updater,candidate,verify,endpoint,targets}
