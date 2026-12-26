const $ = (s) => document.querySelector(s),
  field = $("input");
document
  .querySelectorAll("[data-a]")
  .forEach((b) => (b.onclick = () => bar.send(b.dataset.a)));
$("form").onsubmit = (e) => {
  e.preventDefault();
  bar.send("go", field.value);
  field.blur();
};
field.onfocus = () => field.select();
let current;
bar.update(({ name, tabs, active, focus,marked,proxy,privateMode }) => {
  document.querySelector("[data-a=mark]").classList.toggle("saved",marked);
  $("small").textContent = (privateMode?"◐ ":"")+(proxy?"↔ ":"")+name;
  $("#tabs").replaceChildren();
  for (const t of tabs) {
    const b = document.createElement("button"),
      label = document.createElement("span"),
      x = document.createElement("span");
    label.textContent = t.title || "Новая вкладка";
    x.textContent = "×";
    b.append(label, x);
    b.onclick = (e) => bar.send(e.target === x ? "close" : "select", t.id);
    if (t.id === active) {
      b.className = "current";
      if (document.activeElement !== field || current !== active)
        field.value = t.url;
      current = active;
    }
    $("#tabs").append(b);
  }
  if (focus) {
    field.focus();
    field.select();
  }
});
lucide.createIcons();
bar.notice(text=>{$('#error').textContent=text;$('#error').hidden=false;setTimeout(()=>$('#error').hidden=true,4200)})

const finder=$('#finder')
bar.find(()=>{finder.hidden=false;finder.focus();finder.select()})
finder.oninput=()=>bar.send('searchPage',finder.value)
finder.onkeydown=e=>{if(e.key==='Escape'){finder.hidden=true;bar.send('searchPage','')}if(e.key==='Enter')finder.oninput()}
