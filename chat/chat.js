function openChat(){
  chatReturnScreen=state.screen==='chatScreen'?'gameLibrary':state.screen;
  ensureGlobalChannel().catch(e=>console.warn('Chat connection:',e));
  goScreen('chatScreen');
  setTimeout(()=>document.getElementById('chatInput')?.focus(),80);
}
function closeChat(){goScreen(chatReturnScreen||'gameLibrary');}
function appendChatMessage(message){
  if(!message||typeof message.text!=='string'||typeof message.name!=='string')return;
  const box=document.getElementById('chatMessages');if(!box)return;
  const row=document.createElement('div');row.style.cssText='padding:7px 9px;margin:5px 0;background:#142636;border-radius:12px;overflow-wrap:anywhere';
  const who=document.createElement('b');who.textContent=message.name.slice(0,24)+': ';
  const body=document.createElement('span');body.textContent=message.text.slice(0,300);
  const time=document.createElement('small');time.textContent='  '+new Date(message.at||Date.now()).toLocaleTimeString();time.style.color='#9ab';
  row.append(who,body,time);box.appendChild(row);box.scrollTop=box.scrollHeight;
}
async function sendChatMessage(){
  const input=document.getElementById('chatInput'),textValue=input.value.trim();
  if(!textValue)return;
  try{await ensureGlobalChannel();await globalChannel.send({type:'broadcast',event:'chat',payload:{name:state.myName,text:textValue.slice(0,300),at:Date.now()}});appendChatMessage({name:state.myName,text:textValue,at:Date.now()});input.value='';}
  catch(e){alert('اتصال چت برقرار نیست؛ دوباره تلاش کن.');}
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&state.screen==='chatScreen'&&document.activeElement?.id==='chatInput'){e.preventDefault();sendChatMessage();}});

// ============ SINGLE PLAYER ============
