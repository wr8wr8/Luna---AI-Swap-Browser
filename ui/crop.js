function areaEditor(data){
  const area=el('canvas')
  const image=new Image()
  content.append(el('h3','Выделите прямоугольник · Esc для отмены'),area)
  const ctx=area.getContext('2d')
  image.onload=()=>{
    area.width=image.naturalWidth;area.height=image.naturalHeight
    ctx.drawImage(image,0,0)
  }
  image.src=data
  let start
  function coords(event){
    const box=area.getBoundingClientRect()
    return [Math.max(0,Math.min(1,(event.clientX-box.left)/box.width)),Math.max(0,Math.min(1,(event.clientY-box.top)/box.height))]
  }
  area.onpointerdown=e=>{
    area.setPointerCapture(e.pointerId)
    start=coords(e)
  }
  function rect(e){
    const point=coords(e)
    return [Math.min(point[0],start[0]),Math.min(point[1],start[1]),Math.abs(point[0]-start[0]),Math.abs(point[1]-start[1])]
  }
  area.onpointermove=e=>{
    if(!start)return
    const values=rect(e).map((v,i)=>v*(i%2?area.height:area.width))
    ctx.drawImage(image,0,0)
    ctx.fillStyle='#07071888';ctx.fillRect(0,0,area.width,area.height)
    ctx.drawImage(image,...values,...values)
    ctx.strokeStyle='#c2b5ff';ctx.lineWidth=3;ctx.strokeRect(...values)
  }
  area.onpointerup=e=>{
    if(!start)return
    const bounds=rect(e)
    start=null
    if(bounds[2]*area.width>3&&bounds[3]*area.height>3)bar.send('crop',bounds)
  }
}
