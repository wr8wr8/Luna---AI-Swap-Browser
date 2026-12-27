const {contextBridge,ipcRenderer:ipc}=require('electron')
if(location.protocol==='file:'&&location.pathname.endsWith('/index.html')){
 contextBridge.exposeInMainWorld('native',{call:(path,data)=>ipc.invoke('luna',path,data),progress:f=>{ipc.on('update-progress',(_,value)=>f(value))},status:f=>{ipc.on('profile-status',(_,id,value)=>f(id,value))},settings:f=>ipc.on("settings",(_,action)=>f(action))})
}else if(location.protocol==='file:'&&location.pathname.endsWith('/browser.html')){
 contextBridge.exposeInMainWorld('bar',{
   sources:f=>ipc.on('sources',(_,rows)=>f(rows)),panel:f=>ipc.on('panel',(_,kind,data)=>f(kind,data)),
   bounds:f=>ipc.on('bounds',(_,data)=>f(data)),
   thumbnail:f=>ipc.on('thumbnail',(_,id,image)=>f(id,image)),
   send:(a,b)=>ipc.send('action',a,b),find:f=>ipc.on('find',()=>f()),notice:f=>ipc.on("notice",(_,s)=>f(s)),update:f=>ipc.on('tabs',(_,s)=>f(s))})
}
if(location.protocol==='file:'&&location.pathname.endsWith('/lock.html')){
 contextBridge.exposeInMainWorld('gate',{open:(op,value)=>ipc.send('unlock',op,value),failed:f=>ipc.on('unlockError',f)})
}
