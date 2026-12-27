const sheet=document.querySelector('#panel'), content=sheet.querySelector('section')
const header=document.querySelector('header')
let glass={}, models=[], hovering, timerHover, timerHide, previewOn=false, context
const thumb=document.createElement('img')
thumb.className='thumb'
thumb.hidden=true
document.body.append(thumb)
function sound(){
  if(!glass.sounds)return
  context ||= new AudioContext()
  const tone=context.createOscillator(),gain=context.createGain()
  tone.frequency.value=690
  gain.gain.setValueAtTime(.026,context.currentTime)
  gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+.06)
  tone.connect(gain).connect(context.destination)
  tone.start();tone.stop(context.currentTime+.065)
}
function applyGlass(a,preview,tabs,active,current){
  glass=a
  material(a)
  previewOn=preview
  models=tabs
  if(current&&current!==active)sound()
}
bar.bounds(({x,y,right})=>{
  document.body.style.setProperty('--companion-left',(x+right)+'px')
  document.body.classList.toggle('side',x>0)
  document.body.classList.toggle('rail',x===52)
  document.body.classList.toggle('folded',y===5)
  document.body.style.setProperty('--side',x+'px')
  document.body.style.setProperty('--top',y+'px')
})
header.onmouseenter=()=>{if(glass.tabs==='auto')bar.send('expanded',true)}
header.onmouseleave=()=>{if(glass.tabs==='auto')bar.send('expanded',false)}
document.querySelector('#edge').onmouseenter=()=>bar.send('reveal',true)
function hideLater(){
  clearTimeout(timerHide)
  if(glass.hideBar)timerHide=setTimeout(()=>{
    if(sheet.hidden&&!document.querySelector('input:focus')&&!header.matches(':hover')&&!document.querySelector('nav').matches(':hover'))bar.send('reveal',false)
  },700)
}
document.addEventListener('focusout',hideLater)
document.addEventListener('mouseout',hideLater)
function attachPreview(item,id){
  item.onmouseenter=()=>{
    hovering=id
    if(previewOn)timerHover=setTimeout(()=>bar.send('preview',id),420)
  }
  item.onmouseleave=()=>{
    clearTimeout(timerHover)
    hovering=null
    if(previewOn)bar.send('unpreview')
    thumb.hidden=true;thumb.removeAttribute('src')
  }
}
bar.thumbnail((id,src)=>{
  if(!src){thumb.hidden=true;thumb.removeAttribute('src');return}
  if(id!==hovering||!sheet.hidden)return bar.send('unpreview')
  thumb.src=src
  thumb.hidden=false
})
const commands=[['Снимок области','area'],['Блокнот и промпты','notebook'],['ChatGPT рядом','assistant'],['Пересказать страницу','summary'],['Закрепить чат','pinChat'],['Пароли · Luna Vault','vault'],['Приватный поиск','privateSearch'],['Отчёт о защите','audit'],['Управление cookies','cookies'],
  ['История','history'],['Загрузки','downloads'],['Задачи','tasks'],['Режим чтения','reader'],
  ['Снимок страницы','full'],['Снимок видимой области','visible'],['Видео поверх окон','pip'],
  ['Новая вкладка','new'],['Найти на странице','find'],['Открыть ChatGPT','gpt'],
  ['Лимиты GPT','usage'],['Настройки','settings'],['Режим Zen','zen'],
  ['Профили','home'],['Закладки','marks'],['Защита профиля','privacy']
]
function button(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn
  return b
}
function run(action,value){bar.send('dismiss');bar.send(action,value)}
function palette(){
  const query=document.createElement('input'), list=document.createElement('div')
  query.placeholder='Команда или вкладка'
  content.append(query,list)
  function render(){
    list.replaceChildren()
    const rows=[...commands,...models.map((t,i)=>[glass.focus?'Вкладка '+(i+1):t.title||'Новая вкладка','select',t.id])]
    for(const [label,key,v] of rows){
      if(label.toLowerCase().includes(query.value.toLowerCase()))list.append(button(label,()=>run(key,v)))
    }
  }
  content.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();(e.target.nextElementSibling?.closest('button')||list.firstChild)?.focus()}
    if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||query).focus()}
    if(e.key==='Enter'&&e.target===query)list.firstChild?.click()
  }
  query.oninput=render;render();query.focus()
}
bar.panel((kind,data)=>{
  sheet.classList.toggle('navigation-error',kind==='error')
  sheet.hidden=!kind
  content.replaceChildren()
  content.onkeydown=null
  if(libraryPanel(kind,data)||!kind)return
  if(kind==='area')return areaEditor(data)
  if(kind==='commands')return palette()
  if(kind==='error'){
    const title=document.createElement('h2'),detail=document.createElement('p')
    title.textContent='Не удалось открыть '+data.host
    detail.textContent='Проверьте сеть, прокси и фильтры профиля. '+data.message
    content.append(title,detail,button('Попробовать снова',()=>bar.send('retry')),button('Новая вкладка',()=>run('new')))
  }
})
sheet.onclick=e=>{if(e.target===sheet)bar.send('dismiss')}
