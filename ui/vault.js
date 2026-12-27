function vaultPanel(data){
  const send=(op,fields={})=>bar.send('vault',{op,...fields})
  const header=el('div');header.className='actions'
  header.append(el('h2','Luna Vault'),button('Закрыть',()=>bar.send('dismiss')))
  content.append(header)
  if(data.privateMode){
    content.append(el('p','Временные профили не используют локальные пароли.'))
    return
  }
  const entry=(type,placeholder)=>{
    const input=el('input')
    input.type=type;input.placeholder=placeholder;input.autocomplete='off'
    input.spellcheck=false
    return input
  }
  if(data.error)content.append(el('p',data.error))
  if(!data.unlocked){
    const master=entry('password','Мастер-пароль · от 12 символов')
    const confirmInput=entry('password','Повторите пароль')
    const submit=()=>{
      if(!data.exists&&confirmInput.value!==master.value){confirmInput.value='';confirmInput.placeholder='Пароли не совпадают';return}
      send('unlock',{secret:master.value})
      master.value=confirmInput.value=''
    }
    content.append(el('p',data.exists?'Введите пароль для доступа к сохранённым данным.':'Пароли этого профиля будут зашифрованы. Сбросить мастер-пароль нельзя. История и настройки хранятся отдельно.'),master)
    if(!data.exists)content.append(confirmInput)
    content.append(button(data.exists?'Разблокировать':'Создать хранилище',submit))
    if(!data.exists)content.append(button('Импорт копии с введённым мастер-паролем',()=>send('import',{secret:master.value})))
    content.onkeydown=e=>{if(e.key==='Enter')submit()}
    master.focus();return
  }
  const actions=el('div');actions.className='actions'
  actions.append(button('Заблокировать',()=>send('lock')),button('Сохранить зашифрованную копию',()=>send('export')))
  content.append(actions,el('small','Автоблокировка через 5 минут после операции с хранилищем.'))
  const origin=data.origin
  content.append(el('h3',origin||'Для добавления откройте сайт HTTPS'))
  if(origin){
    const login=entry('text','Логин'),pw=entry('password','Пароль')
    content.append(login,pw)
    const buttons=el('div');buttons.className='actions'
    buttons.append(button('Сгенерировать',()=>{
      const bytes=crypto.getRandomValues(new Uint8Array(24))
      pw.value=Array.from(bytes,b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b%64]).join('')
    }),button('Показать / скрыть',()=>pw.type=pw.type==='password'?'text':'password'),button('Сохранить',()=>{
      if(data.rows.some(x=>x.login===login.value&&x.origin===origin)&&!confirm('Заменить пароль?'))return
      send('save',{origin,login:login.value,secret:pw.value})
      pw.value=''
    }))
    content.append(buttons)
  }
  for(const row of data.rows){
    const line=el('div');line.className='record'
    const text=el('div');text.append(el('b',row.origin),el('small',row.login))
    line.append(text)
    if(row.origin===origin)line.append(button('Подставить',()=>send('fill',{id:row.id,origin})))
    line.append(button('Удалить',()=>{if(confirm('Удалить запись?'))send('delete',{id:row.id})}))
    content.append(line)
  }
}
