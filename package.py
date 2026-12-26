"""From the source folder: python package.py. Supply pinned Chromium ZIPs under ../engines."""
import zipfile,shutil,plistlib,os,stat,sys
from pathlib import Path
for cpu,arch,src in [('windows-x64','x86_64-pc-windows-gnu','Win_x64'),('mac-arm64','aarch64-apple-darwin','Mac_Arm'),('mac-intel','x86_64-apple-darwin','Mac')]:
 if len(sys.argv)>1 and cpu not in sys.argv:continue
 win=cpu.startswith('windows')
 path='../Luna-0.3-Portable-'+cpu+'.zip'
 base='Luna.app/Contents/'
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=2) as out:
  out.write('CHROMIUM-LICENSE.txt')
  out.write('Portable.txt')
  if not win:
   info=dict(CFBundleName='Luna',CFBundleDisplayName='Luna',CFBundleIdentifier='app.luna.browser.manager',CFBundleExecutable='Luna',CFBundlePackageType='APPL',CFBundleShortVersionString='0.3.0',CFBundleVersion="3",CFBundleIconFile='luna.icns',LSUIElement=True,LSMinimumSystemVersion='13.0')
   out.writestr(base+'Info.plist',plistlib.dumps(info))
   out.write('luna.icns',base+'Resources/luna.icns')
  p=Path('target',arch,'release','luna.exe' if win else 'luna')
  launcher=zipfile.ZipInfo('Luna.exe' if win else base+'MacOS/Luna')
  launcher.external_attr=0o100755<<16
  out.writestr(launcher,p.read_bytes(),zipfile.ZIP_DEFLATED)
  with zipfile.ZipFile('../engines/'+src+'.zip') as engine:
   for item in engine.infolist():
    if item.filename.endswith(('interactive_ui_tests.exe','setup.exe')):continue
    dest=zipfile.ZipInfo(('' if win else base+'Resources/')+item.filename,item.date_time)
    dest.create_system=item.create_system;dest.external_attr=item.external_attr;dest.compress_type=zipfile.ZIP_DEFLATED
    if hasattr(dest,'_compresslevel'):dest._compresslevel=2
    with engine.open(item) as orig,out.open(dest,'w') as dst:shutil.copyfileobj(orig,dst,1024*1024)
 print(path,os.stat(path).st_size,flush=True)
