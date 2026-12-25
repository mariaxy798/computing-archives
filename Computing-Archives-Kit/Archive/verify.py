from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page(viewport=dict(width=1366,height=800))
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)[:180]))
 t.set_default_timeout(10000);t.set_default_navigation_timeout(60000)
 web=Path(__file__).resolve().parent.parent
 t.route("http://archive.test/**",lambda r:r.fulfill(status=200,content_type="text/html;charset=utf-8",body=(web/(r.request.url.split('/')[-1] or "Computing-Archives.html")).read_text()))
 t.goto("http://archive.test/")
 def shot(name):
  t.wait_for_timeout(180);t.screenshot(path=f'/tmp/arch-{name}.jpg',quality=92,full_page=True)
 def chapter(i):
  t.locator(f'button[data-id="{i}"]').click()
  f=t.frames[-1];f.wait_for_selector('.jacket');return f
 shot('shelf')
 for i in [1,2,3,11]:
  f=chapter(i);E=f.evaluate
  if i==1:f.locator('.studentPick[data-student=boy]').click()
  assert E('student')=='boy'
  shot(str(i)+'boy')
  f.locator('.jacket .primary').click()
  f.locator('.forward').first.click()
  if i==11:
   f.locator('.home').click()
   continue
  E('wardrobe()')
  f.locator('.portraits .studentPick[data-student=girl]').click()
  assert E('student')=='girl' and E('lineNo')==1
  E('wardrobe()')
  f.locator('.portraits .studentPick[data-student=boy]').click()
  assert E('student')=='boy'
  result=E('''()=>{
   let count=0,branches=0;go(1);while(n<10&&count++<120){
    if(n==6){go(7);continue}
    if(current()[2]){
     let row=current()[2];for(let j=0;j<2;j++){
      choose(j);if(!document.querySelector('.utter').innerText.includes(row[j][1].slice(0,4)))throw Error("feedback")
      branches++;novelPrev()
     }
     choose(1)
    }
    advance()
   }
   return [n,count,branches,document.querySelectorAll('details').length]
  }''')
  assert result[0]==10 and result[2:]==[16,6],result
  print(i,'story',result,flush=True)
  f.locator('summary').first.click()
  f.locator('.faq .primary').click()
  for j in range(3):
   E("answer((+C.questions[quiz.i][4]+1)%3)")
   assert f.locator('.wrongAns').count()==1
   f.get_by_text('完整解答',exact=True).click()
   f.locator('#modal button').first.click()
   f.locator('button.opt').nth(E('+C.questions[quiz.i][4]')).click()
   assert f.locator('.rightAns').count()==1
   if j==1:shot(str(i)+'test')
   f.locator('.actions .primary').click()
  assert E('n')==12
  shot(str(i)+'sum')
  E('go(6)')
  if i==1:
   assert E('()=>{wire(1);wire(1);return lab.light}')==False
   assert E('()=>{wire(0);wire(1);wire(1);return lab.light}')==True
   shot('1working')
   E('wire(2);lab.mode=1;draw()')
   assert E('()=>Array.from(document.querySelectorAll(".metrics b"),b=>b.innerText)')[:2]==['250','-6']
   E('lab.byte=107;draw()')
   assert E('document.querySelector(".metrics div:last-child b").innerText')=='2.75'
   shot('1bit')
  if i==2:
   for op,v in [(5,'08'),(9,'06')]:
    E('lab.op='+str(op)+';lab.k=0;for(let i=0;i<15;i++)tick(1)')
    assert E("document.querySelector('.memory .memline:last-child b').textContent").endswith(v)
   E('lab.k=9;draw()');shot('2working')
  if i==3:
   for q,st in [(2,'运行'),(4,'就绪'),(12,'就绪')]:
    out=E('()=>{let r=schedule('+str(q)+');return [r[8].A,r[8].B,r.at(-1).A,r.at(-1).B]}')
    assert out[0]==st and out[2:]==['结束','结束'],out
   E('lab.k=8;draw()');shot('3working')
  E('notes(0)');shot(str(i)+'notes')
  assert E('()=>{for(let i=0;i<8;i++){notes(i);if(!$("inside").querySelector("h1"))return false};closeDialog();return true}')
  E('sources()');assert E('$("inside").querySelector("img").complete')
  E('closeDialog();menu()')
  assert f.locator('.journal button').count()==12
  E('closeDialog();go(20)')
  for j in range(5):
   if j==0:shot(str(i)+'talk')
   f.locator('.talk .actions button').click()
   f.get_by_text('↩ 继续汇报',exact=True).click()
   assert E('n')==20+j
   if j!=4:t.keyboard.press("ArrowRight")
  f.locator('.home').click()
 t.set_viewport_size({'width':390,'height':844})
 shot('mobile')
 for i in [1,2,3]:
  f=chapter(i);E=f.evaluate;shot(f'm{i}cover')
  for v in [1,6,11,12,20]:
   E('go('+str(v)+')')
   if v==1:E('while(!current()[2])advance()')
   if i==2 or v==6:shot(f'm{i}v{v}')
   r=E('[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight]')
   print('mobile',i,v,r,flush=True)
   assert r[0]<=r[1]+1
  f.locator('.home').click()
 for i in [1,2,3]:
  t.goto("http://archive.test/Chapter"+str(i)+".html")
  t.wait_for_selector('.jacket')
  assert t.evaluate('C.id')==i
 b.close()
 print('errors',errors[:4]);assert not errors
