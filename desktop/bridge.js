const {contextBridge,ipcRenderer:ipc}=require('electron')
if(location.protocol==='file:'&&location.pathname.endsWith('/index.html')){
 contextBridge.exposeInMainWorld('native',{call:(path,data)=>ipc.invoke('luna',path,data),settings:f=>ipc.on("settings",(_,action)=>f(action))})
}else if(location.protocol==='file:'&&location.pathname.endsWith('/browser.html')){
 contextBridge.exposeInMainWorld('bar',{
   panel:f=>ipc.on('panel',(_,kind,data)=>f(kind,data)),
   bounds:f=>ipc.on('bounds',(_,data)=>f(data)),
   thumbnail:f=>ipc.on('thumbnail',(_,id,image)=>f(id,image)),
   send:(a,b)=>ipc.send('action',a,b),find:f=>ipc.on('find',()=>f()),notice:f=>ipc.on("notice",(_,s)=>f(s)),update:f=>ipc.on('tabs',(_,s)=>f(s))})
}
