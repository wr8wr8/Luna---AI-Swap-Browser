let serial=0
function dormant(row){
  const title=row.title||new URL(row.url).hostname
  let muted=!!row.muted
  return {
    id:row.id||--serial,sleeping:row.url,pinned:!!row.pinned,space:row.space||0,group:row.group||0,
    getTitle:()=>title,getURL:()=>'',getOSProcessId:()=>-1,isAudioMuted:()=>muted,setAudioMuted:v=>muted=v,
    isLoading:()=>false,close(){},isDestroyed:()=>false
  }
}
function freeze(t){
  return dormant({title:t.getTitle(),id:t.id,url:t.getURL(),muted:t.isAudioMuted(),pinned:t.pinned,space:t.space,group:t.group})
}
function blankSlot(t){
  return {...dormant({title:'Новая вкладка',id:t.id,url:'',muted:t.isAudioMuted(),
    pinned:t.pinned,space:t.space,group:t.group}),blank:true}
}
async function canPark(t,background){
  const eligible=()=>background(t)&&!t.isDestroyed()&&!t.pinned&&!t.isLoading()&&
    t.blankURL===t.getURL()&&!!t.blankURL&&t.navigationHistory.length()===1
  if(!eligible())return false
  const idle=await t.executeJavaScript("document.querySelector('form input')?.value===''&&!document.querySelector('dialog[open]')")
  return idle&&eligible()
}
module.exports={freeze,dormant,blankSlot,canPark}
