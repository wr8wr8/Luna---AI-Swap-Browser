const $ = s => document.querySelector(s)
const strip = $('#tabs'), field = $('form input'), finder = $('#finder')
const control = name => $(`[data-a="${name}"]`)
lucide.createIcons()
lucide.createIcons({root: $('template').content})
document.querySelectorAll('[data-a]').forEach(button => {
  button.onclick = () => bar.send(button.dataset.a)
})
const compact = matchMedia('(max-width:620px)')
let current, address = '', timeout, provider
function hint() {
  field.placeholder = compact.matches ? 'Поиск или адрес' : 'Поиск в ' + provider + ' или адрес сайта'
}
compact.onchange = hint
let localRows=[]
bar.sources(rows=>{localRows=rows})
const hideSuggestions=suggestions(field,()=>provider,url=>{bar.send('go',url);field.blur()},height=>bar.send('suggestHeight',height),()=>localRows)
field.onblur = () => {field.value = address}
$('form').onsubmit = event => {
  event.preventDefault()
  bar.send('go', field.value)
  field.blur()
}
field.onfocus = () => {field.select();bar.send('suggestSources')}
field.onkeydown = e => {
  if (e.key === 'Escape') {field.value = address; field.blur()}
}
strip.onwheel = e => {if (!document.body.classList.contains("side") && e.deltaY) strip.scrollLeft += e.deltaY}

function createTab(id) {
  const item = $('template').content.firstElementChild.cloneNode(true)
  attachPreview(item,id)
  item.id = 'tab-' + id
  item.oncontextmenu = e => {
    e.preventDefault()
    bar.send('tabMenu',id)
  }
  item.onclick = e => bar.send(e.target.closest('button') ? 'close' : 'select', id)
  item.onkeydown = e => {
    if (e.target === item && ['Enter',' '].includes(e.key)) bar.send('select',id)
  }
  item.onauxclick = e => {if (e.button === 1) bar.send('close', id)}
  item.ondragstart = e => e.dataTransfer.setData('application/x-luna-tab',String(id))
  item.ondragover = e => e.preventDefault()
  item.ondrop = e => {
    e.preventDefault()
    bar.send('move',[Number(e.dataTransfer.getData('application/x-luna-tab')),id])
  }
  return item
}

bar.update(({name,agent, splitHost, previewEnabled, appearance = {}, avatar, engine, tabs, active, focus, marked, proxy, privateMode, tracking, mac, back, forward, loading}) => {
  document.body.classList.toggle('agent',!!agent)
  applyGlass(appearance,previewEnabled,tabs,active,current)
  document.body.dataset.palette = appearance.palette || 'graphite'
  document.body.dataset.accent = appearance.accent || 'violet'
  document.body.classList.toggle('masked', !!appearance.focus)
  document.body.classList.toggle('mac', mac)
  control('back').disabled = !back
  control('forward').disabled = !forward
  control('reload').classList.toggle('loading', loading)
  control('reload').title = loading ? 'Остановить' : 'Обновить'
  control('mark').classList.toggle('saved', marked)
  control('mark').title = marked ? 'Удалить закладку' : 'Добавить закладку'
  control('privacy').classList.toggle('protected',tracking)
  control('privacy').title = 'Защита профиля' + (proxy ? ' · Прокси' : '')
  control('home').classList.toggle('private',privateMode)
  $('#profileLabel').textContent=appearance.focus?'Профили':name
  control('home').title = name + (privateMode ? ' · Приватный режим' : '') + ' · Все профили'
  if ($('img').getAttribute('src') !== avatar) $('img').src = avatar
  provider = engine
  hint()
  $('#companion').hidden=!splitHost
  $('#companion').textContent=splitHost+'   ×'
  const space=tabs.find(t=>t.id===active)?.space||0
  control('spaces').title=['Личное','Работа','Учёба','Проекты'][space]+' · Пространства и группы'
  const keep = new Set()
  tabs.filter(t=>t.space===space&&(!t.collapsed||t.id===active)).forEach(({id,title,url,pinned,muted,group}, i) => {
    const item = $('#tab-' + id) || createTab(id)
    keep.add(item)
    if (strip.children[i] !== item) strip.insertBefore(item, strip.children[i] || null)
    item.setAttribute('aria-selected', id === active)
    const masked = appearance.focus && id !== active
    item.querySelector('span').textContent = item.title = masked ? 'Вкладка ' + (i+1) : title || 'Новая вкладка'
    item.dataset.group=group
    item.classList.toggle('pinned',pinned)
    item.classList.toggle('muted',muted)
    item.classList.toggle('site', !!url)
    if (id === active) {
      if (current !== id || document.activeElement !== field || field.value === address) field.value = url
      address = url
      control('mark').disabled = !url
      if (current !== id) hideSuggestions()
      if (current !== id) item.scrollIntoView({inline:'nearest'})
      current = id
    }
  })
  for (const item of [...strip.children]) if (!keep.has(item)) item.remove()
  if (focus) {field.focus(); field.select()}
})
bar.notice(text => {
  clearTimeout(timeout)
  $('#error').textContent = text
  $('#error').hidden = false
  timeout = setTimeout(() => $('#error').hidden = true,4200)
})
bar.find(() => {finder.hidden=false;finder.focus();finder.select()})
finder.oninput = () => bar.send('searchPage',finder.value)
finder.onkeydown = e => {
  if (e.key === 'Escape') {finder.hidden=true;bar.send('searchPage','')}
  if (e.key === 'Enter') finder.oninput()
}
