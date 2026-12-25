// 三张可逐步试算的工作台
let lab, timer
function freshLab(){
 return {wired:false,ring:false,light:false,msg:'先按下「模拟来电」，再让电话挂断。',passed:[false,false],mode:0,byte:250,op:5,k:0,q:4}
}
function stopRun(){clearInterval(timer);timer=null}
function tick(d){lab.k=Math.max(0,Math.min(limit(),lab.k+d));if(lab.k===limit())stopRun();draw()}
function limit(){return C.id===2?15:schedule(lab.q).length-1}
function auto(){
 if(timer)stopRun()
 else {if(lab.k===limit())lab.k=0; timer=setInterval(()=>tick(1),C.id===2?1450:1150)}
 draw()
}
function transport(){
 const k=lab.k,l=limit()
 return '<div class="actions ctr">'+btn('重新开始','stopRun();lab.k=0;draw()')+
 '<button '+(!k?'disabled':'')+' onclick="stopRun();tick(-1)">上一步</button>'+
 btn(k===l?'再跑一次':'下一步　›',k===l?'stopRun();lab.k=0;draw()':'stopRun();tick(1)','primary')+
 btn(timer?'暂停':'自动运行','auto()')+'</div>'
}
function wire(which){
 let a=lab
 if(which===0){
 a.wired=!a.wired;a.light=a.ring;a.msg=(a.wired?'反馈线已接上。':'已拔下反馈线。')+(a.ring?'现在让电话挂断。':'试一次来电，再让电话挂断。')
 }else if(which===1){
 a.ring=!a.ring
 a.light=a.ring||a.wired&&a.light
 if(!a.ring)a.passed[+a.wired]=true
 a.msg=a.ring?'来电开关闭合了。灯已亮，现在让电话挂断。':a.light?'铃停了，灯还亮着。复位后再看，来电同样是 0，灯却可以灭。':'铃一停，灯也灭了。若你刚进门，看不出有人打过电话。试试接上反馈线。'
 }else{
 a.light=a.ring;a.msg=a.ring?'复位时灯灭。松开复位键，来电还在，灯又亮了。':'已清零。保持反馈线不动，等下一次来电。'
 }draw()
}
function bulb(){
 let {light:on,ring:r,wired:w,msg,passed}=lab
 let path=(d,active)=>`<path d="${d}" fill="none" stroke="${active?'#ffcb70':'#91aba5'}" stroke-width="4" stroke-linecap="round"/>`
 return `<div class="testgrid"><div class="bench">
 <svg viewBox="0 0 500 245" role="img" aria-label="来电开关${r?'闭合':'断开'}，反馈线${w?'已连接':'已断开'}，灯${on?'亮':'灭'}">
 <defs><radialGradient id="glow"><stop stop-color="#ffc353" stop-opacity=".76"/><stop offset="1" stop-color="#ffbe48" stop-opacity="0"/></radialGradient></defs>
 ${path('M38 121H91V59H172M223 59H307V121H372M91 121V182H172M223 182H307V121',false)}
 ${path('M38 121H91',on)}
 ${path('M91 121V59H172L223 '+(r?59:37)+'M223 59H307V121',r)}
 ${w?path('M91 121V182H172L223 '+(on?182:160)+'M223 182H307V121',on):'<path d="M172 182H223" stroke="#d39269" stroke-width="3" stroke-dasharray="5 6"/>'}
 ${path('M307 121H373',on)}
 <g fill="#fff1ca" font-size="15" text-anchor="middle"><text x="40" y="105">电源</text><text x="199" y="23">来电　${+r}</text><text x="199" y="219">${w?'反馈接点　'+(+on):'反馈未接'}</text></g>
 <g fill="#efce91">${[59,182].map(y=>[172,223].map(x=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')).join('')}</g>
 ${on?'<circle cx="414" cy="121" r="84" fill="url(#glow)"/>':''}
 <circle cx="414" cy="121" r="39" fill="${on?'#ffde8e':'#284f4b'}" stroke="#ffda93" stroke-width="2"/>
 <text x="414" y="132" font-size="32" text-anchor="middle" fill="${on?'#473410':'#ffebcc'}">${+on}</text>
 <text x="414" y="191" fill="#fff0cc" text-anchor="middle">${on?'灯亮':'灯灭'}</text></svg>
 <div class="strip">${btn(r?'电话挂断':'模拟来电','wire(1)','brass')+btn(w?'拔下反馈线':'接上反馈线','wire(0)')+btn('按一下复位','wire(2)')}</div></div>
 <div><small>对照记录　/　电话挂断后</small><div class="rows">${['无反馈','有反馈'].map((x,i)=>'<div>'+x+'<b>'+(passed[i]?(i?'灯亮　1':'灯灭　0'):'待试')+'</b></div>').join('')}</div>
 <div class="call" aria-live="polite">${msg}</div><p class="context">${passed.every(Boolean)?'两次挂断以后，来电都是 0。只有接上反馈的灯替你保存了刚才的事。':'两种接法都试一次。每次都等电话挂断，再看右边的灯。'}</p></div></div>`
}
function bitboard(){
 let num=lab.byte,s=num.toString(2).padStart(8,'0'),exp=parseInt(s.slice(1,4),2)-4,frac=num%16,sign=num>=128?-1:1
 return `<div class="bench"><div class="bits">${[...s].map((b,j)=>`<button onclick="lab.byte^=${128>>j};draw()" aria-label="翻转位值 ${128>>j}" aria-pressed="${!!+b}"><span>${128>>j}</span>${b}</button>`).join('')}</div>
 <div class="strip">${[6,250,65,107].map((x,j)=>btn(['正六','欠六','字母 A','浮点 2.75'][j],'lab.byte='+x+';draw()')).join('')}</div></div>
 <div class="metrics">${[['无符号整数',num],['八位补码',num>=128?num-256:num],['课程浮点数',sign*frac/16*2**exp]].map(([x,y])=>`<div>${x}<b>${y}</b></div>`).join('')}</div>
 <p class="context">点任意一位可翻转。按课堂浮点规则拆开，得到 ${s[0]}　${s.slice(1,4)}　${s.slice(4)}。即 ${sign===1?'＋':'−'}${frac}/16 × 2<sup>${exp}</sup>。${frac<8?'这组尾数首位为 0，此处只按字段求值，不作为规格化示例。':''}</p>`
}
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0')
function machine(){
 let {op,k}=lab, x=op===5, v=x?'08':'06'
 let rom=['10A0','11A1',op+'201','32A2','C000']
 let names=['去 A0 取一个字节，给 R0。','去 A1 取一个字节，给 R1。',x?'将 R0 与 R1 做补码加法，写入 R2。':'逐位比较 R0 和 R1，不同写 1，相同写 0，写入 R2。','将 R2 复制到主存 A2。','停止执行。']
 let out=['R0 得到 03，A0 仍是 03。','R1 得到 05。现在两个操作数都齐了。',x?'03 ＋ 05 得 08。R2 已变，A2 还没变。':'0011 异或 0101 得 0110，R2 变成 06。','A2 现在是 '+v+'，答案已经交回。','停机。主存 A2 留下 '+v+'。'+(x?'把第三条换成 9201，再运行一次。':'第三条换了操作码，答案也换了。')]
 let i=Math.floor((k-1)/3),p=(k-1)%3
 let desc=!k?'从地址 00 开始。先取两个字节，留意 PC 和 IR 怎样变化。':p===0?'从 '+hex(i*2)+' 和 '+hex(i*2+1)+' 取出 '+rom[i]+' 放入 IR，PC 移到 '+hex(i*2+2)+'。':p===1?names[i]:out[i]
 return `<div class="bar"><div class="strip">${[5,9].map(o=>btn(o===5?'5201　加法':'9201　异或','stopRun();lab.op='+o+';lab.k=0;draw()',o===op?'primary':'')).join('')}</div><small>更换指令会重置机器　·　十六进制</small></div>
 <div class="testgrid cpu"><div class="bench"><div class="machine"><div class="memory"><small>主存　/　地址与内容</small>
 ${rom.map((r,j)=>`<div class="memline ${j===Math.max(i,0)?'at':''}"><span>${hex(j*2)}–${hex(j*2+1)}</span><b>${r.slice(0,2)}　${r.slice(2)}</b></div>`).join('')}
 <div class="memline"><span>A0　A1　A2</span><b>03　05　${k>=12?v:'00'}</b></div></div>
 <div class="memory"><small>处理器　/　寄存器</small>${[['PC',hex(2*(i+1))],['IR',k?rom[i]:'—'],['R0',k>=3?'03':'00'],['R1',k>=6?'05':'00'],['R2',k>=9?v:'00']].map(([a,b],j)=>`<div class="memline ${k&&((p===0&&j<2)||(p===2&&i<3&&j===i+2))?'at':''}"><span>${a}</span><b>${b}</b></div>`).join('')}</div></div></div>
 <div><small>记录 ${k} / 15</small><h3>${k===15?'停机':k?['取指','译码','执行'][p]+'　·　第 '+(i+1)+' 条':'准备取指'}</h3>
 <div class="call" aria-live="polite">${desc}</div><p class="context">试一次加法，再换成异或。看一看，R2 和 A2 是在同一步改变的吗？</p>
 ${transport()}</div></div>`
}
// 单核轮转。一个刻度 1 ms，区间左闭右开，先唤醒，再把时间片已满的进程送回队尾。
function schedule(q){
 let ready=['A','B'],running=null,used=0,cpu={A:4,B:12},wake=-1,rows=[]
 for(let t=0;t<=16;t++){
 let note=[]
 if(t===wake){ready.push('A');note.push('文件到了，A 进入就绪队列。')}
 if(running){
  if(!cpu[running]){note.push(running+' 已算完。');running=null}
  else if(running==='A'&&cpu.A===2&&wake<0){wake=t+6;note.push('A 请求读文件，阻塞到第 8 毫秒。');running=null}
  else if(used===q){ready.push(running);note.push(running+' 用完本轮时间片，排到队尾。');running=null}
 }
 if(!running&&ready.length){running=ready.shift();used=0;note.push('现在选中 '+running+'。')}
 if(t===wake&&running==='B')note.push('B 的时间片还剩 '+(q-used)+' 毫秒，A 先排队。')
 const status=x=>running===x?'运行':ready.includes(x)?'就绪':cpu[x]?'阻塞':'结束'
 rows.push({t,run:running,A:status('A'),B:status('B'),left:{...cpu},text:note.join('')||running+' 继续运行。'+(status('A')==='阻塞'?'A 还在等磁盘。':'')})
 if(running){cpu[running]--;used++}
 }return rows
}
function clockwork(){
 let {q,k}=lab, seq=schedule(q),row=seq[k]
 return `<div class="bar"><div class="strip">时间片 ${[2,4,12].map(o=>btn(o+' ms','stopRun();lab.q='+o+';draw()',q===o?'primary':'')).join('')}</div>
 ${btn('定位到第 8 毫秒','stopRun();lab.k=8;draw()')}</div>
 <div class="bench timeline"><div class="bar"><span>第 ${k} 毫秒　·　${row.run?'CPU 正在运行 '+row.run:'两人都已完成'}</span><span>每格 1 ms</span></div>
 <div class="axis">${seq.slice(0,16).map((s,j)=>`<button aria-label="第 ${j} 毫秒" onclick="stopRun();lab.k=${j};draw()" class="${s.run} ${k===j?'at':j>k?'later':''}">${s.run}<span>${j}</span></button>`).join('')}</div>
 <div class="io">A 读文件　2–8 ms</div></div>
 <div class="testgrid"><div class="rows">${['A','B'].map(a=>`<div>进程 ${a}<b>${row[a]}　·　还要算 ${row.left[a]} ms</b></div>`).join('')}<div class="context">A 算 2 ms，等 6 ms，再算 2 ms。B 算 12 ms。</div></div><div><div class="call" aria-live="polite">${row.text}</div>${transport()}</div></div>
 <details><summary>为什么可以连续选中 B？查看调度约定</summary><p>单核轮转，A 先来，就绪者排到队尾。等待结束不打断当前时间片。若同时到点，先把被唤醒者放回队列，再排用完时间片的人。若只有 B 可运行，就可再次选中 B。这里忽略切换成本。时间条展示整次推演，浅色表示后面的安排。</p></details>`
}
function work(){
 let title=['','让灯记住一通电话','同一台机器，两张任务单','文件到了，谁在运行？'][C.id]
 if(C.id===1&&lab.mode)title='同样的八位，三种读法'
 let content=C.id===1?'<div class="strip">'+['来电与反馈','八位读数板'].map((s,i)=>btn(s,'lab.mode='+i+';draw()',lab.mode===i?'primary':'')).join('')+'</div>'+(lab.mode?bitboard():bulb()):C.id===2?machine():clockwork()
 return '<h2>'+title+'</h2>'+content+'<div class="actions">'+next(['','去看八盏灯','核对第二张单','聊聊换人花的时间'][C.id],7)+btn('查看实验讲义','notes('+(C.id===1&&lab.mode?3:notePage[6])+')')+'</div>'
}
