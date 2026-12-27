// Local only. No keystrokes leave the application.
function suggestions(input,provider,submit,resize=()=>{},records=()=>[]){
  const menu=document.createElement('div')
  menu.id='suggestions'
  menu.hidden=true
  menu.setAttribute('role','listbox')
  document.body.append(menu)
  input.setAttribute('role','combobox')
  input.setAttribute('aria-autocomplete','list')
  input.setAttribute('aria-controls',menu.id)
  let index=-1
  function hide(){
    index=-1
    input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-expanded','false')
    if(!menu.hidden){menu.hidden=true;resize(0)}
  }
  function show(){
    const q=input.value.trim().toLowerCase()
    if(!q||document.activeElement!==input)return hide()
    menu.replaceChildren()
    index=-1
    input.removeAttribute('aria-activedescendant')
    const seen=new Set()
    function add(title,action,url){
      if(seen.has(url)||menu.children.length>=5)return
      seen.add(url)
      const row=document.createElement('div'),detail=document.createElement('small')
      row.id='suggest-'+menu.children.length
      row.setAttribute('role','option')
      row.textContent=title
      detail.textContent=action
      row.append(detail)
      row.onmousedown=e=>e.preventDefault()
      row.onclick=()=>{hide();submit(url)}
      menu.append(row)
    }
    const text=input.value.trim(),engine=provider(),dest=searchLink(engine,text)
    add(text,dest===searchLink(engine,text,true)?'Поиск · '+engine:'Перейти',dest)
    for(const item of records()){
      if(menu.children.length>=5)break
      if((item.title+' '+item.url).toLowerCase().includes(q))add(item.title||item.url,new URL(item.url).host,item.url)
    }
    for(const host of ['chatgpt.com','github.com','google.com','youtube.com','claude.ai','wikipedia.org','reddit.com','yandex.ru']){
      if(host.startsWith(q))add(host,'Открыть сайт','https://'+host)
    }
    const rect=input.form.getBoundingClientRect()
    menu.style.left=rect.left+'px'
    menu.style.width=rect.width+'px'
    menu.style.top=rect.bottom+6+'px'
    menu.hidden=false
    input.setAttribute('aria-expanded','true')
    resize(menu.offsetHeight+12)
  }
  input.addEventListener('input',show)
  input.addEventListener('blur',hide)
  window.addEventListener('resize',hide)
  input.addEventListener('keydown',e=>{
    if(menu.hidden||e.isComposing)return
    if(e.key==='Escape'){hide();return}
    if(e.key==='Enter'&&index>=0){
      e.preventDefault()
      menu.children[index].click()
    }
    if(!['ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    const n=menu.children.length
    index=index<0?(e.key==='ArrowDown'?0:n-1):(index+(e.key==='ArrowDown'?1:-1)+n)%n
    Array.from(menu.children).forEach((row,i)=>row.setAttribute('aria-selected',String(index===i)))
    input.setAttribute('aria-activedescendant',menu.children[index].id)
  })
  return hide
}
