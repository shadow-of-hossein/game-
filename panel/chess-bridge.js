async function openChessGame(){
  if(chessOverlay){chessOverlay.style.display='block';return;}
  chessOverlay=document.createElement('div');
  chessOverlay.id='mazzyChessOverlay';
  chessOverlay.style.cssText='position:fixed;inset:0;z-index:99999;background:#101820;';
  const frame=document.createElement('iframe');
  frame.title='شطرنج مازی';
  frame.allow='fullscreen';
  frame.style.cssText='width:100%;height:100%;border:0;display:block;background:#101820;';
  chessOverlay.appendChild(frame);
  document.body.appendChild(chessOverlay);
  const close=()=>{if(chessOverlay){chessOverlay.remove();chessOverlay=null;}maintenanceSetChessActive(false);};
  window.addEventListener('message',function onChessMessage(e){
    if(e.data==='mazzy-back'){close();window.removeEventListener('message',onChessMessage);}
  });
  const playerName=state.myName||localStorage.getItem('snakePlayerName')||'';
  try{localStorage.setItem('snakePlayerName',playerName);}catch(e){}
  frame.src='../games/chess/index.html';
}

try{
  const savedName=localStorage.getItem('snakePlayerName');
  if(savedName){state.myName=savedName.slice(0,24);document.getElementById('playerNameInput').value=state.myName;goScreen('gameLibrary');ensureGlobalChannel().catch(e=>console.warn('Global presence unavailable:',e));}
}catch(e){}

/* Global refresh coordinator v1: persisted schedule and presence barrier. */
/* ===== GLOBAL REFRESH CONTROL ===== */
let maintenanceChannel=null, maintenanceSchedule=null, maintenancePoll=null;
let maintenanceBusy=false, maintenanceChessActive=false, maintenanceChessSpectator=false, maintenanceChessRoom='';
const maintenanceClientId='site-'+(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));
