const $ = (s) => document.querySelector(s),
  dialog = $("dialog"),
  icons = () => lucide.createIcons(),
  icon = (n) => '<i data-lucide="' + n + '"></i>';
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const devices = ["MacBook", "Windows", "iPhone", "Системный"];
const initial = {
  profiles: ["Алексей", "София", "Работа"].map((name, i) => ({
    name,
    id: crypto.randomUUID(),
    device: i,
    avatar: i,
    ext: [],
  })),
  extensions: [],
  privacy: true,
};
let state = initial,
  live = {},
  timer;
function toast(t) {
  clearTimeout(timer);
  $("aside").textContent = t;
  $("aside").hidden = false;
  timer = setTimeout(() => ($("aside").hidden = true), 4200);
}
function modal(title, html) {
  dialog.innerHTML =
    "<h2>" +
    title +
    '<button class="icon" id="close">' +
    icon("x") +
    "</button></h2>" +
    html +
    '<small id="error"></small>';
  $("#close").onclick = () => dialog.close();
  icons();
  dialog.showModal();
}
window.onunhandledrejection = (e) => {
  let m = e.reason.message || String(e.reason);
  if (dialog.open) $("#error").textContent = m;
  else toast(m);
};
function save(next = state) {
  persist(next);
  state = next;
  dialog.close();
  render();
}
function drawTheme(s) {
  document.body.style.setProperty("--accent", s.accent || "#b9abff");
  $("#sky").style.filter =
    "hue-rotate(" + (s.hue || 0) + "deg) brightness(" + (s.light || 100) + "%)";
  $("#sky").style.backgroundImage = s.wall ? "url(" + s.wall + ")" : "";
  $("#sky").style.backgroundSize = s.wall ? "cover" : "";
}
function render() {
  drawTheme(state);
  $("section").replaceChildren();
  $("#order").innerHTML=icon("arrow-down-wide-narrow")+(state.sorted?"По остатку":"По порядку")
 const profiles=[...state.profiles]
 if(state.sorted)profiles.sort((a,b)=>remaining(b)-remaining(a))
 for(const p of profiles){
 const el=document.createElement("article"),status=live[p.id]||{},q=p.last
 el.dataset.profile=p.id
     el.innerHTML =
      '<button class="tool" title="Пароли и настройки">'+icon('sliders-horizontal')+'</button><button class="icon" title="Изменить профиль">' +
      icon("ellipsis") +
      '</button><img alt="" class="avatar ' +
      (p.photo ? "photo" : "") +
      '" src="' +
      (p.photo || "p" + p.avatar + ".png") +
      '"><h3>' +
      esc(p.name) +
      '</h3><div class="os">' +
      icon(["laptop", "monitor", "smartphone", "globe"][p.device]) +
      devices[p.device] +
      '</div><button class="quota" title="Остаток лимитов GPT">' +
      bars(q)+'<div class="stamp">'+(q?(Date.now()-q.time>600000?'Устарело · ':'GPT · ')+new Date(q.time).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):p.poll?'Проверить GPT':'Подключить GPT')+'</div>'+
      '</button><button class="launch">' +
      (status.open ? "Перейти" : "Открыть") +
      icon("arrow-up-right") +
      "</button>";
    if(status.open){
      const label=document.createElement('span')
      label.className='signal'
      label.textContent=({private:'Временный сеанс',on:'Защита включена',off:'Стандартный',partial:'Часть защиты недоступна',basic:'Без расширений',pending:'Нет связи с расширением'})[status.protection]||'Запущен'
      el.querySelector('.os').replaceChildren(label)
    }
    el.querySelector(".tool").onclick=()=>tools(p);el.querySelector(".icon").onclick = () => edit(p);
    el.querySelector(".quota").onclick = () => limits(p);
    el.querySelector(".launch").onclick = () => launch(p);
    $("section").append(el);
  }
  if (!$("section").children.length)
    $("section").textContent = state.profiles.length
      ? "Ничего не найдено"
      : "Создайте первый профиль";
  icons();
}
async function launch(p, route='home',tab=null,site=null) {
 
 try{await window.luna.open({...p,route,tab,site,engine:state.engine||'DuckDuckGo',start:state.start,startUrl:new URL(providers[state.engine]||providers.DuckDuckGo).origin+'/',basic:state.basic,adsList:state.adsList,denyList:state.denyList,report:state.report,hotkeys:state.hotkeys,remember:!!state.remember,adaptive:!!state.adaptive,appearance:appearanceOf(state,p),photo:undefined,sleep:state.sleep??30,except:state.except||[],privacy:state.privacy,ext:state.extensions.filter(e=>p.ext.includes(e.id))})}catch(err){toast(err.message);return}
 dialog.close()
}
function limits(p){
 modal("Лимиты GPT",'<div id="detail">'+details(p)+'</div><small>Источник — chatgpt.com/codex/settings/usage. Лимиты других режимов чата могут отличаться. Проверка открывает фоновую вкладку каждые пять минут, пока профиль запущен. Для изменения режима перезапустите профиль.</small><button class="wide primary" id="usage">Открыть страницу GPT</button><button class="wide" id="check">'+(p.poll?'Обновить сейчас':'Включить проверку')+'</button>')
 $('#detail').dataset.id=p.id
 $('#usage').onclick=()=>launch(p,'usage')
 $('#check').onclick=()=>{
 if(!p.poll){p.poll=true;save();if(live[p.id]?.open)return toast('Закройте и снова запустите профиль');return launch(p,'usage')}
 if(!live[p.id]?.open)return launch(p,'usage')
 return launch(p,'check')
 }
}
function upload(fn, size = 360) {
  let input = document.createElement("input");
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/webp";
  input.onchange = async () => {
    if (!input.files.length) return;
    const pic = await createImageBitmap(input.files[0]),
      c = document.createElement("canvas"),
      s = Math.min(1, size / Math.max(pic.width, pic.height));
    c.width = pic.width * s;
    c.height = pic.height * s;
    c.getContext("2d").drawImage(pic, 0, 0, c.width, c.height);
    fn(c.toDataURL("image/webp", 0.81));
  };
  input.click();
}
function edit(old) {
  let p = old
    ? structuredClone(old)
    : {
        id: crypto.randomUUID(),
        device: 3,
        avatar: state.profiles.length % 15,
        name: "",
        ext: state.extensions.filter((e) => e.auto).map((e) => e.id),
      };
  modal(
    old ? "Настройки профиля" : "Новый профиль",
    '<form><div class="gallery">' +
      Array.from({length:15},(_,i)=>i)
        .map(
          (n) =>
            '<button type="button" class="pick"><img src="p' +
            n +
            '.png"></button>',
        )
        .join("") +
      '<button type="button" id="photo">' +
      icon("image-plus") +
      '</button></div><input maxlength="40" required pattern=".*\\S.*" placeholder="Название профиля" value="' +
      esc(p.name) +
      '"><select>' +
      devices
        .map(
          (d, i) =>
            "<option " +
            (p.device == i ? "selected" : "") +
            ">" +
            d +
            "</option>",
        )
        .join("") +
      '</select><select id="profileTint" aria-label="Цвет профиля">'+['Общий цвет','Сирень','Мята','Голубой','Персик','Роза'].map((name,i)=>{
        const value=['','violet','mint','blue','peach','rose'][i]
        return '<option value="'+value+'" '+(value===p.tint?'selected':'')+'>'+name+'</option>'
      }).join('')+'</select><small>Пресет задаёт размер окна. Размер не меняет систему или IP.</small><details id="network" '+(p.proxy?'open':'')+'><summary>Сеть и приватность'+(p.proxy?' · Прокси':'')+'</summary><small>Прокси для этого профиля · HTTP, HTTPS, SOCKS5</small><input id="proxy" autocomplete="off" spellcheck="false" placeholder="socks5://host:1080" value="'+esc(p.proxy||'')+'"><small>Пустое поле — системная сеть. Временный сеанс отключает ZIP-расширения. Настройки и скачанные файлы остаются. Без логина и пароля. Изменения вступят в силу после перезапуска профиля.</small>'+[['privateMode','Не сохранять сеанс после закрытия'],['tracking','Блокировать известные трекеры'],['cookies','Ограничить сторонние cookies'],['signals','Отправлять DNT и GPC'],['rtc','Ограничить WebRTC'],['media','Блокировать камеру и микрофон'],
        ['clean','Удалять UTM и рекламные метки при переходах'],
        ['secure','Только HTTPS и WSS · блокировать HTTP и WS'],
        ['referrer','Скрывать Referer между разными источниками'],
        ['pings','Блокировать запросы типа ping'],
        ['fonts','Блокировать шрифты с других хостов'],
        ['popups','Запрещать сайтам открывать новые вкладки']].map(([key,title])=>
        (key==='privateMode'?'<h4>Сеанс и разрешения</h4>':key==='clean'?'<h4>Дополнительные фильтры</h4>':'')+
        '<label><input type="checkbox" role="switch" data-net="'+key+'" '+((p.net?.[key]??(['tracking','cookies','signals','rtc','media'].includes(key)&&state.privacy))?'checked':'')+'>'+title+'</label>').join('')+'<small>Дополнительные фильтры могут нарушить вход, оплату и отображение сайтов. При проблемах отключите их и перезапустите профиль.</small></details><label><input id="poll" type="checkbox" ' +
      (p.poll ? "checked" : "") +
      ">Проверять лимиты GPT</label><b>Расширения</b>" +
      state.extensions
        .map(
          (e) =>
            '<label><input class="ext" type="checkbox" value="' +
            e.id +
            '" ' +
            (p.ext.includes(e.id) ? "checked" : "") +
            ">" +
            esc(e.name) +
            "</label>",
        )
        .join("") +
      "<small>" +
      (state.extensions.length
        ? "Изменения вступят в силу при повторном открытии профиля."
        : "Добавьте их в разделе «Расширения».") +
      '</small><button class="primary">' +
      (old ? "Сохранить" : "Создать профиль") +
      "</button></form>" +
      (old ? '<button class="wide" id="clone">Копировать настройки профиля</button><button class="wide danger">Удалить профиль</button>' : ""),
  );
  setupShield(p)
  function mark() {
    document
      .querySelectorAll(".pick,#photo")
      .forEach((b, i) =>
        b.classList.toggle("selected", p.photo ? i === 15 : i === p.avatar),
      );
  }
  mark();
  document.querySelectorAll(".pick").forEach(
    (b, i) =>
      (b.onclick = () => {
        p.avatar = i;
        delete p.photo;
        mark();
      }),
  );
  $("#photo").onclick = () =>
    upload((pic) => {
      p.photo = pic;
      mark();
    });
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    try {p.proxy=await api('proxy',$('#proxy').value.trim())} catch(err){$('#network').open=true;$('#error').textContent=err.message;$('#proxy').focus();return}
    p.compat=$("#compat").value
    p.net=Object.fromEntries([...document.querySelectorAll('[data-net]')].map(x=>[x.dataset.net,x.checked]))
    p.name = $("form>input").value.trim();
    p.device = $("form>select").selectedIndex;
    p.tint = $('#profileTint').value
    p.poll = $("#poll").checked;
    if (!p.poll) delete p.last;
    p.ext = [...document.querySelectorAll(".ext:checked")].map((e) => e.value);
    $("#query").value = "";
    save({
      ...state,
      profiles: old
        ? state.profiles.map((x) => (x === old ? p : x))
        : [...state.profiles, p],
    });
  };
  if(old)$('#clone').onclick=()=>{
    const {avatar,device,ext,tint,net}=old
    const copy={id:crypto.randomUUID(),name:old.name.slice(0,30)+' · копия',avatar,device,tint,ext:[...ext],net:{...net},poll:false}
    save({...state,profiles:[...state.profiles,copy]})
  }
  if (old)
    $(".danger").onclick = async () => {
      if (live[p.id]?.open) throw Error("Сначала закройте окно профиля");
      if (confirm("Удалить профиль, пароли Luna Vault, историю, закладки и данные сайтов?")) {
        await window.luna?.clear(p.id);
        save({ ...state, profiles: state.profiles.filter((x) => x !== old) });
      }
    };
}
$("#extensions").onclick = function library() {
  modal(
    "Расширения",
    "<small>Галочка добавляет расширение в новые профили. Для существующих выберите его в настройках профиля.</small>" +
      state.extensions
        .map(
          (e) =>
            '<div class="row"><label><input type="checkbox" ' +
            (e.auto ? "checked" : "") +
            ">" +
            esc(e.name) +
            '</label><button class="icon danger">' +
            icon("trash-2") +
            "</button></div>",
        )
        .join("") +
      '<button class="wide" id="zip">' +
      icon("file-archive") +
      'Импорт ZIP</button><small>Загружайте только проверенные расширения Manifest V3. Они могут читать данные сайтов. После изменения списка перезапустите профиль.</small><form><input required type="url" placeholder="Ссылка на Chrome Web Store"><button class="primary">Добавить ссылку</button></form><small>Ссылка открывает страницу магазина. Доступна загрузка совместимых ZIP, установка из магазина не поддерживается.</small>',
  );
  const add = (e) => {
    state.extensions.push({ ...e, auto: true });
    save();
    library();
  };
  $("#zip").onclick = async () => {
    if (!window.luna) throw Error("Импорт доступен в приложении");
    const e = await window.luna.zip();
    if (e) add(e);
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const url = new URL($("form input").value);
    if (
      url.origin !== "https://chromewebstore.google.com" ||
      !url.pathname.startsWith("/detail/")
    )
      return ($("#error").textContent = "Нужна ссылка на страницу расширения");
    add({
      id: crypto.randomUUID(),
      name: decodeURIComponent(url.pathname.split("/")[2]),
      url: url.href,
    });
  };
  document.querySelectorAll(".row").forEach((r, i) => {
    r.querySelector("input").onchange = (e) => {
      state.extensions[i].auto = e.target.checked;
      persist(state);
    };
    r.querySelector("button").onclick = () => {
      state.extensions.splice(i, 1);
      save();
      library();
    };
  });
};
$("#theme").onclick = () => {
  let s = { ...state };
  modal(
    "Оформление",
    'Цвет акцента<input type="color" value="' +
      (s.accent || "#b9abff") +
      '">Оттенок обоев<input type="range" min="-180" max="180" value="' +
      (s.hue || 0) +
      '">Яркость<input type="range" min="30" max="125" value="' +
      (s.light || 100) +
      '"><button class="wide" id="wall">Выбрать обои</button><button class="wide" id="reset">Вернуть стандартные</button><button class="wide primary">Сохранить</button>',
  );
  dialog.querySelectorAll("input").forEach(
    (e, i) =>
      (e.oninput = () => {
        s[["accent", "hue", "light"][i]] = e.value;
        drawTheme(s);
      }),
  );
  $("#wall").onclick = () =>
    upload((pic) => {
      s.wall = pic;
      drawTheme(s);
    }, 1920);
  $("#reset").onclick = () =>
    save({ ...state, ambient:null, accent: null, hue: null, light: null, wall: null });
  $(".primary").onclick = async () => {
    s.ambient=await sampleWall(s.wall||'dusk.webp')
    save(s)
  };
};
dialog.onclose = () => drawTheme(state);

$('#order').onclick=()=>save({...state,sorted:!state.sorted})
$('#search').onclick=$('#jumpBtn').onclick=quick
document.addEventListener('keydown',e=>{if(!$('#prefs').open&&(e.ctrlKey||e.metaKey)&&e.code==='KeyK'&&!dialog.open){e.preventDefault();quick()}})
$('#add').onclick=()=>edit()
function redraw(){
 for(const el of document.querySelectorAll('article')){
 const p=state.profiles.find(p=>p.id===el.dataset.profile)
 if(p)el.querySelectorAll('.meter').forEach((m,i)=>{const t=document.createElement('div');t.innerHTML=bars(p.last);m.replaceWith(t.children[i])})
 }
 if($('#detail')){const p=state.profiles.find(p=>p.id===$('#detail').dataset.id);if(p)$('#detail').innerHTML=details(p)}
}
async function refresh(){
 const s=await api('status')
 const summary=o=>Object.entries(o).map(([k,v])=>k+v.protection).join()
 let changed=false,update=summary(s)!==summary(live)
 live=s
 for(const p of state.profiles){
 const status=s[p.id]
 if(p.poll&&status?.quota&&status.quota.time!==p.last?.time){
   const reset=recordLimit(p,status.quota)
   if(reset.length&&p.notifyReset)api('limitNotice',{id:p.id,windows:reset})
   changed=true
 }
 if(status?.message&&p.last){delete p.last;changed=true}
 }
 if(changed)persist(state)
 if(changed||update)render()
 if($('#detail'))redraw()
}
;(async()=>{
 state=await api('state')||initial
 save()
 await refresh()
 setInterval(()=>{if(!document.hidden||state.profiles.some(p=>p.poll))refresh()},4800);setInterval(redraw,15000);setInterval(()=>{if(!dialog.open&&state.profiles.some(p=>p.last))render()},60000)
})()