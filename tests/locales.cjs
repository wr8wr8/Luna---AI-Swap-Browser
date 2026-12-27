// Stage unused Chromium translations outside the portable build before signing.
const fs=require('node:fs')
const path=require('node:path')
const [platform,arch]=process.argv.slice(2)
if(!['win32','darwin'].includes(platform)||!['arm64','x64'].includes(arch))throw Error('Unknown build target')
const mac=platform==='darwin'
const source=path.join('dist',`Luna-${platform}-${arch}`,mac?
  'Luna.app/Contents/Frameworks/Electron Framework.framework/Versions/A/Resources':'locales')
const target=path.join('dist','unused-locales',platform+'-'+arch)
const files=fs.readdirSync(source).filter(name=>name.endsWith(mac?'.lproj':'.pak'))
for(const language of mac?['en.lproj','ru.lproj','zh_CN.lproj']:['en-US.pak','ru.pak','zh-CN.pak']){
  if(!files.includes(language))throw Error('Missing translation: '+language)
}
fs.mkdirSync(target,{recursive:true})
for(const file of files){
  if(!/^(?:Base|en|ru|zh)(?:[._-])/.test(file))fs.renameSync(path.join(source,file),path.join(target,file))
}
