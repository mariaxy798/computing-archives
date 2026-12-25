from pathlib import Path
import base64, json, re, os
root=Path(__file__).resolve().parent
os.chdir(root)
def read(f):return Path(f).read_text(encoding='utf8')
def write(f,s):Path(f).write_text(s,encoding='utf8')
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def uri(f):
 p=Path('art')/str(f)
 return 'data:image/'+('webp' if p.suffix=='.webp' else 'jpeg')+';base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
def parse(i):
 lines=[s.strip() for s in read(str(i)+'.txt').splitlines() if s.strip()]
 c=dict(zip('a b topic year city full speaker bg prof src caption teaser lab'.split(),lines[0].split('|'),strict=True))
 c.update(caption2=["","课件第 4 页的香农配图","冯·诺依曼，课件第 27 页","分时系统一节的机房配图，课件第 20 页"][i],id=i,no=f'{i:03}',story={},evidence={})
 for row in lines[1:]:
  act=row[0];v=row[1:]
  if act=='#':
   j=len(c['story'])+1
   if j>=6:j+=1
   h,w,tag,pic=v.split('|')
   seq=[];c['story'][j]=[h,w,seq];c['evidence'][j]=[tag,pic]
  elif act=='+':seq[-1][2].append(v.split('|'))
  elif act=='?':seq.append([c['speaker'],v,[]])
  elif act in '*>':seq.append(['旁白' if act=='*' else '我',v])
  else:seq.append([c['speaker'],row])
 titles={0:c['topic'],6:c['lab'],10:'人物追问',11:'独立挑战',12:'档案笔记'}
 titles.update({j:z[0] for j,z in c['story'].items()})
 c['titles']=[titles[j] for j in range(13)]
 groups={}
 for line in read(str(i)+'.extra').splitlines():
  if line.startswith('#'):cat=line[1:];groups[cat]=[]
  elif line.strip():groups[cat].append(line.split('|'))
 c.update(faq=groups['追问'],end=groups['收束'],challenge=groups['挑战'][0],questions=groups['挑战'][1:],slides=groups['汇报'])
 c['refs'],c['history'],p=groups['依据'][0]
 c['notePage']=[int(v) for v in p.split(',')]
 assert len(c['story'])==8 and len(c['questions'])==3 and len(c['slides'])==5
 assert all(len(q)==7 for q in c['questions'])
 return c
def notes(c):
 pages=[];rows=[]
 def flush():
  if not rows:return
  body='<div class="log"><table>'
  for r,line in enumerate(rows):
   t='td' if r else 'th'
   body+='<tr>'+''.join('<'+t+'>'+v+'</'+t+'>' for v in line)+'</tr>'
  pages[-1]+=body+'</table></div>';rows.clear()
 for line in read(str(c['id'])+'.notes').splitlines():
  if not line:continue
  if line[0]!='~':flush()
  v=line[1:]
  if line[0]=='#':pages.append('<h1>'+v+'</h1>')
  elif line[0]=='@':pages[-1]+='<div class="sub">'+v+'</div>'+('<img class="land" alt="课堂场景插画" src="~BACKGROUND~">' if len(pages)==1 else '')
  elif line[0]=='~':rows.append(v.split('|'))
  elif line[0]=='!':
   k,t=v.split('｜',1);pages[-1]+='<div class="call"><b>'+k+'</b> '+t+'</div>'
  elif line[0]=='>':pages[-1]+='<h3>'+v+'</h3>'
  else:pages[-1]+='<p>'+line+'</p>'
 flush()
 title,desc,ref=c['challenge']
 worked=f'<h1>{title}</h1><div class="sub">{ref}　／　挑战详解</div><p>{desc}</p>'
 if c['id']==2:
  worked+='<div class="log"><table class="mymem"><tr>'+''.join(f'<th>{n:02X}</th>' for n in range(160,173))+'</tr><tr>'+''.join(f'<td>{x}</td>' for x in '11 AC 12 AB 31 A7 B0 AA 32 AC C0 00 A8'.split())+'</tr></table></div>'
 for j,(q,a,b,d,r,h,e) in enumerate(c['questions']):
  worked+=f'<h3>{j+1}　{q}</h3><p class="tip">提示　{h}</p><p><b>答案　{[a,b,d][int(r)]}</b></p><p>{e}</p>'
 pages.append(worked)
 pages.append('<h1>离开之前，把问题讲给别人听</h1><div class="sub">档案 '+c['no']+'　／　复习与来源</div>'+''.join('<h3>'+a+'</h3><p>'+b+'</p>' for a,b in c['end'])+'<hr><div class="refs"><h3>回到原材料</h3><p>'+c['refs']+'</p><p>'+c['history']+'</p><p>人物与情境插画为 AI 辅助创作。对白经过教学改编，不作为历史引语。</p></div>')
 assert len(pages)==8
 return pages
def dialogue(c):
 pages=[]
 for j,(title,where,lines) in c['story'].items():
  h=f'<h1>{title}</h1><div class="sub">第 {j:02} 节　／　{where}　·　{c["speaker"]}与你</div><div class="branch">'
  for speaker,word,*opt in lines:
   h+=f'<p><strong>{speaker}　</strong>{word}</p>'
   if opt:
    h+='<div class="call">'+''.join(f'<p><strong>{"AB"[k]}　{v}</strong></p><p>{c["speaker"]}　{reply}</p>' for k,(v,reply) in enumerate(opt[0]))+'</div>'
  h+='</div>'
  et,ed=c['evidence'][j]
  h+='<div class="prop"><small>场景提示卡　／　'+et+'</small><b>'+ed.replace('<br>','　')+'</b></div>'
  if j==5:h+='<hr><small>接下来进入第 06 节 · '+c['lab']+'。'+c['slides'][2][1]+'</small>'
  pages.append(h)
 pages.append('<h1>临走前，再问一句</h1><div class="sub">档案员整理　／　预设追问</div><div class="branch">'+''.join('<h3>'+q+'</h3><p>'+a+'</p>' for q,a in c['faq'])+'</div>')
 return pages
def chapter(c):
 template=read('v4/game.html')
 head=template.split('</style>')[0]+read('v4/player.css')+read('game.css')+'</style></head>'
 head=head.replace('图灵留了一张便条',c['a']+c['b'])
 body='<body>'+template.split('<body>')[1].split('<script>')[0]
 body=body.replace('<nav class="links">','<nav class="links"><button id="changeStudent" aria-haspopup="dialog" onclick="wardrobe()">切换形象</button>')
 art=dict(bg=uri(c['bg']+'.jpg'),prof=uri(c['prof']+'.webp'),source=uri(c['src']+'.jpeg'),source2=uri(['','36','243','118'][c['id']]+'.jpeg'),duo=uri('pair.webp'),boy=uri('student.webp'))
 body=body.replace('NOTES_HERE',''.join('<section>'+x+'</section>' for x in notes(c)).replace('~BACKGROUND~',art['bg']))
 js0=template[template.index('const $='):template.index('const pic=')]
 js0+=template[template.index('function modal('):template.index('function solution(')]
 js0=re.sub(r"list\[j\]\.innerHTML\.replace.*?\+'<div class=\"actions\">'",'''list[j].innerHTML+'<div class="actions">' ''',js0)
 player=read('v4/player.js')
 nov=read('v4/novel.js')
 nov=re.sub(r'const notePage=.*\n','',nov)
 nov=re.sub(r'const evidence=.*?function roleScene','function roleScene',nov,flags=re.S)
 nov=re.sub(r'let view=.*\n',"let view='hall'\\n",nov)
 nov=re.sub(r'function home.*?\nfunction menu','function menu',nov,flags=re.S)
 nov=re.sub(r' if\(n==8.*? let d=shown',' let d=shown',nov,flags=re.S)
 nov=nov.replace('||n==9&&lineNo>=3&&lineNo<=6||n==3&&lineNo==1','')
 nov=nov.replace('青年图灵',c['full']).replace('图灵留了一张便条',c['a']+c['b']).replace('艾伦·图灵',c['full']).replace('图灵',c['speaker']).replace('操作纸带',c['lab'])
 nov=nov.replace('约 12 分钟','约 10–15 分钟')
 combined=(player+nov).replace('档案 011','档案 '+c['no'])
 return head+body+'<script>\nconst C='+js(c)+'\nconst art='+js(art)+'\n'+js0+'\n'+read('labs.js')+'\n'+combined+'\n'+read('game.js')+'\n</script></body></html>'
def bundle():
 data=[];volumes={};cards=[]
 def asset(t):
  if t not in data:data.append(t)
  return data.index(t)
 def pack(s):
  return re.sub(r'data:image/\w+;base64,[A-Za-z0-9+/=]+',lambda m:'@@IMG'+str(asset(m[0]))+'@@',s)
 for i in [1,2,3,11]:
  if i!=11:
   c=parse(i)
   s=chapter(c)
   write(f'../Chapter{i}.html',s)
   card={k:c[k] for k in 'id no full year a b topic'.split()}
   card.update(prof=asset(uri(c['prof']+'.webp')),bg=asset(uri(c['bg']+'.jpg')))
  else:
   s=read('../Turing-v4.html')
   bg=re.search(r"hall:'(data:image/jpeg;base64,[^']+)'",s)[1]
   card=dict(id=11,no='011',full='艾伦·图灵',year='1936',a='图灵留了',b='一张便条',topic='计算理论',prof=asset(uri('pair.webp')),bg=asset(bg))
  cards.append(card)
  s=s.replace('<button class="home" onclick="go(0)">如果计算机尚未诞生</button>','<div class="backnav"><button class="home" onclick="parent.library()">档案册</button><button class="chapterlink" onclick="go(0)">/　'+card['no']+'　'+card['topic']+'</button></div>')
  s=s.replace('</style>', '.backnav{display:flex;align-items:center;gap:8px}.backnav .chapterlink{opacity:.91;font:14px var(--sans);letter-spacing:.08em}.backnav .home{width:auto!important}@media(max-width:630px){header{justify-content:center!important}.backnav .chapterlink{font-size:12px}.play .backnav{width:100%;justify-content:center}.play header .links{gap:12px!important}}@media(max-width:360px){.play header .links{gap:6px!important}}</style>')
  s=s.replace('function identityOptions','if(parent.studentChoice)student=parent.studentChoice\nfunction identityOptions').replace('student=button.dataset.student','student=button.dataset.student;parent.studentChoice=student')
  volumes[i]=pack(s)
 print('图像数',len(data),'档案',list(volumes))
 write('../Computing-Archives.html',read('library.html').replace('CARD_MAP',js(cards)).replace('VOLUME_MAP',js(volumes)).replace('ASSET_MAP',js(data)))
if __name__=='__main__':bundle()
