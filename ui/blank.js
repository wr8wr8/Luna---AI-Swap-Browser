lucide.createIcons()
const input = document.querySelector('input')
const engine = new URLSearchParams(location.search).get('engine')
input.placeholder = 'Поиск в ' + engine + ' или адрес сайта'
document.querySelector('form').onsubmit = event => {
  event.preventDefault()
  const text = input.value.trim()
  if (text) location.assign(/^https?:\/\//i.test(text) ? text : searchLink(engine,text))
}
function tick() {
  const now = new Date()
  document.querySelector('time').textContent = now.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})
  document.querySelector('#date').textContent = now.toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'})
}
tick()
setInterval(tick,1000)
document.body.classList.toggle('plain',localStorage.getItem('background') === 'plain')
document.querySelector('#theme').onclick = () => {
  const plain = document.body.classList.toggle('plain')
  localStorage.setItem('background',plain ? 'plain' : 'lake')
}
