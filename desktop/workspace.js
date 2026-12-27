const {BrowserWindow,WebContentsView,View}=require('electron')
const {EventEmitter}=require('node:events')

// One native window. Only the selected surface is attached to the window.
// Each browser keeps its own toolbar, tab views and session when detached.
function workspace(preload,onEmpty){
  const host=new BrowserWindow({width:1280,height:890,minWidth:650,minHeight:550,
    backgroundColor:'#111216',autoHideMenuBar:true,title:'Luna',
    webPreferences:{sandbox:true,contextIsolation:true}})
  host.loadURL('about:blank')
  let current,closing=false
  const pages=new Set()
  function resize(){
    if(!current||host.isDestroyed())return
    const [width,height]=host.getContentSize()
    current.container.setBounds({x:0,y:0,width,height})
    current.toolbar.setBounds({x:0,y:0,width,height})
    current.emit('resize')
  }
  host.on('resize',resize)
  host.on('leave-full-screen',()=>current?.emit('leave-full-screen'))
  host.on('close',()=>{
    closing=true
    for(const page of [...pages])page.close()
  })
  function surface(title){
    const container=new View()
    const view=new WebContentsView({webPreferences:{preload,sandbox:true,contextIsolation:true}})
    container.addChildView(view)
    const webContents=view.webContents
    const page=new EventEmitter()
    pages.add(page)
    function activate(){
      if(closing||!pages.has(page))return
      if(current!==page){
        if(current)host.contentView.removeChildView(current.container)
        current=page
        host.contentView.addChildView(container)
        host.setTitle(title)
        resize()
      }
      if(host.isMinimized())host.restore()
      host.focus()
      webContents.focus()
      page.emit('activate')
    }
    function dispose(){
      if(!pages.delete(page))return
      page.emit('close')
      const visible=current===page
      if(visible){
        current=null
        if(!host.isDestroyed())host.contentView.removeChildView(container)
      }
      page.emit('closed')
      if(!webContents.isDestroyed())webContents.close()
      if(visible&&!closing)onEmpty()
    }
    Object.assign(page,{host,webContents,toolbar:view,container,contentView:container,
      loadFile:(...args)=>webContents.loadFile(...args),
      isDestroyed:()=>!pages.has(page),isMinimized:()=>host.isMinimized(),
      restore:()=>host.restore(),getNormalBounds:()=>host.getNormalBounds(),
      getContentSize:()=>host.getContentSize(),setFullScreen:v=>host.setFullScreen(v),
      show:activate,focus:activate,close:dispose,destroy:dispose})
    webContents.once('destroyed',dispose)
    return page
  }
  return {surface,host}
}
module.exports={workspace}
