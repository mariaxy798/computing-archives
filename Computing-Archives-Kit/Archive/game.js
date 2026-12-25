const {story,evidence,notePage,faq,titles}=C
let n=0,save=0,feedback=-1,proof=0,guess=-1,inTalk=0,lectureIndex=0
const skey='folio'+C.id
let quiz,completed=false
try{save=Number(localStorage.getItem(skey))||0;completed=localStorage.getItem(skey+'Done')==='1'}catch{}
function home(){
 return roleScene('',`<div class="jacket"><div class="num">◆　档 案　${C.no}　◆</div><h1>${C.a}<br class="titlecut">${C.b}</h1><div class="flourish">${C.full}　·　${C.year}</div><p>${C.teaser}</p><div class="pickPrompt">选择你的形象</div>${identityOptions()}${btn(save&&save!==12?'继续故事　›':'翻开档案　›','go('+(save&&save!==12?save:1)+')','primary')}<br>${save&&save!==12?btn('从头开始','go(1)','quiet'):''}${btn('章节目录','menu()','quiet')}</div><div class="startfoot">计算机科学基础　 ·　 ${C.topic}　 ·　 情境创作</div>`,true)
}
function sources(){
 modal('史料夹　/　'+C.full,`<h2>${C.city}　·　${C.year}</h2><div class="historypair"><figure>${photo('source2',C.caption2)}<figcaption>${C.caption2}</figcaption></figure><figure>${photo('source',C.caption)}<figcaption>${C.caption}</figcaption></figure></div><h3>史实与情境</h3><p>${C.history}</p><h3>课程与作业</h3><p>${C.refs}</p><h3>图像与文字</h3><p>史料配图取自你提供的课程课件。游戏人物和场景为 AI 辅助绘制的教学插画。人物对白均为创作，不作历史引语。追问采用预设问答，无需联网。</p>`)
}
function resetQ(){quiz={i:0,pick:-1,hint:false}}
function answer(i){
 if(quiz.pick===+C.questions[quiz.i][4])return
 quiz.pick=i;draw()
}
function proceed(){
 if(quiz.pick!==+C.questions[quiz.i][4])return
 if(quiz.i===C.questions.length-1){if(!inTalk){completed=true;try{localStorage.setItem(skey+'Done',1)}catch{}}go(12)}
 else {quiz={i:quiz.i+1,pick:-1,hint:false};draw()}
}
function memorySheet(i){
 let cells='11 AC 12 AB 31 A7 B0 AA 32 AC C0 00 A8'.split(' ')
 if(i>=2)cells[7]='A8'
 if(i>=3)cells[12]='00'
 return '<div class="sheet">'+cells.map((c,j)=>`<div class="${(j===7&&i>=2||j===12&&i>=3)?'changed':''}"><small>${hex(160+j)}</small>${c}</div>`).join('')+'</div>'
}
function question(){
 const {i,pick,hint}=quiz,[q,a,b,c,correct,clue,exp]=C.questions[i],pass=pick===+correct
 let rows=[a,b,c].map((o,j)=>`<button class="opt ${j===pick?(pass?'rightAns':'wrongAns'):''}" onclick="answer(${j})" ${pass?'disabled':''}><span>${'ABC'[j]}</span> ${o}${j===pick?(pass?'　✓':'　↺'):''}</button>`).join('')
 return `<div class="bar"><h2>${C.challenge[0]}</h2><small>${C.challenge[2]}　·　${i+1} / 3</small></div><p class="context">${C.challenge[1]}</p>${C.id===2?memorySheet(i+Number(pass)):''}
 <h3>${q}</h3>${rows}${pass?'<div class="call" role="status"><b>答对了。</b> '+exp+'</div>':pick>=0||hint?'<div class="call" role="status">'+(pick>=0?'再试一次。':'提示　')+clue+'</div>':''}
 <div class="actions">${pass?btn(i===2?'收好档案笔记　›':'下一步　›','proceed()','primary'):btn(hint?'收起提示':'给我一点提示','quiz.hint=!quiz.hint;draw()')}${btn('完整解答','solution()')}${btn('重新挑战','resetQ();draw()','quiet')}</div>`
}
function solution(){modal('挑战详解　/　'+C.challenge[2],$('lecture').content.querySelectorAll('section')[6].innerHTML)}
function summary(){
 let text=C.end.map(([t,p])=>`<h3>${t}</h3><p>${p}</p>`).join('')
 return `<div class="story"><div class="side"><figure>${photo('bg',C.topic,'shot')}<figcaption>${C.city}　 ·　 ${C.year}　 /　 情境插画</figcaption></figure><p class="context">${C.refs}</p></div><div><small>档案 ${C.no}　 /　 ${C.full}</small><h2>${C.a}${C.b}</h2>${text}<hr>${qa('习题小结　·　'+C.challenge[0],C.questions.map(([q,a,b,c,r,h,e],i)=>'<b>'+(i+1)+'　'+[a,b,c][+r]+'</b><br>'+e).join('<br><br>'))}</div></div>
 <div class="actions">${C.id<3&&parent!==window?btn('翻开下一章　›','parent.openChapter('+(C.id+1)+')','primary'):btn('回到封面','go(0)','primary')}${btn('重做挑战','go(11)')}${btn('入门讲义','notes(0)')}${btn('课堂汇报','go(20)')}</div>`
}
function talk(){
 let [title,desc,part,action]=C.slides[n-20]
 let image=n===21?'<div class="archivepic">'+photo('source',C.caption)+'<figcaption>'+C.caption+'</figcaption></div>':`<figure class="poster" style="background-image:var(--hall)"><div class="talkProf"></div><figcaption>${C.city}　·　${C.year}</figcaption></figure>`
 return `<div class="talk"><div class="cover">${image}<div><small>Chapter ${C.id}　/　${C.full}</small><h1>${title}</h1><p>${desc}</p><div class="actions">${btn(action+'　↗','launch('+part+')','primary')}</div></div></div><hr><div class="bar">${btn('← 上一页','go('+(n===20?0:n-1)+')')}<small>← → 翻页　·　F 全屏</small>${next(n===24?'回到封面':'下一页',n===24?0:n+1)}</div></div>`
}
function launch(p){inTalk=n;go(p)}
function go(v){
 stopRun();if(v>=20||v===0)inTalk=0
 n=v;resetNovel()
 if(n===6){lab=freshLab();if(inTalk===22&&C.id===3)lab.k=8}
 if(n===11)resetQ()
 if(n>0&&n<=12&&!inTalk){save=n;try{localStorage.setItem(skey,n)}catch{}}
 draw();scrollTo(0,0)
}
function draw(){
 document.body.classList.toggle('play',novelMode())
 let body=n===0?home():n>=20?talk():story[n]?scene():n===6?work():n===11?question():n===10?'<div class="faq"><h2>临走前，再问一句</h2><p class="context">档案员整理的六个追问。点开感兴趣的问题，也可以直接去挑战。</p>'+faq.map(q=>qa(...q)).join('')+'<div class="actions">'+next('接受独立挑战',11)+'</div></div>':summary()
 let top=novelMode()?'':('<div class="topline"><span>'+(n>=20?'课堂汇报　/　'+C.topic:'档案 '+C.no+'　 /　'+titles[n])+'</span>'+(inTalk?btn('↩ 继续汇报','go('+inTalk+')','primary'):'<span>'+(n>=20?'0'+(n-19)+'　/　05':String(n).padStart(2,'0')+'　/　12')+'</span>')+'</div>')
 $('page').innerHTML=top+body;applyStudent()
 if(story[n]&&document.documentElement.scrollHeight>innerHeight+4&&lineNo>0)scrollTo(0,document.documentElement.scrollHeight)
 $('foot').innerHTML=n>=20?'<span>课程作品 · '+C.topic+'</span>'+btn('回到游戏','go(0)'):btn('← 上一节','go('+(n-1)+')')+btn('目录','menu()')+'<div class="links">'+btn(C.lab,'go(6)')+btn('追问','go(10)')+btn('挑战','go(11)')+btn('总结','go(12)')+'</div>'
}
document.onkeydown=e=>{
 if($('modal').open)return;shortcut(e)
 if(e.key.toLowerCase()==='f'&&document.fullscreenEnabled){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
 if(n>=20){if(e.key==='ArrowRight'&&n<24)go(n+1);if(e.key==='ArrowLeft'&&n>20)go(n-1)}
}
for(let [k,v] of Object.entries({hall:art.bg,prof:art.prof,duo:art.duo,studentBoy:art.boy}))document.documentElement.style.setProperty('--'+k,'url('+v+')')
go(location.hash==='#talk'?20:0)
