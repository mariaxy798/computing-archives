from build import *
from playwright.sync_api import sync_playwright
import fitz
def printbook(b,content,title,kind):
 html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>'+title+'</title><style>'+read('v4/print.css')+'''
 .prop{margin:26px 0;padding:13px 20px;border:1px solid #c4b081;background:#f9f4e7}.prop b{font:19px/1.9 "Noto Serif CJK SC";color:#22443d}.branch{font-size:16.5px;line-height:1.95}.branch p{margin:11px 0}.mymem th,.mymem td{text-align:center;padding:6px 2px;font:15px monospace}.tip{color:#815239;font-size:14px}.tip+p{margin-top:3px}.sub{font:15px/1.65 "Noto Sans CJK SC";margin-top:10px}.branch .call{margin:14px 0;padding-block:10px}.body{display:flow-root}.refs{line-height:1.8}.compact .body{font-size:15px;line-height:1.7}.compact h3{font-size:18px;margin:15px 0 5px}.compact .branch{font-size:15px;line-height:1.7}.compact p{margin:7px 0}.compact .call{margin:11px 0}.compact2 .body,.compact2 .branch{font-size:14px;line-height:1.65}.compact2 h3{font-size:17px;margin:10px 0 5px}
 </style></head><body>'''
 total=sum(len(seq) for c,seq in content)
 num=0
 for c,seq in content:
  for j,page in enumerate(seq):
   num+=1
   page=page.replace('~BACKGROUND~',uri(c['bg']+'.jpg')) if '~BACKGROUND~' in page else page
   html+=f'''<section><header><b>如果计算机尚未诞生　/　{kind}</b><span>档案 {c["no"]}　 · 　{c["full"]}</span></header><div class="body">{page}</div><footer><span>计算机科学基础　 ·　 第 {c["id"]} 章　{c["topic"]}</span><span>{num:02}　/　{total:02}</span></footer></section>'''
 t=b.new_page()
 t.set_content(html+'</body></html>');t.evaluate('document.fonts.ready')
 g=t.evaluate('''Array.from(document.querySelectorAll("section"),s=>{
 let gap=()=>Math.floor(s.lastChild.getBoundingClientRect().top-s.querySelector(".body").getBoundingClientRect().bottom)
 if(gap()<19)s.classList.add('compact')
 if(gap()<19)s.classList.add('compact2')
 return [gap(),s.className]})''')
 print(title,[i[0] for i in g],flush=True)
 t.pdf(path='../'+title+'.pdf',prefer_css_page_size=True,print_background=True)
 pdf=fitz.open('../'+title+'.pdf')
 print('pages',len(pdf),'expected',total,flush=True)
 for i,page in enumerate(pdf):
  page.get_pixmap(matrix=fitz.Matrix(.4,.4)).save('/tmp/'+title+str(i)+'.png')
 assert min(x[0] for x in g)>8 and len(pdf)==total
 t.close()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 cs=[parse(i) for i in [1,2,3]]
 printbook(b,[(c,notes(c)) for c in cs],'Chapters-1-3-Notes','入门讲义')
 printbook(b,[(c,dialogue(c)) for c in cs],'Chapters-1-3-Dialogue','分支剧本')
 b.close()
