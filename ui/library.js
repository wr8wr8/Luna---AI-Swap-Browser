const titles={marks:'Закладки',history:'История',downloads:'Загрузки',tasks:'Диспетчер задач',reader:'Режим чтения'}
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
  const head=el('div')
  head.className='actions'
  head.append(el('h2',titles[kind]),button('Закрыть',()=>bar.send('dismiss')))
  content.append(head)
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
