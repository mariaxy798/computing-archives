let lineNo=0,stack=[],progressLog=[],lastSection=0
const notePage=[0,0,1,2,2,3,3,4,5,6,7,4,7]
const novelMode=()=>n===0||Boolean(story[n])
const icons=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ','Ⅺ','Ⅻ']
const evidence={
  1:['登记簿　·　最后一行','A. M. Turing'],
  2:['批改手册　/　草案','找到反例就收工'],
  3:['39 加一　/　还差哪一步？','<span class="digits"><mark>3</mark>0</span>'],
  4:['交班记录','纸带　笔尖　便条'],
  5:['四元　　两元　　一元','<span class="digits">1　1　1</span>'],
  7:['纸带上的两件东西','规则表 ＋ 输入'],
  8:['甲　/　不等于零就加一','1 → 2 → 3 → …'],
  9:['小反的规矩','说会停 → 转圈<br>说不停 → 停下']
}
function roleScene(voice,content,front=false){
 let view=n==1||n==2||n==9||front?'hall':n==7?'kings':'desk'
 return '<div class="novel '+(front?'start':'')+'" data-voice="'+voice+'" data-place="'+view+'"><div role="img" aria-label="左侧，青年图灵的教学立绘" class="char alan"></div><div role="img" aria-label="右侧，你扮演的学生" class="char me"></div>'+content+'</div>'
}
function home(){return roleScene('', '<div class="jacket"><div class="num">◆　档 案　0 1 1　◆</div><h1>图灵留了<br class="titlecut">一张便条</h1><div class="flourish">Cambridge　·　1936</div><p>你只是来图书馆送一封信。<br>一行签名，却让你和图灵争论起来。</p>'+btn(save&&!done?'继续故事　›':'翻开档案　›',save&&!done?'go('+save+')':'go(1)','primary')+'<br>'+(save&&!done?btn('从头开始','go(1)','quiet'):'')+btn('章节目录','menu()','quiet')+'</div><div class="startfoot">计算机科学基础　 ·　 剑桥篇　 ·　 情境创作</div>',true)}
function menu(){
 modal('档案 011　/　章节目录','<h2>图灵留了一张便条</h2><p class="reading">可直接进入任一节，按原顺序体验约 12 分钟。</p><div class="journal">'+titles.slice(1).map((s,i)=>btn('<i>'+String(i+1).padStart(2,'0')+'</i>'+s+(n==i+1?'　·　此处':''),'closeDialog();go('+(i+1)+')')).join('')+'</div>')
}
function log(){
 modal('本节回看　/　'+titles[n],progressLog.concat([[current()[0],current()[1]]]).map(x=>'<div class="record"><small>'+x[0]+'</small>'+x[1]+'</div>').join('')+'<br>'+btn('回到对话','closeDialog()','primary'))
}
function current(){
 let a=story[n][2][lineNo],options=a[2]
 if(feedback>=0&&Array.isArray(options))return ['图灵',options[feedback][1]]
 if(a[2]==='verdict'&&guess>=0)return ['图灵',guess?'你说“会停”。小反照着卡片开始转圈，永远也停不下来。你的预测落空了。':'你说“不停”。小反听完就停，预测落空了。']
 return a
}
function novelPrev(){if(stack.length){[lineNo,feedback,guess,proof,progressLog]=stack.pop();draw()}else go(n-1)}
function remember(){stack.push([lineNo,feedback,guess,proof,[...progressLog]]);let [person,line]=current();progressLog.push([person,line])}
function choose(i){let a=current()[2];if(!Array.isArray(a))return;remember();progressLog.push(['我',a[i][0]]);feedback=i;draw()}
function vote(i){remember();progressLog.push(['我',i?'会停':'不停']);guess=i;proof|=i?1:2;draw()}
function advance(){
 if(!story[n]||current()[2])return
 remember()
 if(guess>=0&&proof!=3){guess=1-guess;proof=3;progressLog.push(['我',guess?'那我改答会停。':'那我改答不停。']);draw();return}
 if(++lineNo>=story[n][2].length){go(n+1);return}
 guess=-1;feedback=-1;draw()
}
function scene(){
 let [title,where,lines]=story[n],[person,txt,opt]=current()
 let end=lineNo==lines.length-1,yes=opt==='verdict',act=guess>=0&&proof!=3?'试另一个答案':end?{5:'操作纸带',9:'继续追问'}[n]||'下一节':'继续'
 let c=Array.isArray(opt)?opt.map((x,i)=>btn('<strong>'+'ABC'[i]+'</strong>'+x[0],'choose('+i+')','take')).join(''):yes?[1,0].filter(i=>!(proof&(i?1:2))).map(i=>btn('<strong>◇</strong>'+(i?'我说它会停':'我说它不停'),'vote('+i+')','take')).join(''):''
 let art=evidence[n],shown=(opt||feedback>=0||guess>=0||n==9&&lineNo>=3&&lineNo<=6||n==3&&lineNo==1)
 if(n==8&&lineNo>=2)art=['乙　/　运行记录','已运行 60 秒　…']
 if(n===9&&lineNo<6)art=['交给小反的是','统计字数的程序']
 if(n===9&&lineNo==5)shown=false
 if(n===9&&lineNo==3)art=['小反的规矩','说会停 → 转圈<br>说不停 → 停下']
 let d=shown?'<div class="device"><small>'+art[0]+'</small><b>'+art[1]+'</b></div>':''
 let top='<div class="chapterbar"><span>'+icons[n-1]+'　·　'+where+'</span><b>'+title+'</b></div>'+(inTalk?btn('↩ 继续汇报','go('+inTalk+')','backline'):'')
 let speech='<div class="dialogue"><div class="nameplate '+(person==='我'?'right':'')+'">'+(person==='图灵'?'艾伦·图灵':person)+'</div><div aria-live="polite" class="utter '+(opt?'q':'')+'" '+(!opt?'onclick="advance()"':'')+'>'+txt+'</div>'+(c?'<div class="choices">'+c+'</div>':'')+'<div class="speechFoot"><div class="tools">'+btn('‹ 上一步','novelPrev()')+btn('回看','log()')+btn('目录','menu()')+(feedback>=0?btn('换个选择','novelPrev()'):'')+'</div>'+(opt?'<span class="under">请选择</span>':btn(act+' <i>◆</i>','advance()','forward'))+'</div></div>'
 let dots='<div class="progress">'+lines.map((v,i)=>'<i class="'+(i<=lineNo?'passed':'')+'"></i>').join('')+'</div>'
 return roleScene(person,top+d+speech+dots)
}
function resetNovel(){lineNo=0;stack=[];progressLog=[];feedback=-1;proof=0;guess=-1}
function shortcut(e){
 if(!story[n]||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(e.key==='ArrowLeft'){e.preventDefault();novelPrev()}
 else if(e.key==='ArrowRight'||(e.key===' '&&e.target===document.body)){e.preventDefault();advance()}
 else if('123'.includes(e.key)&&e.key.length===1){let node=document.querySelectorAll('.take')[+e.key-1];if(node)node.click()}
}
