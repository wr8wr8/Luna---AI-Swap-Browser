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
  setInterval(tick,1000)
}
document.body.classList.toggle('plain',localStorage.getItem('background') === 'plain')
document.querySelector('#theme').onclick = () => {
  const plain = document.body.classList.toggle('plain')
  localStorage.setItem('background',plain ? 'plain' : 'lake')
}
