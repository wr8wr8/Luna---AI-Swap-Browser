const net=require('node:net')
const crypto=require('node:crypto')
function originOf(url){
  const u=new URL(url)
  if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Разрешены только сайты HTTPS без логина и нестандартных портов')
  return u.origin
}
function scope(url,origins){
  try{return origins.includes(originOf(url))}catch{return false}
}
const str={type:'string',maxLength:4096},index={type:'integer',minimum:1},tab={type:'integer',minimum:1}
function tools(edit){
  function tool(name,description,properties={},required=[],write=false){
    return {name,description,inputSchema:{type:'object',properties,required,additionalProperties:false},annotations:{readOnlyHint:!write,openWorldHint:true}}
  }
  const list=[
    tool('tabs','List tabs in this agent window only.'),
    tool('navigate','Navigate to an authorized HTTPS URL.',{url:str},['url'],true),
    tool('open_tab','Open a tab at an authorized HTTPS URL.',{url:str},['url'],true),
    tool('select_tab','Focus a tab in this agent window.',{tab},['tab'],true),
    tool('close_tab','Close a tab in this agent window.',{tab},['tab'],true),
    tool('back','Back in the current agent tab.',{},[],true),
    tool('forward','Forward in the current agent tab.',{},[],true),
    tool('reload','Reload the current agent tab.',{},[],true),
    tool('text','Read visible text, up to 48000 characters.',{offset:{type:'integer',minimum:0}}),
    tool('snapshot','Inspect visible interactive elements and obtain numbered references.'),
    tool('links','Read visible links.'),
    tool('find','Find visible lines containing text.',{text:str},['text']),
    tool('wait_for','Wait up to ten seconds for visible text.',{text:str},['text']),
    tool('scroll','Scroll vertically by a bounded number of pixels.',{pixels:{type:'integer',minimum:-5000,maximum:5000}},['pixels'],true),
    tool('screenshot','Capture the visible agent page. May include private content.')
  ]
  if(edit)list.push(tool('click','Activate a numbered element from the last snapshot.',{index},['index'],true),tool('fill','Fill a visible non-sensitive form field. Does not submit.',{index,text:str},['index','text'],true))
  return list
}
// Executed by Electron only in a dedicated isolated world, never in the browser UI.
function inDocument(name,args,origins){
  if(!origins.includes(location.origin)||window!==top)throw Error()
  const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility==='visible'&&!n.closest('[hidden],[inert]')
  const sensitive=n=>n.matches('input[type=password],input[type=file],input[type=hidden]')||/pass|secret|token|cc-|one-time|credit|card|otp|cvc|cvv/i.test([n.autocomplete,n.name,n.id,n.placeholder].join(' '))
  if(name==='text')return document.body.innerText.slice(args.offset||0,(args.offset||0)+48000)
  if(name==='find')return document.body.innerText.split('\n').filter(l=>l.toLowerCase().includes(args.text.toLowerCase())).slice(0,60).join('\n').slice(0,24000)
  if(name==='wait_for')return document.body.innerText.includes(args.text)
  if(name==='scroll'){window.scrollBy(0,args.pixels);return {y:scrollY}}
  if(name==='links')return [...document.links].filter(visible).slice(0,150).map(a=>[a.innerText.slice(0,100),a.href.slice(0,1024)])
  if(name==='snapshot'){
    window.refs=[...document.querySelectorAll('a[href],button,input,textarea,select,[role=button]')].filter(n=>visible(n)&&!sensitive(n)&&!n.disabled).slice(0,200)
    return window.refs.map((n,i)=>({index:i+1,role:n.getAttribute('role')||n.tagName,label:(n.getAttribute('aria-label')||n.placeholder||n.innerText||'').slice(0,160)}))
  }
  const n=window.refs?.[args.index-1]
  if(!n?.isConnected||!visible(n)||sensitive(n)||n.disabled)throw Error()
  if(name==='click'){
    if(n.matches('a[download],input[type=file]'))throw Error()
    n.click();return true
  }
  if(name==='fill'){
    if(n.readOnly||!n.matches('textarea,input:not([type]),input[type=text],input[type=email],input[type=search],input[type=url]'))throw Error()
    n.focus();n.value=args.text
    for(const kind of ['input','change'])n.dispatchEvent(new Event(kind,{bubbles:true}))
    return true
  }
  throw Error()
}
async function connectAgent(ctx){
  const {origins,edit,getTabs,current,select,open,close,valid}=ctx
  const allowed=tools(edit)
  const token=crypto.randomBytes(32).toString('hex')
  let revoked=false,pending=false,actions=0,last=''
  const sockets=new Set()
  async function handle({method,params}){
    if(revoked||!valid())throw Error('Agent paused or disconnected')
    if(method==='tools/list')return {tools:allowed}
    const tabs=()=>getTabs().map(t=>({tab:t.id,active:current()===t.id,...(scope(t.getURL(),origins)?{title:t.getTitle(),url:t.getURL()}:{title:'Unavailable'})}))
    if(method==='resources/read'&&params?.uri==='luna://session')return {contents:[{uri:params.uri,mimeType:'application/json',text:JSON.stringify({origins,edit,tabs:tabs()})}]}
    if(method!=='tools/call')throw Error('Unknown method')
    const name=params?.name,args=params?.arguments||{}
    const spec=allowed.find(t=>t.name===name)
    if(!spec)throw Error('Tool not authorized')
    const {properties,required}=spec.inputSchema
    if(required.some(k=>!Object.hasOwn(args,k)))throw Error('Missing argument')
    for(const [key,value] of Object.entries(args)){
      const rule=properties[key]
      if(!Object.hasOwn(properties,key)||(rule.type==='string'?typeof value!=='string'||value.length>rule.maxLength:!Number.isInteger(value)||value<rule.minimum||value>rule.maximum))throw Error('Invalid argument')
    }
    const result=x=>({content:[{type:'text',text:typeof x==='string'?x:JSON.stringify(x)}]})
    const t=getTabs().find(x=>x.id===current())
    if(!t||t.isDestroyed())throw Error('No active tab')
    actions++;last=name
    if(name==='tabs')return result(tabs())
    if(name==='select_tab'||name==='close_tab'){
      const other=getTabs().find(x=>x.id===args.tab)
      if(!other)throw Error('Unknown tab')
      if(name==='select_tab')select(other)
      else if(getTabs().length>1)close(other)
      else throw Error('Cannot close last tab')
      return result(tabs())
    }
    if(name==='navigate'||name==='open_tab'){
      if(!scope(args.url,origins))throw Error('Origin not authorized')
      if(name==='open_tab'){if(getTabs().length>=16)throw Error('Close unused agent tabs first');open(args.url)}
      else await t.loadURL(args.url)
      return result(tabs())
    }
    if(!scope(t.getURL(),origins))throw Error('Page unavailable')
    if(name==='back'||name==='forward'||name==='reload'){
      if(name==='reload')t.reload()
      else if(name==='back')t.navigationHistory.goBack()
      else t.navigationHistory.goForward()
      return result('Started')
    }
    if(name==='screenshot'){
      const image=await t.capturePage()
      if(revoked||!valid()||!scope(t.getURL(),origins))throw Error('Access revoked')
      return {content:[{type:'image',mimeType:'image/jpeg',data:image.resize({width:Math.min(1280,image.getSize().width)}).toJPEG(72).toString('base64')}]}
    }
    for(let i=0;i<41;i++){
      if(revoked||!valid()||t.isDestroyed())throw Error('Agent paused')
      const data=await t.executeJavaScriptInIsolatedWorld(1301,[{code:'('+inDocument.toString()+')('+[name,args,origins].map(x=>JSON.stringify(x)).join(',')+')'}]).catch(()=>{throw Error('Page changed or invalid reference. Take another snapshot.')})
      if(name!=='wait_for'||data||i===40)return result(data)
      await new Promise(resolve=>setTimeout(resolve,250))
    }
  }
  const server=net.createServer(socket=>{
    sockets.add(socket);socket.on('close',()=>sockets.delete(socket))
    socket.on('error',()=>socket.destroy())
    socket.setTimeout(29000,()=>socket.destroy());socket.setEncoding('utf8')
    let input='',done=false
    socket.on('data',async chunk=>{
      if(done)return
      input+=chunk
      if(input.length>270000)return socket.destroy()
      if(!input.includes('\n'))return
      done=true
      let obj
      try{obj=JSON.parse(input)}catch{return socket.destroy()}
      const key=Buffer.from(typeof obj?.token==='string'?obj.token:'')
      if(key.length!==64||!crypto.timingSafeEqual(key,Buffer.from(token)))return socket.destroy()
      if(pending)return socket.end('{"error":"Busy"}\n')
      pending=true
      try{
        const result=await handle(obj.request)
        if(!revoked&&valid())socket.end(JSON.stringify({result})+'\n')
        else socket.destroy()
      }catch(e){socket.end(JSON.stringify({error:e.message.slice(0,180)})+'\n')}
      finally{pending=false}
    })
  })
  server.maxConnections=6
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
  return {session:server.address().port+':'+token,stats:()=>({actions,last,pending}),stop(){revoked=true;server.close();for(const sock of sockets)sock.destroy()}}
}
module.exports={scope,originOf,tools,connectAgent}
