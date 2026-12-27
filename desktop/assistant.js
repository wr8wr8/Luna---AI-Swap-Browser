function chatAddress(value){
  try{
    const url=new URL(value)
    return url.origin==='https://chatgpt.com'&&!url.username&&!url.password&&/^\/c\/[\w-]+\/?$/.test(url.pathname)
  }catch{return false}
}
function saveItem(lib,item){
  if(!['note','prompt','chat'].includes(item.kind))throw Error('Unknown kind')
  if(item.kind==='chat'&&!chatAddress(item.text))throw Error('Неверный адрес')
  const rows=lib.read('items').filter(x=>x.id!==item.id)
  const next={id:require('node:crypto').randomUUID(),title:String(item.title||'Без названия').slice(0,120),folder:String(item.folder||'').slice(0,80),kind:item.kind,text:String(item.text).slice(0,32000)}
  lib.save('items',[next,...rows])
}
async function draft(chat,text){
  if(typeof text!=='string'||!text.trim()||text.length>36000)throw Error('Проверьте длину текста')
  for(let i=0;i<30;i++){
    await new Promise(resolve=>setTimeout(resolve,300))
    if(chat.isDestroyed())return false
    const url=chat.getURL()
    if(!url.startsWith('https://chatgpt.com/'))continue
    const result=await chat.executeJavaScriptInIsolatedWorld(1003,[{code:`(()=>{
      if(location.origin!=='https://chatgpt.com'||location.pathname!=='/')return false
      const box=document.querySelector('#prompt-textarea[contenteditable=true], textarea#prompt-textarea')
      if(!box||!box.getClientRects().length||(box.value||box.innerText||'').trim())return false
      box.focus()
      return document.execCommand('insertText',false,${JSON.stringify(text)})
    })()`}])
    if(result)return true
  }
  return false
}
module.exports={chatAddress,saveItem,draft}
