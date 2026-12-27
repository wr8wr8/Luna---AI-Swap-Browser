lucide.createIcons()
const input = document.querySelector('input')
const params = new URLSearchParams(location.search)
const engine = params.get('engine') || 'DuckDuckGo'
document.body.dataset.palette = params.get('palette') || 'graphite'
document.body.dataset.accent = params.get('accent') || 'violet'
const clock = params.get('clock')
const links = params.get('links')
document.querySelector('nav').hidden = links === 'none'
if(links === 'ai') document.querySelector('nav a:last-child').hidden = true
document.querySelector('time').hidden = clock === 'off'
document.querySelector('#date').hidden = clock === 'off'
input.placeholder = 'Поиск в ' + engine + ' или адрес сайта'
document.querySelector('form').onsubmit = event => {
  event.preventDefault()
  const text = input.value.trim()
  if (text) location.assign(/^https?:\/\//i.test(text) ? text : searchLink(engine,text))
}
function tick() {
  const now = new Date()
  document.querySelector('time').textContent = now.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',hour12:clock==='12'})
  document.querySelector('#date').textContent = now.toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'})
}
if(clock !== 'off'){
  tick()
  setInterval(tick,15000)
}
document.body.classList.toggle('plain',localStorage.getItem('background') === 'plain')
document.querySelector('#theme').onclick = () => {
  const plain = document.body.classList.toggle('plain')
  localStorage.setItem('background',plain ? 'plain' : 'lake')
}
material(Object.fromEntries(params))
document.body.dataset.sky=params.get('sky')||'still'
function daylight(){
  const now=new Date()
  const day=Date.UTC(2000,0,6,18,14)
  const fraction=((now-day)/86400000/29.530588853)%1
  const moon=document.querySelector('footer span svg')
  const angle=fraction*2*Math.PI
  const radius=Math.abs(20*Math.cos(angle))
  const outer=fraction<.5?1:0
  const inner=Math.cos(angle)>=0?1-outer:outer
  moon.style.background='#ffffff17'
  moon.style.borderRadius='50%'
  moon.querySelector('path').setAttribute('d',`M21 1 A20 20 0 0 ${outer} 21 41 A${radius} 20 0 0 ${inner} 21 1`)
  moon.parentNode.title='Освещено около '+Math.round((1-Math.cos(angle))*50)+'%'
  document.body.style.setProperty('--light',String(Math.max(0,-Math.cos((now.getHours()+now.getMinutes()/60)*Math.PI/12))))
}
daylight()
setInterval(daylight,60000)
const pieces=['section','form','nav']
const names=['Часы и дата','Поиск','Быстрые ссылки']
const editor=document.querySelector('dialog')
const rows=document.querySelector('#rows')
let layout=pieces.map(key=>({key,show:true}))
try {
  const saved=JSON.parse(localStorage.getItem('widgets'))
  if(saved?.length===3 && pieces.every(key=>saved.some(item=>item.key===key)))layout=saved
}catch{}
function arrange(){
  rows.replaceChildren()
  layout.forEach((item,i)=>{
    const node=document.querySelector('main '+item.key)
    node.style.order=i
    const off=item.key==='nav'&&links==='none'||item.key==='section'&&clock==='off'
    node.hidden=off||!item.show
    const label=document.createElement('label')
    label.draggable=true
    const box=document.createElement('input')
    box.type='checkbox';box.checked=!node.hidden;box.disabled=off
    const text=document.createElement('span')
    text.textContent=names[pieces.indexOf(item.key)]
    label.append('⠿',text,box)
    label.ondragstart=e=>e.dataTransfer.setData('application/x-widget',String(i))
    label.ondragover=e=>e.preventDefault()
    label.ondrop=e=>{
      e.preventDefault()
      const from=e.dataTransfer.getData('application/x-widget')
      if(/^[012]$/.test(from))layout.splice(i,0,layout.splice(+from,1)[0])
      arrange()
    }
    box.onchange=()=>{item.show=box.checked;arrange()}
    rows.append(label)
  })
}
arrange()
document.querySelector('#widgets').onclick=()=>editor.showModal()
document.querySelector('#done').onclick=()=>editor.close()
editor.onclose=()=>localStorage.setItem('widgets',JSON.stringify(layout))

suggestions(input,()=>engine,url=>location.assign(url))
