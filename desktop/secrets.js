const {dialog,powerMonitor}=require('electron')
const {createVault}=require('./vault')
const fs=require('node:fs/promises')
function setupVault(file,w,getActive,show,notify,privateMode){
  let showing=false
  const getOrigin=()=>{
    try{
      const url=new URL(getActive().getURL())
      return url.protocol==='https:'?url.origin:''
    }catch{return ''}
  }
  function render(error){
    if(w.isDestroyed())return
    showing=true
    show('vault',{...vault.describe(getOrigin()),error,privateMode})
  }
  const vault=createVault(file,()=>{if(showing)render()})
  powerMonitor.on('lock-screen',vault.lock)
  powerMonitor.on('suspend',vault.lock)
  w.once('closed',()=>{
    showing=false
    powerMonitor.removeListener('lock-screen',vault.lock)
    powerMonitor.removeListener('suspend',vault.lock)
    vault.lock()
  })
  async function command({op,id,origin,login,secret}={}){
    if(privateMode)return render()
    try{
      if(op==='lock')return vault.lock()
      if(op==='unlock')await vault.unlock(secret)
      if(op==='export'){
        const {filePath}=await dialog.showSaveDialog(w,{defaultPath:'Luna-backup.lunavault'})
        if(filePath)await fs.writeFile(filePath,vault.backup(),{mode:0o600,flag:'wx'})
      }
      if(op==='import'){
        const {filePaths}=await dialog.showOpenDialog(w,{filters:[{name:'Luna Vault',extensions:['lunavault']}]})
        if(!filePaths.length)return
        if((await fs.stat(filePaths[0])).size>8388608)throw Error('Недопустимый размер файла')
        await vault.unlock(secret,await fs.readFile(filePaths[0]))
      }
      if(op==='delete')vault.remove(id)
      if(op==='save'||op==='fill'){
        if(!origin||origin!==getOrigin())throw Error('Адрес изменился. Откройте хранилище ещё раз.')
        if(op==='save')vault.add(origin,login,secret)
        else{
          const target=getActive()
          const row=vault.lookup(getOrigin(),id)
          const data=JSON.stringify([row.origin,row.login,row.secret])
          const ok=await target.executeJavaScriptInIsolatedWorld(1002,[{code:`(()=>{
            const [site,user,pw]=${data}
            if(location.origin!==site||!isSecureContext)return false
            const visible=n=>n&&!n.disabled&&!n.readOnly&&n.getClientRects().length&&getComputedStyle(n).visibility==='visible'
            const fields=[...document.querySelectorAll('input[type=password]:not([autocomplete=new-password])')].filter(visible)
            if(fields.length!==1)return false
            const field=fields[0]
            if(field.form&&new URL(field.form.action||location.href).origin!==site)return false
            const name=[...(field.form||document).querySelectorAll('input[autocomplete=username],input[type=email],input[type=text],input:not([type])')].find(visible)
            function put(n,v){n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))}
            if(name&&user)put(name,user)
            if(field.isConnected&&visible(field)){put(field,pw);return true}
            return false
          })()`}])
          if(!ok)throw Error('Нужна однозначная форма входа на том же сайте')
          show(null);return
        }
      }
      if(!op||showing)render()
    }catch(e){if(showing)render(op==='fill'?'Проверьте адрес и наличие единственной формы входа':e.message?.startsWith('Error invoking')?'Действие недоступно':e.message?.slice(0,120))}
  }
  return {command,hide(){showing=false}}
}
module.exports={setupVault}
