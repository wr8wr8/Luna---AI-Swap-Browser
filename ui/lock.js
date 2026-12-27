const form=document.querySelector('form'),input=document.querySelector('input'),bio=document.querySelector('[type=button]')
bio.hidden=new URLSearchParams(location.search).get('bio')!=='on'
form.onsubmit=e=>{e.preventDefault();gate.open('password',input.value);input.value=''}
bio.onclick=()=>gate.open('bio')
gate.failed(()=>{document.querySelector('small').textContent='Не удалось разблокировать. Проверьте пароль.';input.focus()})
