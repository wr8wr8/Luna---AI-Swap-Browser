function layout(a,width,height,expanded,revealed,zen){
  const side=width>=760 && ['left','auto'].includes(a.tabs)
  const hidden=zen || (a.hideBar && !revealed)
  const x=hidden||!side?0:a.tabs==='auto'&&!expanded?52:216
  const y=hidden?5:(side?0:40)+({compact:40,large:56}[a.density]||48)
  return {x,y,width:width-x,height:Math.max(1,height-y)}
}
module.exports={layout}
