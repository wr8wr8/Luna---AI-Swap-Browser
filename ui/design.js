const designs = {
  palette:['graphite','ink','ocean','plum','eclipse','nebula','aurora','sakura','saturn','glacier','titanium'],
  tint:['violet','mint','blue','peach','rose','auto'],
  density:['standard','compact','large'], icons:['line','bold','thin'],
  tabs:['top','left','auto'],sky:['still','day','stars','aurora'],
  clock:['24','12','off'], links:['all','ai','none'],
  radius:['18','6','12','24'],blur:['20','0','10','32'],opacity:['65','40','85','100']
}
function designOf(source) {
  const clean={}
  for(const [key,allowed] of Object.entries(designs))clean[key]=allowed.includes(source[key])?source[key]:allowed[0]
  for(const key of ['focusMode','preview','sounds','hideBar'])clean[key]=source[key]===true
  return clean
}
function appearanceOf(source,p) {
  const a=designOf(source)
  a.focus=a.focusMode
  a.accent=p.tint||a.tint
  if(a.accent==='auto')a.color=source.ambient||'#b9abff'
  return a
}
function designFiles(container,refresh){
  const download=container.querySelector('[data-tool=exportTheme]')
  download.onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(designOf(state),null,2)],{type:'application/json'}))
    a.download='Luna-theme.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  container.querySelector('[data-tool=importTheme]').onclick=()=>{
    const file=document.createElement('input')
    file.type='file';file.accept='.json'
    file.onchange=async()=>{
      try{
        if(file.files[0].size>16384)throw Error()
        const data=JSON.parse(await file.files[0].text())
        if(!designs.palette.includes(data.palette))throw Error()
        Object.assign(state,designOf(data))
        persist(state);refresh()
      }catch{toast('Не удалось прочитать тему Luna')}
    }
    file.click()
  }
}
function sampleWall(src){
  return new Promise(resolve=>{
    const img=new Image()
    img.onload=()=>{
      const ctx=document.createElement('canvas').getContext('2d')
      ctx.drawImage(img,0,0,1,1)
      const rgb=Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3))
      const min=Math.min(...rgb), range=Math.max(1,Math.max(...rgb)-min)
      resolve('#'+rgb.map(x=>Math.round(147+104*(x-min)/range).toString(16)).join(''))
    }
    img.onerror=()=>resolve('#b9abff')
    img.src=src
  })
}
