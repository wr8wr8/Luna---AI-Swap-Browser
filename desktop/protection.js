const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const {createVault}=require('./vault')
const magic=Buffer.from('LUNADATA1')
const allowed=/^(settings|[a-f0-9-]{32,48}\.(bookmarks|session|history|downloads|reports|items))\.json$/
function protection(root){
  const keyFile=path.join(root,'master.lunavault')
  const enabled=()=>fs.existsSync(keyFile)||fs.existsSync(path.join(root,'protected.flag'))
  let key
  function encode(name,rows){
    const text=JSON.stringify(rows)
    if(!enabled())return Buffer.from(text)
    if(!key)throw Error('Luna заблокирована')
    const nonce=crypto.randomBytes(12)
    const cipher=crypto.createCipheriv('aes-256-gcm',key,nonce)
    cipher.setAAD(Buffer.from(name))
    const data=Buffer.concat([cipher.update(text,'utf8'),cipher.final()])
    return Buffer.concat([magic,nonce,cipher.getAuthTag(),data])
  }
  function read(file){
    const buf=fs.readFileSync(file)
    if(!buf.subarray(0,9).equals(magic)){
      if(enabled()&&key&&fs.existsSync(path.join(root,'protected.flag')))throw Error('Файл данных без защиты')
      return JSON.parse(buf.toString())
    }
    if(!key)throw Error('Luna заблокирована')
    const cipher=crypto.createDecipheriv('aes-256-gcm',key,buf.subarray(9,21))
    cipher.setAAD(Buffer.from(path.basename(file)))
    cipher.setAuthTag(buf.subarray(21,37))
    return JSON.parse(Buffer.concat([cipher.update(buf.subarray(37)),cipher.final()]).toString())
  }
  function write(file,value){
    const name=path.basename(file)
    if(!allowed.test(name))throw Error('Unsupported file')
    const bytes=encode(name,value)
    fs.writeFileSync(file+'.tmp',bytes,{mode:0o600})
    fs.renameSync(file+'.tmp',file)
  }
  async function unlock(pass,create=false){
    if(create===enabled())throw Error('Проверьте состояние защиты')
    if(!create&&!fs.existsSync(keyFile))throw Error('Master key unavailable')
    const staged=keyFile+'.'+crypto.randomUUID()
    const vault=createVault(create?staged:keyFile)
    try{
      await vault.unlock(pass)
      const row=vault.describe().rows[0]
      if(!row&&!create)throw Error('Нет ключа профилей')
      if(create)vault.add('https://luna.invalid','profiles',crypto.randomBytes(32).toString('base64'))
      const next=Buffer.from(vault.lookup('https://luna.invalid',vault.describe().rows[0].id).secret,'base64')
      if(create)fs.renameSync(staged,keyFile)
      if(key&&!crypto.timingSafeEqual(key,next))throw Error('Хранилище изменилось')
      key?.fill(0)
      key=next
      const flag=path.join(root,'protected.flag')
      if(!fs.existsSync(flag)){
        for(const name of fs.readdirSync(root).filter(x=>allowed.test(x))){
          const file=path.join(root,name)
          write(file,read(file))
        }
        fs.writeFileSync(flag,'1',{mode:0o600})
      }
    }finally{vault.lock()}
  }
  return {enabled,unlock,read,write,get ready(){return !!key}}
}
module.exports={protection}
