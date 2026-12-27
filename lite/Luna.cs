using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Text;
using System.Windows.Forms;
class LunaLite : Form {
    readonly TextBox address = new TextBox();
    readonly RichTextBox text = new RichTextBox();
    readonly List<string> history = new List<string>();
    int index=-1, serial;
    Process process;
    [STAThread] static void Main(string[] args){
        Application.EnableVisualStyles();
        var form = new LunaLite();
        if(Array.IndexOf(args,"--smoke")>=0)form.Shown+=async (s,e)=>{await System.Threading.Tasks.Task.Delay(700);File.WriteAllText("lite-memory.txt",Process.GetCurrentProcess().WorkingSet64.ToString());form.Close();};
        Application.Run(form);
    }
    void Stop(){
        try{if(process!=null&&!process.HasExited)process.Kill();}catch(InvalidOperationException){}
    }
    public LunaLite(){
        Text="Luna Lite";ClientSize=new Size(960,690);MinimumSize=new Size(510,360);
        BackColor=Color.FromArgb(24,24,32);ForeColor=Color.WhiteSmoke;Padding=new Padding(20);
        Font=new Font("Segoe UI",11);
        var bar=new TableLayoutPanel{Height=52,Dock=DockStyle.Top,ColumnCount=6,RowCount=1};
        var labels=new[]{"←","→","↻","","−","+"};
        for(int i=0;i<6;i++){
            int n=i;
            bar.ColumnStyles.Add(n==3?new ColumnStyle(SizeType.Percent,100):new ColumnStyle(SizeType.Absolute,49));
            if(n==3){bar.Controls.Add(address,n,0);continue;}
            var b=new Button{Text=labels[n],FlatStyle=FlatStyle.Flat,Height=34,ForeColor=Color.FromArgb(198,180,255)};
            b.FlatAppearance.BorderSize=0;
            b.Click+=(s,e)=>{
                if(n==0&&index>0)LoadPage(history[--index]);
                if(n==1&&index+1<history.Count)LoadPage(history[++index]);
                if(n==2&&index>=0)LoadPage(history[index]);
                if(n>=4)text.ZoomFactor=Math.Max(.7f,Math.Min(2.5f,text.ZoomFactor+(n==4?-.1f:.1f)));
            };
            bar.Controls.Add(b,n,0);
        }
        address.Dock=DockStyle.Fill;address.BackColor=Color.FromArgb(43,43,56);address.ForeColor=ForeColor;address.BorderStyle=BorderStyle.FixedSingle;
        address.KeyDown+=(s,e)=>{if(e.KeyCode==Keys.Enter){e.SuppressKeyPress=true;Visit(address.Text);}};
        KeyPreview=true;KeyDown+=(s,e)=>{if(e.Control&&e.KeyCode==Keys.L){address.Focus();address.SelectAll();e.SuppressKeyPress=true;}};
        text.Dock=DockStyle.Fill;text.ReadOnly=true;text.BorderStyle=BorderStyle.None;text.BackColor=BackColor;text.ForeColor=ForeColor;
        text.Font=new Font("Segoe UI",13);text.LinkClicked+=(s,e)=>Visit(e.LinkText);
        text.Text="☾   Luna Lite\n\nВведите HTTPS-адрес. Lite показывает текст и ссылки без JavaScript, cookies и расширений. Для интерактивных сайтов откройте Luna.";
        Controls.Add(text);Controls.Add(bar);
        FormClosed+=(s,e)=>Stop();Shown+=(s,e)=>address.Focus();
    }
    void Visit(string input){
        Uri uri;
        if(!Uri.TryCreate(input.Contains("://")?input:"https://"+input,UriKind.Absolute,out uri)||uri.Scheme!="https"||uri.UserInfo!=""||!uri.IsDefaultPort)return;
        history.RemoveRange(index+1,history.Count-index-1);history.Add(uri.AbsoluteUri);index++;
        LoadPage(uri.AbsoluteUri);
    }
    async void LoadPage(string url){
        Stop();int id=++serial;
        address.Text=url;text.Text="Загрузка…";
        try{
            var info=new ProcessStartInfo(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"luna-mcp.exe"),"--read \""+url.Replace("\"","%22")+"\""){
                UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8};
            using(var child=Process.Start(info)){
                process=child;
                string result=await child.StandardOutput.ReadToEndAsync();
                child.WaitForExit();
                if(id==serial&&!IsDisposed)text.Text=child.ExitCode==0?result:"Страница недоступна для чтения в Lite.";
            }
        }catch(Exception){if(id==serial&&!IsDisposed)text.Text="Не удалось открыть страницу.";}
        finally{if(id==serial)process=null;}
    }
}
