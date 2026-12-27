function notebook(data){
  const controls=el('div');controls.className='actions'
  controls.append(el('h2','Блокнот профиля'),button('Закрыть',()=>bar.send('dismiss')))
  const title=el('input'),folder=el('input'),text=el('textarea'),buttons=el('div'),query=el('input'),list=el('div')
  buttons.className='actions'
  query.placeholder='Поиск по папкам, заметкам и чатам'
  folder.placeholder='Папка';title.placeholder='Заголовок'
  text.placeholder='Введите текст или выберите запись…'
  text.maxLength=32000;text.value=data.text||''
  let id
  function save(kind){
    if(!text.value.trim())return
    const value={id,title:title.value||text.value.trim().slice(0,48),folder:folder.value,text:text.value,kind}
    bar.send('storeItem',value)
  }
  buttons.append(button('Сохранить заметку',()=>save('note')),button('Сохранить промпт',()=>save('prompt')),
    button('Черновик в ChatGPT',()=>{
      if(text.value.trim()&&confirm('Передать этот текст сайту chatgpt.com в черновик? Проверьте конфиденциальные данные. Для отправки нажмите кнопку в чате.'))bar.send('draft',text.value)
    }))
  function draw(){
    list.replaceChildren()
    const rows=data.items.filter(x=>[x.title,x.folder,x.text].join(' ').toLowerCase().includes(query.value.toLowerCase()))
    for(const row of rows){
      const line=el('div');line.className='record'
      const name=el('div')
      name.append(el('b',row.title),el('small',[{chat:'Закреплённый чат',prompt:'Промпт',note:'Заметка'}[row.kind],row.folder].filter(Boolean).join(' · ')))
      line.append(name,button('Открыть',()=>{
        if(row.kind==='chat')return run('page',row.text)
        title.value=row.title;folder.value=row.folder;text.value=row.text;id=row.id;text.focus()
      }),button('Удалить',()=>{if(confirm('Удалить запись?'))bar.send('removeItem',row.id)}))
      list.append(line)
    }
  }
  buttons.append(button('Новая запись',()=>{title.value=folder.value=text.value='';id=null}))
  query.oninput=draw
  content.append(controls,el('small',data.privateMode?'До закрытия окна':'Записи сохраняются в Data без шифрования. Не храните здесь пароли.'),title,folder,text,buttons,query,list)
  draw()
}
