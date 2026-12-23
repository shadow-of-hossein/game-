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
  frame.srcdoc='<div style="font:16px sans-serif;color:white;background:#101820;padding:24px;direction:rtl">در حال بارگذاری شطرنج…</div>';
  try{
    const response=await fetch('https://xrbokjkknorzxlgklgod.supabase.co/functions/v1/game-html?game=chess&v=0.0.18',{cache:'no-store'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    let html=await response.text();
    if(!html.trim().toLowerCase().includes('<html'))throw new Error('پاسخ سرور HTML معتبر نیست.');
    const handoff='<script>try{localStorage.setItem("snakePlayerName",'+JSON.stringify(playerName)+')}catch(e){}<\/script>';
    html=html.replace(/<head([^>]*)>/i,'<head$1>'+handoff);
    frame.srcdoc=html;
  }catch(error){
    frame.srcdoc='<div style="font:16px sans-serif;color:#fff;background:#101820;padding:24px;direction:rtl">بارگذاری شطرنج ناموفق بود. اتصال اینترنت را بررسی و دوباره تلاش کنید.<br><small style="opacity:.7">'+String(error.message||error)+'</small></div>';
  }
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
