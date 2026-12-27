const test=require('node:test')
const assert=require('node:assert/strict')
const net=require('node:net')
const {connectAgent}=require('../desktop/agent')
test('MCP connections cannot switch profiles, write by default or proceed after pause',async()=>{
  let paused=false,changed=false
  const tab={id:1,isDestroyed:()=>false,getURL:()=>'https://agent.example/',getTitle:()=>'Demo'}
  const server=await connectAgent({origins:['https://agent.example'],edit:false,getTabs:()=>[tab],current:()=>1,select:()=>{changed=true},valid:()=>!paused})
  const [port,token]=server.session.split(':')
  function call(name,args={},secret=token){
    return new Promise((resolve,reject)=>{
      const socket=net.connect(+port,'127.0.0.1')
      let bytes=''
      socket.on('error',reject)
      socket.on('data',chunk=>bytes+=chunk)
      socket.on('end',()=>resolve(bytes?JSON.parse(bytes):null))
      socket.on('connect',()=>socket.write(JSON.stringify({token:secret,request:{method:'tools/call',params:{name,arguments:args}}})+'\n'))
    })
  }
  try{
    assert.equal(await call('tabs',{},'wrong'),null)
    assert((await call('tabs')).result)
    assert((await call('fill',{text:'x',index:1})).error)
    assert((await call('navigate',{url:'https://other.example/'})).error)
    assert((await call('select_tab',{tab:2})).error)
    assert.equal(changed,false)
    paused=true
    assert((await call('tabs')).error)
  }finally{server.stop()}
})
