// Sandboxed document preload. Never expose an IPC bridge or synthesize device data.
const {contextBridge}=require('electron')
const flags=process.argv.find(x=>x.startsWith('--luna-guards='))?.split('=')[1]?.split(',')||[]
if(flags.length&&/^https?:$/.test(location.protocol)){
  contextBridge.executeInMainWorld({
    args:[flags],
    func:(items)=>{
      const deny=()=>{throw new DOMException('Access denied by Luna profile','NotAllowedError')}
      const protect=(target,name,descriptor)=>{
        if(!target)return
        try{Object.defineProperty(target,name,{...descriptor,configurable:false})}catch{}
      }
      const block=(obj,keys)=>keys.forEach(name=>{if(obj&&name in obj)protect(obj,name,{value:deny,writable:false})})
      const hide=(obj,keys)=>keys.forEach(name=>{if(obj&&name in obj)protect(obj,name,{value:undefined,writable:false})})
      if(items.includes('canvas')){
        block(window.HTMLCanvasElement?.prototype,['toDataURL','toBlob'])
        block(window.CanvasRenderingContext2D?.prototype,['getImageData'])
        block(window.OffscreenCanvas?.prototype,['convertToBlob'])
        block(window.OffscreenCanvasRenderingContext2D?.prototype,['getImageData'])
        for(const api of [window.WebGLRenderingContext,window.WebGL2RenderingContext])block(api?.prototype,['readPixels'])
      }
      if(items.includes('audio'))hide(window,['AudioContext','webkitAudioContext','OfflineAudioContext','webkitOfflineAudioContext'])
      if(items.includes('hardware'))hide(Navigator.prototype,['deviceMemory','hardwareConcurrency','getBattery','connection'])
      if(items.includes('devices'))block(window.MediaDevices?.prototype,['enumerateDevices','getDisplayMedia'])
      if(items.includes('clipboard'))block(window.Clipboard?.prototype,['read','readText'])
      if(items.includes('noRtc'))hide(window,['RTCPeerConnection','webkitRTCPeerConnection','RTCDataChannel'])
      if(items.includes('screen'))hide(Screen.prototype,['availHeight','availWidth','availLeft','availTop','colorDepth','pixelDepth','width','height'])
      if(items.includes('fontsLocal'))hide(window,['queryLocalFonts'])
    }
  })
}
