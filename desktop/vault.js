const crypto=require('node:crypto')
const fs=require('node:fs')
const derive=require('node:util').promisify(crypto.scrypt)
const header=Buffer.from('LUNAVAULT1')
const max=8*1024*1024
function parse(bytes){
  if(bytes.length>max||bytes.length<56||!bytes.subarray(0,10).equals(header))throw Error('Неверный формат хранилища')
  return {salt:bytes.subarray(10,26),iv:bytes.subarray(26,38),tag:bytes.subarray(38,54),data:bytes.subarray(54)}
}
function open(bytes,key){
  const {iv,tag,data}=parse(bytes)
  const decipher=crypto.createDecipheriv('aes-256-gcm',key,iv)
  decipher.setAAD(header)
  decipher.setAuthTag(tag)
  const clear=Buffer.concat([decipher.update(data),decipher.final()])
  try{
    const rows=JSON.parse(clear.toString())
    if(!Array.isArray(rows)||!rows.every(r=>typeof r.login==='string'&&typeof r.secret==='string'&&typeof r.origin==='string'&&typeof r.id==='string'))throw Error()
    return rows
  }finally{clear.fill(0)}
}
function write(file,key,salt,rows){
  const iv=crypto.randomBytes(12)
  const cipher=crypto.createCipheriv('aes-256-gcm',key,iv)
  cipher.setAAD(header)
  const data=Buffer.concat([cipher.update(JSON.stringify(rows),'utf8'),cipher.final()])
  const bytes=Buffer.concat([header,salt,iv,cipher.getAuthTag(),data])
  if(bytes.length>max)throw Error('Хранилище заполнено')
  fs.writeFileSync(file+'.tmp',bytes,{mode:0o600})
  fs.renameSync(file+'.tmp',file)
}
function createVault(file,onLock=()=>{},ttl=300000){
  let key,salt,entries=[],timer,busy=false,generation=0
  function lock(){
    generation++
    clearTimeout(timer)
    key?.fill(0)
    key=null;entries=[]
    onLock()
  }
  function touch(){
    if(!key)throw Error('Хранилище закрыто')
    clearTimeout(timer)
    timer=setTimeout(lock,ttl)
    timer.unref()
  }
  function commit(rows){
    touch()
    write(file,key,salt,rows)
    entries=rows
  }
  async function unlock(password,backup){
    if(busy||key)throw Error('Дождитесь окончания операции')
    if(typeof password!=='string'||password.length<12||password.length>512)throw Error('Мастер-пароль должен содержать от 12 до 512 символов')
    const seq=generation
    busy=true
    let derived
    try{
      const exists=fs.existsSync(file)
      if(exists&&backup)throw Error('Восстановление возможно только в пустой профиль')
      if(exists&&fs.statSync(file).size>max)throw Error('Повреждённое хранилище')
      const bytes=exists?fs.readFileSync(file):backup
      const nextSalt=bytes?parse(bytes).salt:crypto.randomBytes(16)
      derived=await derive(password,nextSalt,32,{N:65536,r:8,p:1,maxmem:96*1024*1024})
      if(seq!==generation)throw Error('Отменено')
      let rows
      try{rows=bytes?open(bytes,derived):[]}catch{throw Error('Неверный мастер-пароль или повреждённая копия')}
      if(!exists)write(file,derived,nextSalt,rows)
      key=derived;derived=null;salt=nextSalt;entries=rows;touch()
    }finally{derived?.fill(0);busy=false}
  }
  function describe(origin){
    return {exists:fs.existsSync(file),unlocked:!!key,origin,
      rows:entries.map(({login,origin,id})=>({login,origin,id}))}
  }
  function add(origin,login,secret){
    if(!origin||new URL(origin).origin!==origin||!origin.startsWith('https://'))throw Error('Откройте страницу HTTPS')
    if(typeof login!=='string'||login.length>512||typeof secret!=='string'||!secret||secret.length>4096)throw Error('Проверьте поля')
    const row={origin,login,secret,id:crypto.randomUUID()}
    commit([...entries.filter(x=>x.origin!==origin||x.login!==login),row])
  }
  function lookup(origin,id){
    touch()
    const row=entries.find(x=>x.id===id&&x.origin===origin)
    if(!row)throw Error('Адрес сайта изменился')
    return row
  }
  return {lock,describe,unlock,add,lookup,remove:id=>commit(entries.filter(x=>x.id!==id)),backup:()=>{touch();return fs.readFileSync(file)}}
}
module.exports={createVault}
