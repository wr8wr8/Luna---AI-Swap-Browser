const titles={notebook:'Блокнот',vault:'Luna Vault',cookies:'Cookies',audit:'Защита профиля',marks:'Закладки',history:'История',downloads:'Загрузки',tasks:'Диспетчер задач',reader:'Режим чтения'}
let refreshTimer
function el(tag,text){
  const node=document.createElement(tag)
  if(text!=null)node.textContent=text
  return node
}
function libraryPanel(kind,data){
  clearTimeout(refreshTimer)
  sheet.classList.toggle('library',Object.hasOwn(titles,kind))
  if(!Object.hasOwn(titles,kind))return false
  if(kind==='notebook'){notebook(data);return true}
  if(kind==='vault'){vaultPanel(data);return true}
  const head=el('div')
  head.className='actions'
  head.append(el('h2',titles[kind]),button('Закрыть',()=>bar.send('dismiss')))
  content.append(head)
  if(kind==='audit'){
    const labels={tracking:'Трекеры',cookies:'Сторонние cookies',signals:'DNT и GPC',rtc:'Ограничение WebRTC',media:'Камера и микрофон',clean:'Очистка URL',secure:'Только HTTPS',referrer:'Referer',pings:'Ping',fonts:'Внешние шрифты',popups:'Всплывающие окна',ads:'Реклама',local:'Локальная сеть',sensors:'Датчики',hints:'Client Hints',webgl:'WebGL',noScript:'Отключение скриптов',upgrade:'Переход на HTTPS',requireProxy:'Обязательный прокси',autoCookies:'Автоочистка cookies',canvas:'Canvas',audio:'Web Audio',hardware:'Данные устройства',devices:'Медиаустройства',clipboard:'Буфер обмена',noRtc:'Отключение WebRTC',screen:'Screen API',fontsLocal:'Локальные шрифты'}
    content.append(el('p',(data.privateMode?'Временный':'Постоянный')+' сеанс · '+(data.proxy?'Прокси задан':'Системная сеть')))
    const stats=el('div');stats.className='shieldStats'
    for(const [key,label] of [['blocked','Блокировки'],['cleaned','Чистые ссылки'],['referrers','Скрыт Referer']]){
      const cell=el('div')
      cell.append(el('b',data.stats[key]),el('small',label));stats.append(cell)
    }
    content.append(stats,el('h3','Действующие настройки'),el('p',data.flags.map(k=>labels[k]).join(' · ')||'Нет дополнительных фильтров'))
    content.append(el('h3','Разрешения'),el('p','Геолокация, уведомления и захват экрана запрещены. Камера и микрофон — '+(data.flags.includes('media')?'запрещены':'по запросу на HTTPS')+'. Настройки меняются в профиле.'))
    if(data.weekly.length)content.append(el('h3','Последние 7 дней · UTC'))
    for(const day of data.weekly)content.append(el('p',day.date+' · блокировок '+day.blocked+' · очищено ссылок '+day.cleaned+' · скрыто Referer '+day.referrers))
    return true
  }
  if(kind==='cookies'){
    const query=el('input'),list=el('div')
    query.placeholder='Поиск по домену или имени'
    content.append(query,list)
    function filter(){
      list.replaceChildren()
      const rows=data.filter(x=>(x.domain+' '+x.name).toLowerCase().includes(query.value.toLowerCase()))
      for(const row of rows.slice(0,200)){
        const line=el('div')
        line.className='record'
        const text=el('div')
        text.append(el('b',row.domain),el('small',row.name+' · '+row.path+(row.secure?' · Secure':'')+(row.httpOnly?' · HttpOnly':'')))
        line.append(text,button('Удалить',()=>bar.send('deleteCookie',row)))
        list.append(line)
      }
      if(rows.length>200)list.append(el('small','Показаны первые 200. Уточните запрос.'))
      if(!rows.length)list.append(el('p','Нет записей'))
    }
    query.oninput=filter;filter()
    return true
  }
  if(kind==='reader'){
    content.append(el('h2',data.title),el('article',data.text))
    return true
  }
  const query=el('input'),list=el('div'),tools=el('div')
  tools.className='actions'
  query.placeholder='Поиск по названию или адресу'
  content.append(tools)
  let folder,day
  if(kind==='marks'){
    folder=el('select')
    folder.append(new Option('Все папки',''))
    for(const f of new Set(data.map(x=>x.folder).filter(Boolean)))folder.append(new Option(f,f))
    folder.onchange=draw
    tools.append(folder,button('Импорт JSON',()=>bar.send('bookmarkFile','import')),button('Экспорт',()=>bar.send('bookmarkFile','export')))
  }
  if(kind==='history'){
    day=el('input')
    day.type='date';day.onchange=draw
    tools.append(day)
  }
  if(kind==='history'||kind==='downloads')tools.append(button('Очистить список',()=>{
    if(confirm('Очистить список? Скачанные файлы останутся на диске.'))bar.send('clearRecords',kind)
  }))
  if(kind==='tasks')tools.append(el('small','Метрики процесса. Несколько вкладок могут использовать один PID.'),button('Обновить',()=>bar.send(kind)))
  if(kind==='downloads'&&data.some(x=>x.state==='loading')){
    refreshTimer=setTimeout(()=>{if(!sheet.hidden)bar.send(kind)},1300)
  }
  if(['history','marks'].includes(kind))content.append(query)
  content.append(list)
  let limit=60
  function draw(){
    list.replaceChildren()
    let count=0
    data.forEach((row,index)=>{
      const date=row.time?new Date(row.time):null
      if(day?.value&&date.toDateString()!==new Date(day.value+'T00:00:00').toDateString())return
      if(folder?.value&&row.folder!==folder.value)return
      if(![row.title,row.url,row.folder].join(' ').toLowerCase().includes(query.value.toLowerCase()))return
      if(++count>limit)return
      const line=el('div')
      line.className='record'
      const name=el('div')
      const meta=el('small')
      name.append(el('b',row.title||'Новая вкладка'),meta)
      line.append(name)
      if(kind==='tasks'){
        meta.textContent='PID '+row.pid+' · '+row.mb+' МБ · CPU '+row.cpu+'%'
        line.append(button('Перейти',()=>run('select',row.id)))
      }else if(kind==='downloads'){
        const op=op=>bar.send('download',{id:row.id,op})
        if(row.state==='loading'){
          meta.textContent=row.total>0?Math.round(100*row.received/row.total)+'%':Math.round(row.received/1024)+' КБ'
          line.append(button(row.paused?'Продолжить':'Пауза',()=>op('toggle')),button('Отмена',()=>op('cancel')))
        }else{
          meta.textContent=date.toLocaleString('ru')+(row.state==='completed'?' · Готово':' · Остановлено')
          if(row.state==='completed')line.append(button('Показать',()=>op('reveal')))
        }
      }else{
        meta.textContent=[date?.toLocaleString('ru'),row.folder,row.url].filter(Boolean).join(' · ')
        line.append(button('Открыть',()=>run('page',row.url)))
        if(folder)line.append(button('Папка',()=>{
          const input=el('input')
          input.placeholder='Имя папки · Enter'
          input.value=row.folder||''
          input.onkeydown=e=>{
            if(e.key==='Enter')bar.send('folder',{name:input.value,index})
          }
          name.replaceChildren(input);input.focus()
        }))
        line.append(button('Удалить',()=>bar.send('removeRecord',{name:kind,index})))
      }
      list.append(line)
    })
    if(!count)list.append(el('p','Записей пока нет'))
    if(count>limit)list.append(button('Показать ещё',()=>{limit+=60;draw()}))
  }
  query.oninput=draw;draw()
  return true
}
