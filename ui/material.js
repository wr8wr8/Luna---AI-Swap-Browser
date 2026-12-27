function material(a){
  const root=document.body
  root.dataset.icons=a.icons||'line'
  root.dataset.density=a.density||'standard'
  for(const [key,def,unit] of [['radius',18,'px'],['blur',20,'px'],['opacity',65,'%']]){
    const number=parseInt(a[key],10)
    root.style.setProperty('--'+key,(Number.isFinite(number)?number:def)+unit)
  }
  if(/^#[a-f0-9]{6}$/i.test(a.color||''))root.style.setProperty('--accent',a.color)
}
