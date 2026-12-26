document.querySelector('h3').textContent='☾  Luna   /   '+config.name
const input=document.querySelector('input'),section=document.querySelector('section')
async function show(){
 const q=input.value.trim().toLowerCase()
 const tabs=await chrome.tabs.query({})
 section.replaceChildren()
 function item(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{await fn();window.close()};section.append(b)}
 for(const t of tabs.filter(t=>(t.title+' '+t.url).toLowerCase().includes(q)))item((t.discarded?'☾  ':'↗  ')+t.title,async()=>{await chrome.tabs.update(t.id,{active:true});await chrome.windows.update(t.windowId,{focused:true})})
 if(q)item('Открыть · '+q,()=>chrome.tabs.create({url:searchLink(config.engine,input.value)}))
 for(const [name,url] of [['Сохранённые пароли','chrome://password-manager/passwords'],['Горячие клавиши','chrome://extensions/shortcuts'],['Настройки','chrome://settings/']])item(name,()=>chrome.tabs.create({url}))
}
input.oninput=show;input.onkeydown=e=>{if(e.key==='Enter')section.firstChild?.click()};show()
