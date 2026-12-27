const {app,BrowserWindow,ipcMain,powerMonitor,systemPreferences}=require('electron')
const {execFile}=require('node:child_process')
const path=require('node:path')
async function verifyUser(){
  if(process.platform==='darwin'&&systemPreferences.canPromptTouchID()){
    await systemPreferences.promptTouchID('открыть Luna')
    return true
  }
  if(process.platform!=='win32')return false
  const script=`
    $ErrorActionPreference='Stop'
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    $verifier=[Windows.Security.Credentials.UI.UserConsentVerifier,Windows.Security.Credentials.UI,ContentType=WindowsRuntime]
    $result=[Windows.Security.Credentials.UI.UserConsentVerificationResult,Windows.Security.Credentials.UI,ContentType=WindowsRuntime]
    $operation=$verifier::RequestVerificationAsync('Luna')
    $method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Length -eq 1 -and $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation*' } | Select-Object -First 1
    $task=$method.MakeGenericMethod($result).Invoke($null,@($operation))
    if($task.GetAwaiter().GetResult().ToString() -ne 'Verified'){exit 1}
    exit 0
  `
  return new Promise(resolve=>execFile(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:60000},err=>resolve(!err)))
}
function access(protection,ui,preload){
  let lockWindow,waiting,busy=false,locked=false,biometric=false,auto=0,reopen=[],generation=0
  function lock(){
    if(!protection.enabled())return Promise.resolve()
    if(locked){lockWindow?.focus();return waiting}
    locked=true
    generation++
    reopen=BrowserWindow.getAllWindows().filter(w=>w.isVisible())
    for(const w of reopen)w.hide()
    const w=lockWindow=new BrowserWindow({width:490,height:470,resizable:false,title:'Luna',backgroundColor:'#15151d',autoHideMenuBar:true,webPreferences:{sandbox:true,contextIsolation:true,preload}})
    w.webContents.on('will-navigate',e=>e.preventDefault())
    w.webContents.setWindowOpenHandler(()=>({action:'deny'}))
    w.loadFile(ui('lock.html'),{query:{bio:protection.ready&&biometric?'on':'off'}})
    w.on('closed',()=>{if(locked)app.quit()})
    return waiting=new Promise(resolve=>{
      const handler=async(e,op,value)=>{
        if(e.sender!==w.webContents||e.senderFrame!==w.webContents.mainFrame||busy)return
        busy=true
        const seq=generation
        try{
          if(op==='bio'){
            if(!protection.ready||!biometric||!await verifyUser())throw Error()
          }else await protection.unlock(value)
          if(seq!==generation||w.isDestroyed())throw Error()
          locked=false
          ipcMain.off('unlock',handler)
          w.close()
          for(const win of reopen)if(!win.isDestroyed())win.show()
          reopen=[]
          resolve()
        }catch{if(!w.isDestroyed())w.webContents.send('unlockError')}
        finally{busy=false}
      }
      ipcMain.on('unlock',handler)
    })
  }
  function install(){
    for(const event of ['lock-screen','suspend'])powerMonitor.on(event,()=>{generation++;lock()})
    setInterval(()=>{if(!locked&&auto&&powerMonitor.getSystemIdleTime()>=auto*60)lock()},10000).unref()
    app.on('browser-window-created',(_,win)=>{
      win.on('show',()=>{if(locked&&lockWindow&&win!==lockWindow&&!lockWindow.isDestroyed()){win.hide();lockWindow.focus()}})
    })
  }
  return {lock,install,get locked(){return locked},configure(state){auto=Number(state?.idleLock)||0;biometric=!!state?.biometric}}
}
module.exports={access}
