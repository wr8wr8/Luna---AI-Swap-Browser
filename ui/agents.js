const agentSessions=new Map()
function claudeServer(id,config){
  return {['luna_'+id.slice(0,8)]:{type:'stdio',command:config.command,env:{LUNA_SESSION:config.session}}}
}
function agentMenu(){
  modal('Агенты MCP','<div id="agentList"></div><small>Новый временный профиль с отдельными cookies и вкладками. Укажите разрешённые HTTPS-сайты через запятую. Не открывайте личные данные в окне агента. Закрытие окна отзывает доступ.</small><input id="agentLabel" maxlength="30" placeholder="Имя агента"><input id="origins" placeholder="https://example.com"><label><input id="interactive" type="checkbox"> Разрешить клики и ввод текста</label><small>Клики могут отправлять формы. Страницы и снимки экрана доступны агенту.</small><button class="wide primary" id="startAgent">Открыть профиль агента</button>')
  const host=$('#agentList')
  async function draw(){
    const sessions=await api('agents')
    if(!host.isConnected)return
    host.replaceChildren()
    for(const id of agentSessions.keys())if(!sessions.some(x=>x.id===id))agentSessions.delete(id)
    for(const row of sessions){
      const section=document.createElement('div')
      section.className='orbit'
      const name=document.createElement('b'),info=document.createElement('small')
      name.textContent=row.name
      info.textContent=row.origins.join(', ')+' · '+(row.edit?'Действия':'Чтение')+' · '+row.actions+' команд · '+(row.last||'Ожидание')
      section.append(name,info)
      const action=(title,fn)=>{
        const button=document.createElement('button')
        button.textContent=title;button.onclick=fn
        section.append(button)
      }
      action(row.paused?'Продолжить':'Пауза',async()=>{await api('agentPause',row.id);draw()})
      action('Окно',()=>api('agentFocus',row.id))
      action('Отключить',async()=>{await api('agentStop',row.id);draw()})
      const config=agentSessions.get(row.id)
      if(config){
        const copy=async value=>{await navigator.clipboard.writeText(value);info.textContent='Скопировано. Конфигурация содержит секрет текущего сеанса.'}
        action('TOML · MCP',()=>copy('[mcp_servers.luna_'+row.id.slice(0,8)+']\ncommand = '+JSON.stringify(config.command)+'\nenv = { LUNA_SESSION = '+JSON.stringify(config.session)+' }'))
        action('Claude · JSON',()=>copy(JSON.stringify({mcpServers:claudeServer(row.id,config)},null,2)))
      }
      host.append(section)
    }
  }
  $('#startAgent').onclick=async()=>{
    const result=await api('agentStart',{label:$('#agentLabel').value,origins:$('#origins').value,edit:$('#interactive').checked})
    agentSessions.set(result.id,result)
    await draw()
  }
  draw()
  const timer=setInterval(()=>{if(!host.isConnected||!dialog.open)clearInterval(timer);else draw()},5000)
  dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
}
$('#agentButton').onclick=agentMenu
async function protectionStatus(){
  $('#protect').hidden=!await api('protected')
}
$('#protect').onclick=async()=>{
  if(await api('protected'))return api('lock')
  modal('Мастер-пароль Luna','<small>Закройте все профили и сделайте резервную копию Data. После шифрования старые версии не смогут открыть эти настройки. Сброс пароля невозможен. Cookies и файлы сайтов остаются в хранилище Chromium.</small><input type="password" id="master" autocomplete="new-password" placeholder="Минимум 12 символов"><input type="password" id="repeat" autocomplete="new-password" placeholder="Повторите пароль"><button id="encrypt" class="wide primary">Зашифровать данные Luna</button>')
  $('#encrypt').onclick=async()=>{
    if($('#master').value!==$('#repeat').value)return $('#error').textContent='Пароли не совпадают'
    await writes
    await api('protect',$('#master').value)
    dialog.close()
    await protectionStatus()
  }
}
protectionStatus()
