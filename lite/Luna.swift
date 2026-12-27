import AppKit

final class Reader: NSObject, NSApplicationDelegate, NSTextViewDelegate {
    let win = NSWindow(contentRect: NSRect(x:0,y:0,width:920,height:690), styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
    let input=NSTextField()
    let text=NSTextView()
    let scroll=NSScrollView()
    var history=[URL]()
    var index = -1
    var child: Process?
    var serial=0
    var fontSize:CGFloat=17
    let tint=NSColor(calibratedRed:0.72,green:0.69,blue:1,alpha:1)
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool { true }
    func applicationWillTerminate(_ notification:Notification){ if child?.isRunning == true {child?.terminate()} }
    func applicationDidFinishLaunching(_ notification:Notification){
        win.title="Luna Lite"
        win.appearance=NSAppearance(named:.darkAqua)
        win.backgroundColor=NSColor(calibratedWhite:0.085,alpha:1)
        win.minSize=NSSize(width:530,height:360)
        let menu=NSMenu()
        let main=menu.addItem(withTitle:"Luna",action:nil,keyEquivalent:"")
        main.submenu=NSMenu()
        main.submenu?.addItem(withTitle:"Закрыть Luna",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let edit=menu.addItem(withTitle:"Правка",action:nil,keyEquivalent:"")
        edit.submenu=NSMenu()
        for (name,key,op) in [("Выделить всё","a","selectAll:"),("Копировать","c","copy:"),("Вставить","v","paste:"),("Вырезать","x","cut:")]{
            edit.submenu?.addItem(withTitle:name,action:NSSelectorFromString(op),keyEquivalent:key)
        }
        let address=edit.submenu?.addItem(withTitle:"Адрес",action:#selector(focus),keyEquivalent:"l")
        address?.target=self
        NSApp.mainMenu=menu
        let view=win.contentView!
        let bar=NSStackView()
        bar.spacing=9
        for (title,action) in [("←",#selector(back)),("→",#selector(forward)),("↻",#selector(reload)),("−",#selector(smaller)),("+",#selector(larger))]{
            let button=NSButton(title:title,target:self,action:action)
            button.bezelStyle = .rounded
            bar.addArrangedSubview(button)
        }
        input.placeholderString="Адрес HTTPS"
        input.target=self;input.action=#selector(go)
        input.bezelStyle = .roundedBezel
        input.setContentHuggingPriority(.defaultLow,for:.horizontal)
        bar.insertArrangedSubview(input,at:3)
        text.isEditable=false;text.isSelectable=true;text.delegate=self
        text.backgroundColor=win.backgroundColor
        text.textContainerInset=NSSize(width:36,height:26)
        text.isVerticallyResizable=true;text.isHorizontallyResizable=false
        text.autoresizingMask=[.width]
        text.textContainer?.containerSize=NSSize(width:920,height:CGFloat.greatestFiniteMagnitude)
        text.textContainer?.widthTracksTextView=true
        text.linkTextAttributes=[.foregroundColor:tint,.underlineStyle:NSUnderlineStyle.single.rawValue]
        scroll.documentView=text;scroll.hasVerticalScroller=true
        for item in [bar,scroll]{item.translatesAutoresizingMaskIntoConstraints=false;view.addSubview(item)}
        NSLayoutConstraint.activate([
            bar.leadingAnchor.constraint(equalTo:view.leadingAnchor,constant:14),bar.trailingAnchor.constraint(equalTo:view.trailingAnchor,constant:-14),
            bar.topAnchor.constraint(equalTo:view.topAnchor,constant:14),scroll.topAnchor.constraint(equalTo:bar.bottomAnchor,constant:14),
            scroll.leadingAnchor.constraint(equalTo:view.leadingAnchor),scroll.trailingAnchor.constraint(equalTo:view.trailingAnchor),scroll.bottomAnchor.constraint(equalTo:view.bottomAnchor)])
        display("☾   Luna Lite\n\nВведите HTTPS-адрес. Lite показывает текст и ссылки без JavaScript, cookies и расширений. Для интерактивных сайтов откройте Luna.")
        win.center();win.makeKeyAndOrderFront(nil);NSApp.activate(ignoringOtherApps:true);focus()
        if CommandLine.arguments.contains("--smoke"){DispatchQueue.main.asyncAfter(deadline:.now()+0.7){NSApp.terminate(nil)}}
    }
    func display(_ value:String){
        let s=NSMutableAttributedString(string:value,attributes:[.font:NSFont.systemFont(ofSize:fontSize),.foregroundColor:NSColor.labelColor])
        if let detector=try? NSDataDetector(types:NSTextCheckingResult.CheckingType.link.rawValue){
            for m in detector.matches(in:value,range:NSRange(location:0,length:s.length)){
                if let url=m.url,url.scheme=="https"{s.addAttribute(.link,value:url,range:m.range)}
            }
        }
        text.textStorage?.setAttributedString(s);text.scrollToBeginningOfDocument(nil)
    }
    @objc func focus(){win.makeFirstResponder(input);input.selectText(nil)}
    @objc func back(){if index>0{index-=1;reload()}}
    @objc func forward(){if index+1<history.count{index+=1;reload()}}
    @objc func smaller(){fontSize=max(12,fontSize-1);display(text.string)}
    @objc func larger(){fontSize=min(32,fontSize+1);display(text.string)}
    @objc func go(){
        let value=input.stringValue.trimmingCharacters(in:.whitespacesAndNewlines)
        if let url=URL(string:value.contains("://") ? value : "https://"+value){visit(url)}
    }
    func textView(_ textView:NSTextView,clickedOnLink link:Any,at charIndex:Int)->Bool{
        if let url=link as? URL{visit(url)}
        return true
    }
    func visit(_ url:URL){
        guard url.scheme=="https",url.host != nil,url.user==nil,url.password==nil else{return}
        history=Array(history.prefix(index+1));history.append(url);index+=1;reload()
    }
    @objc func reload(){
        guard index>=0 else{return}
        serial+=1
        let seq=serial
        if child?.isRunning==true {child?.terminate()}
        let url=history[index].absoluteString
        input.stringValue=url;display("Загрузка…")
        let p=Process(),pipe=Pipe()
        child=p
        p.executableURL=Bundle.main.url(forAuxiliaryExecutable:"luna-mcp")
        p.arguments=["--read",url];p.standardOutput=pipe;p.standardError=FileHandle.nullDevice
        do{try p.run()}catch{display("Нет доступа к luna-mcp");return}
        DispatchQueue.global(qos:.userInitiated).async{
            let bytes=pipe.fileHandleForReading.readDataToEndOfFile()
            p.waitUntilExit()
            let result=p.terminationStatus==0 ? String(decoding:bytes,as:UTF8.self) : "Страница недоступна для чтения в Lite."
            DispatchQueue.main.async{if self.serial==seq{self.display(result)}}
        }
    }
}
let app=NSApplication.shared
let reader=Reader()
app.setActivationPolicy(.regular)
app.delegate=reader
app.run()
