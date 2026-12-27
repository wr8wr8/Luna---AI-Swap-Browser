let serial=0
function dormant(row){
  const title=row.title||new URL(row.url).hostname
  let muted=!!row.muted
  return {
    id:row.id||--serial,sleeping:row.url,pinned:!!row.pinned,space:row.space||0,group:row.group||0,
    getTitle:()=>title,getURL:()=>'',getOSProcessId:()=>-1,isAudioMuted:()=>muted,setAudioMuted:v=>muted=v,
    close(){},isDestroyed:()=>false
  }
}
function freeze(t){
  return dormant({title:t.getTitle(),id:t.id,url:t.getURL(),muted:t.isAudioMuted(),pinned:t.pinned,space:t.space,group:t.group})
}
module.exports={freeze,dormant}
