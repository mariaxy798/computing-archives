const studentLabels={girl:'女生',boy:'男生'}
let student='girl'
try{if(localStorage.getItem('turingStudent')==='boy')student='boy'}catch{}
function identityOptions(large=false){
 return '<div role="group" aria-label="选择你的形象" class="'+(large?'portraits':'roster')+'">'+['girl','boy'].map(id=>
  '<button type="button" class="studentPick" data-student="'+id+'" aria-pressed="'+(id===student)+'" onclick="chooseStudent(this)"><span class="face" aria-hidden="true"></span><span class="studentLabel">'+studentLabels[id]+'</span><span aria-hidden="true" class="studentCheck">✓</span></button>'
 ).join('')+'</div>'
}
function applyStudent(){
 document.documentElement.dataset.student=student
 let me=document.querySelector('.char.me')
 if(me)me.setAttribute('aria-label','右侧，你扮演的'+studentLabels[student])
 document.querySelectorAll('.studentPick').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.student===student)))
 $('changeStudent').setAttribute('title','切换形象，当前为'+studentLabels[student])
}
function chooseStudent(button){
 student=button.dataset.student
 try{localStorage.setItem('turingStudent',student)}catch{}
 applyStudent()
 if($('modal').open)closeDialog()
}
function wardrobe(){
 modal('档案 011　 /　 选择你的形象','<div class="wardrobe">'+identityOptions(true)+'<p>选择后立即切换，保留当前阅读进度。</p></div>')
}
