// ============ END GAME ============
function endGame(reason) {
  if (state.gameEnded) return;
  state.gameEnded = true;
  state.gameActive = false;
  stopGameRenderer();
  if (state.gameLoop) { clearTimeout(state.gameLoop); state.gameLoop = null; }
  if (state.timerInterval) { clearInterval(state.timerInterval); state.timerInterval = null; }
  if (state.gameMode === 'multi') { sendState({ type: 'gameOver' }); if(state.isHost) updateDirectoryPresence(); }
  setTimeout(() => showResult(), 1000);
}

function showResult() {
  const ranked = [{ name: state.myName, score: state.score, color: state.myColor }];
  if (state.gameMode === 'multi') state.remotePlayers.forEach(p=>ranked.push({name:p.name,score:p.score,color:p.color}));
  ranked.sort((a, b) => b.score - a.score);
  const html = ranked.map((r, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉';
    return `<div style="margin:12px 0; display:flex; align-items:center; gap:10px; justify-content:center;">
      <span style="font-size:1.4rem;">${medal}</span>
      <span style="width:20px; height:20px; border-radius:50%; background:${r.color}; box-shadow:0 0 8px ${r.color};"></span>
      <span style="font-weight:bold;">${r.name}</span>
      <span style="color:#ffaa44; font-weight:bold; font-size:1.1rem;">${r.score}</span>
    </div>`;
  }).join('');
  document.getElementById('rankList').innerHTML = html;
  goScreen('resultScreen');
}

function returnFromResult() {
  if (state.gameMode === 'multi' && roomChannel) {
    goScreen('lobby');
    document.getElementById('hostSettingsPanel').classList.toggle('hidden', !state.isHost);
    document.getElementById('lobbyStartBtn').classList.toggle('hidden', !state.isHost);
    document.getElementById('lobbyWaitMsg').classList.toggle('hidden', state.isHost);
    updateLobbyUI();
    if (state.isHost) {
      updateDirectoryPresence();
      sendNetwork({type:'lobby',players:roomPlayers(),settings:state.settings,features:state.features});
    } else {
      sendNetwork({type:'requestLobby'});
    }
    return;
  }
  leaveGame();
}

function cleanupGame() {
  if (state.gameLoop) { clearTimeout(state.gameLoop); state.gameLoop = null; }
  if (state.timerInterval) { clearInterval(state.timerInterval); state.timerInterval = null; }
  stopGameRenderer();
  state.gameActive = false;
  state.gameEnded = false;
  state.powerActiveUntil=0;state.powerCooldownUntil=0;state.powerActive=false;
}

async function cleanupNetwork() {
  cleanupGame();document.body.classList.remove('spectator-view');document.getElementById('powerHud')?.classList.remove('hidden');document.getElementById('emoteBar')?.classList.remove('hidden');
  if(state.isHost&&roomChannel){try{await sendNetwork({type:'roomClosed'});}catch(e){}}
  if(state.isHost&&directoryChannel&&state.roomCode){try{await directoryChannel.untrack();}catch(e){}}
  if(roomChannel){try{await roomChannel.untrack();}catch(e){}try{await sb().removeChannel(roomChannel);}catch(e){}roomChannel=null;}
  state.connections=[];state.players=[];state.remotePlayers=[];state.isHost=false;state.isSpectator=false;state.roomCode='';state.myId=null;
}

function leaveGame() {
  document.body.classList.remove('spectator-view');document.getElementById('powerHud')?.classList.remove('hidden');document.getElementById('emoteBar')?.classList.remove('hidden');
  cleanupNetwork();
  goScreen('gameModeSelect');
}

let chessOverlay=null;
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
function maintenanceIsPlaying(){
  return !!(maintenanceChessActive || (typeof state!=='undefined' && state.screen==='gameScreen' && !state.gameEnded));
}
const maintenancePings=new Map();
let maintenancePingTimer=null;
function maintenanceRenderPlayers(){
  const box=document.getElementById('maintenancePlayersList');
  const summary=document.getElementById('maintenancePlayersSummary');
  if(!box)return;
  if(!globalChannel||globalChannel.state!=='joined'){
    if(summary)summary.textContent='اتصال فهرست کاربران سایت در حال آماده‌سازی است.';
    box.innerHTML='<div class="status-badge wait">در انتظار اتصال کاربران سایت…</div>';
    return;
  }
  const stateMap=globalChannel.presenceState()||{};
  const players=Object.entries(stateMap).flatMap(([presenceKey,items])=>
    (Array.isArray(items)?items:[]).map((p,index)=>({...p,_presenceKey:presenceKey,_presenceIndex:index}))
  );
  const unique=new Map();
  players.forEach(p=>{
    const id=p.id||p._presenceKey+'-'+p._presenceIndex;
    if(!unique.has(id))unique.set(id,{...p,id});
  });
  const list=[...unique.values()];
  if(summary)summary.textContent='کاربران واردشده به سایت: '+list.length+' نفر';
  if(!list.length){
    box.innerHTML='<div class="status-badge wait">هنوز بازیکنی وارد سایت نشده است.</div>';
    return;
  }
  const viewers=list.filter(p=>p.isSpectator||p.watchingGame);
  const watchedGames=[...new Set(viewers.map(p=>p.watchingGame||'بازی نامشخص'))];
  const watchingSummary=viewers.length?'👁️ در حال تماشای بازی: '+viewers.length+' نفر · '+watchedGames.join('، '):'👁️ در حال حاضر کسی تماشاگر بازی نیست.';
  const viewerHtml='<div style="background:#172d37;border:1px solid #5b9b9b;border-radius:13px;padding:10px;margin:8px 0"><b>'+escapeHtml(watchingSummary)+'</b>'+(viewers.length?viewers.map(p=>'<div style="color:#cde5e5;margin-top:7px">👁️ '+escapeHtml(p.name||'بازدیدکننده')+' · '+escapeHtml(p.watchingGame||'بازی نامشخص')+(p.watchingRoom?' · اتاق '+escapeHtml(p.watchingRoom):'')+'</div>').join(''):'')+'</div>';
  box.innerHTML=viewerHtml+list.map(p=>{
    const online=true;
    const screenName=String(p.screen||'').replace(/[<>]/g,'').slice(0,30);
    const displayName=(p.name&&p.name!=='بازیکن'&&p.name!=='بازدیدکننده')?p.name:'بازدیدکننده '+String(p.id||'').slice(-4);
    const watching=p.isSpectator||p.watchingGame;
    const activity=p.activity||(watching?'👁️ در حال تماشای '+(p.watchingGame||'بازی')+(p.watchingRoom?' · اتاق '+p.watchingRoom:''):(p.active?'🎮 در حال بازی':'🟡 در منو'));
    return '<div style="background:linear-gradient(135deg,#193443,#14232e);border:1px solid '+(watching?'#5b9b9b':'#3c6170')+';border-radius:14px;padding:11px;margin:7px 0;font-size:.82rem"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>'+escapeHtml(displayName)+'</b><span style="color:'+(online?'#83e6a8':'#f3c36c')+'">'+(online?'● آنلاین':'● وضعیت نامشخص')+'</span></div><div style="color:#bdcbd8;margin-top:6px">'+activity+(screenName?' · '+escapeHtml(screenName):'')+'</div></div>';
  }).join('');
}
async function maintenanceProbePlayers(){
  if(!maintenanceChannel)return;
  const players=Object.values(maintenanceChannel.presenceState()).flat().filter(p=>p&&p.id&&p.id!==maintenanceClientId);
  for(const p of players){
    const probeId=crypto.randomUUID(),started=performance.now();
    const response=new Promise(resolve=>{
      const handler=({payload})=>{
        if(payload?.kind==='admin-pong'&&payload.to===maintenanceClientId&&payload.probeId===probeId){
          maintenanceChannel.off('broadcast',{event:'admin-ping'},handler);
          resolve(Math.round(performance.now()-started));
        }
      };
      maintenanceChannel.on('broadcast',{event:'admin-ping'},handler);
      setTimeout(()=>{maintenanceChannel.off('broadcast',{event:'admin-ping'},handler);resolve(null);},1800);
    });
    try{await maintenanceChannel.send({type:'broadcast',event:'admin-ping',payload:{kind:'admin-ping',to:p.id,from:maintenanceClientId,probeId}});}catch(e){}
    const ping=await response;
    if(ping!==null)maintenancePings.set(p.id,ping);else maintenancePings.delete(p.id);
  }
  maintenanceRenderPlayers();
}
let maintenancePresenceSignature='';
async function maintenanceTrack(){
  const localSpectator=typeof state!=='undefined'&&!!state.isSpectator;
  const chessSpectator=!!maintenanceChessSpectator;
  const watchingGame=localSpectator?'بازی مار':(chessSpectator?'شطرنج':'');
  const watchingRoom=localSpectator?(state.roomCode||''):(chessSpectator?maintenanceChessRoom:'');
  const screen=(typeof state!=='undefined'&&state.screen)||'unknown';
  const playing=maintenanceIsPlaying();
  const playingGame=maintenanceChessActive?'شطرنج':(screen==='gameScreen'?'مار':'');
  const playingRoom=maintenanceChessActive?'':((typeof state!=='undefined'&&state.roomCode)||'');
  const activity=localSpectator||chessSpectator?'👁️ در حال تماشای '+watchingGame+(watchingRoom?' · اتاق '+watchingRoom:''):playing?'🎮 در حال بازی '+(playingGame||'بازی')+(playingRoom?' · اتاق '+playingRoom:''):screen==='chatScreen'?'💬 در چت':'🟡 در منو';
  const presence={name:(typeof state!=='undefined'&&state.myName&&state.myName!=='بازیکن')?state.myName:'بازدیدکننده',active:playing,activity,screen,isSpectator:!!(localSpectator||chessSpectator),watchingGame,watchingRoom,playingGame,playingRoom};
  const signature=JSON.stringify(presence);
  if(signature===maintenancePresenceSignature){maintenanceRenderPlayers();return;}
  const tracked={...presence,updatedAt:Date.now()};
  try{
    if(maintenanceChannel)await maintenanceChannel.track({id:maintenanceClientId,...tracked});
    if(globalChannel)await globalChannel.track({id:globalUserId,...tracked,joinedAt:globalJoinedAt});
    maintenancePresenceSignature=signature;
    maintenanceRenderPlayers();
  }catch(e){maintenancePresenceSignature='';console.warn('Maintenance presence:',e);const summary=document.getElementById('maintenancePlayersSummary');if(summary)summary.textContent='خطا در ثبت حضور: '+(e.message||e);}
}
function maintenanceSetChessActive(active){
  maintenanceChessActive=!!active;
  maintenanceTrack();
  maintenanceCheck();
}
function maintenanceSetChessSpectator(active,roomCode=''){
  maintenanceChessSpectator=!!active;
  maintenanceChessRoom=active?String(roomCode||'').slice(0,60):'';
  maintenanceTrack();
}
function maintenanceShowStatus(){
  const box=document.getElementById('refreshCurrentSchedule');
  if(!box)return;
  if(!maintenanceSchedule?.refresh_at){
    box.textContent='زمان‌بندی خودکار غیرفعال است.';
    return;
  }
  const when=new Date(maintenanceSchedule.refresh_at);
  box.textContent='رفرش بعدی: '+when.toLocaleString('fa-IR')+' · هر '+(maintenanceSchedule.refresh_minutes||'؟')+' دقیقه';
}
async function maintenanceLoadSchedule(){
  try{
    const {data,error}=await sb().from('site_control').select('refresh_at,refresh_minutes,revision').eq('singleton',true).maybeSingle();
    if(error)throw error;
    maintenanceSchedule=data;
    maintenanceShowStatus();
    maintenanceCheck();
  }catch(e){console.warn('دریافت زمان‌بندی رفرش ناموفق بود:',e);}
}
function maintenanceHasActivePlayers(){
  if(!maintenanceChannel)return true;
  const all=Object.values(maintenanceChannel.presenceState()).flat();
  return all.some(p=>p&&p.active===true);
}
function maintenanceCheck(){
  if(!maintenanceSchedule?.refresh_at)return;
  if(Date.parse(maintenanceSchedule.refresh_at)>Date.now())return;
  const notice=document.getElementById('refreshPendingNotice');
  if(maintenanceIsPlaying()||maintenanceHasActivePlayers()){
    if(notice)notice.style.display='block';
    return;
  }
  if(notice)notice.style.display='none';
  if(maintenanceBusy)return;
  maintenanceBusy=true;
  const revision=Number(maintenanceSchedule.revision);
  sb().rpc('advance_global_refresh',{p_revision:revision}).then(async({data,error})=>{
    if(error)throw error;
    if(data&&data.length){
      try{await maintenanceChannel.send({type:'broadcast',event:'refresh-now',payload:{revision:Number(data[0].revision)}});}catch(e){console.warn(e);}
      setTimeout(()=>location.reload(),900);
    }else{
      await maintenanceLoadSchedule();
    }
  }).catch(e=>console.warn('هماهنگی رفرش ناموفق بود:',e)).finally(()=>{maintenanceBusy=false;});
}
let refreshHoldTimer=null,refreshHoldTriggered=false,refreshHoldStarted=0,refreshPointerId=null,refreshToastTimer=null;
function refreshToast(message,error=false){
  const el=document.getElementById('refreshActionToast');
  if(!el)return;
  el.textContent=message;el.style.display='block';
  el.style.background=error?'#421d20ee':'#142b22ee';
  el.style.borderColor=error?'#d66':'#6cbd8a';
  if(refreshToastTimer)clearTimeout(refreshToastTimer);
  refreshToastTimer=setTimeout(()=>{el.style.display='none';},4500);
}
function refreshButtonDown(event){
  if(event.button!==undefined&&event.button!==0)return;
  if(refreshHoldTimer)clearTimeout(refreshHoldTimer);
  refreshHoldTriggered=false;refreshHoldStarted=Date.now();
  refreshPointerId=event.pointerId??null;
  try{if(event.pointerId!==undefined)event.currentTarget.setPointerCapture(event.pointerId);}catch(e){}
  document.getElementById('manualRefreshButton')?.classList.add('pressing');
  // مدیریت بدون پیام راهنما باز می‌شود.
  refreshHoldTimer=setTimeout(()=>{
    refreshHoldTriggered=true;refreshHoldTimer=null;
    document.getElementById('manualRefreshButton')?.classList.remove('pressing');
    refreshToast('پنل مدیریت باز شد.');
    openRefreshAdmin();
  },3000);
}
function refreshButtonUp(event){
  if(refreshPointerId!==null&&event?.pointerId!==undefined&&event.pointerId!==refreshPointerId)return;
  const wasHeld=refreshHoldTriggered;
  if(refreshHoldTimer){clearTimeout(refreshHoldTimer);refreshHoldTimer=null;}
  document.getElementById('manualRefreshButton')?.classList.remove('pressing');
  refreshPointerId=null;
  if(wasHeld){refreshHoldTriggered=false;return;}
  if(refreshHoldStarted&&Date.now()-refreshHoldStarted<3000){
    refreshHoldTriggered=true;
    repairSystemConnections().then(()=>refreshToast('بررسی و بازسازی اتصال‌ها انجام شد.')).catch(e=>refreshToast('خطا در رفرش اتصال: '+(e.message||e),true));
  }
}
function refreshButtonCancel(){
  // Keep the five-second timer alive if the mobile browser cancels pointer tracking.
  document.getElementById('manualRefreshButton')?.classList.remove('pressing');
}
async function repairSystemConnections(){
  const status=document.getElementById('systemConnectionStatus');
  if(status)status.textContent='در حال بررسی سرویس‌ها و بازسازی اتصال مدیریت...';
  refreshToast('در حال بررسی اتصال چت و سرویس‌های مازی…');
  try{
    if(globalPingTimer){clearInterval(globalPingTimer);globalPingTimer=null;}
    if(globalPingTimeout){clearTimeout(globalPingTimeout);globalPingTimeout=null;}
    globalPingValue=null;
    if(globalChannel){try{await sb().removeChannel(globalChannel);}catch(e){}globalChannel=null;}
    if(maintenancePoll){clearInterval(maintenancePoll);maintenancePoll=null;}
    if(maintenancePingTimer){clearInterval(maintenancePingTimer);maintenancePingTimer=null;}
    if(maintenanceChannel){try{await sb().removeChannel(maintenanceChannel);}catch(e){}maintenanceChannel=null;}
    await ensureGlobalChannel();
    await initGlobalRefresh();
ensureGlobalChannel().catch(e=>console.warn('Global presence unavailable:',e));
    const online=globalChannel?.state==='joined'&&maintenanceChannel?.state==='joined';
    if(status)status.textContent=online?'✅ اتصال چت، حضور و هماهنگی رفرش برقرار شد.':'⚠️ بخشی از سرویس‌ها هنوز متصل نیستند.';
    refreshToast(online?'اتصال چت، حضور و هماهنگی برقرار شد.':'برخی سرویس‌ها هنوز متصل نیستند.',!online);
  }catch(e){if(status)status.textContent='❌ بازسازی اتصال ناموفق بود: '+(e.message||e);refreshToast('خطا در رفرش اتصال: '+(e.message||e),true);}
}
function openRefreshAdmin(){
  const modal=document.getElementById('refreshAdminModal');
  modal.classList.add('active');
  document.getElementById('refreshPinStage').classList.remove('hidden');
  document.getElementById('refreshSettingsStage').classList.add('hidden');
  document.getElementById('refreshAdminPin').value='';
  document.getElementById('refreshAdminStatus').textContent='';
}
function closeRefreshAdmin(){document.getElementById('refreshAdminModal').classList.remove('active');}
async function verifyRefreshAdmin(){
  const pin=document.getElementById('refreshAdminPin').value;
  const status=document.getElementById('refreshAdminStatus');
  status.textContent='در حال بررسی رمز...';
  try{
    const {data,error}=await sb().rpc('verify_global_refresh_pin',{p_pin:pin});
    if(error)throw error;
    if(data!==true){status.textContent='❌ رمز اشتباه است.';return;}
    document.getElementById('refreshPinStage').classList.add('hidden');
    document.getElementById('refreshSettingsStage').classList.remove('hidden');
    status.textContent='✅ دسترسی مدیریت فعال شد.';
    await maintenanceLoadSchedule();
    if(maintenanceSchedule?.refresh_minutes)document.getElementById('refreshEveryMinutes').value=maintenanceSchedule.refresh_minutes;
  }catch(e){status.textContent='خطا در بررسی رمز: '+(e.message||e);}
}
async function changeGlobalPin(){
  const currentPin=document.getElementById('refreshAdminPin').value;
  const newPin=document.getElementById('refreshNewPin').value;
  const confirmPin=document.getElementById('refreshNewPinConfirm').value;
  const status=document.getElementById('refreshAdminStatus');
  if(newPin.length<8||newPin.length>64){status.textContent='رمز جدید باید بین ۸ تا ۶۴ نویسه باشد.';return;}
  if(newPin!==confirmPin){status.textContent='تکرار رمز با رمز جدید یکسان نیست.';return;}
  status.textContent='در حال تغییر رمز مدیریت...';
  try{
    const {data,error}=await sb().rpc('change_global_refresh_pin',{p_current_pin:currentPin,p_new_pin:newPin});
    if(error)throw error;
    if(data!==true)throw new Error('تغییر رمز تأیید نشد.');
    document.getElementById('refreshAdminPin').value=newPin;
    document.getElementById('refreshNewPin').value='';
    document.getElementById('refreshNewPinConfirm').value='';
    status.textContent='✅ رمز مدیریت تغییر کرد. از این به بعد با رمز جدید وارد شو.';
  }catch(e){status.textContent='تغییر رمز ناموفق بود: '+(e.message||e);}
}
async function saveGlobalRefresh(){
  const pin=document.getElementById('refreshAdminPin').value;
  const minutes=Math.floor(Number(document.getElementById('refreshEveryMinutes').value));
  const status=document.getElementById('refreshAdminStatus');
  if(!Number.isFinite(minutes)||minutes<1||minutes>10080){status.textContent='فاصله باید بین ۱ تا ۱۰۰۸۰ دقیقه باشد.';return;}
  status.textContent='در حال ذخیرهٔ زمان‌بندی...';
  try{
    const {data,error}=await sb().rpc('set_global_refresh',{p_pin:pin,p_minutes:minutes});
    if(error)throw error;
    await maintenanceLoadSchedule();
    status.textContent='✅ رفرش سراسری هر '+minutes+' دقیقه تنظیم شد.';
  }catch(e){status.textContent='ذخیره ناموفق بود: '+(e.message||e);}
}
async function cancelGlobalRefresh(){
  const pin=document.getElementById('refreshAdminPin').value;
  const status=document.getElementById('refreshAdminStatus');
  status.textContent='در حال لغو...';
  try{
    const {error}=await sb().rpc('set_global_refresh',{p_pin:pin,p_minutes:0});
    if(error)throw error;
    await maintenanceLoadSchedule();
    status.textContent='زمان‌بندی خودکار لغو شد.';
  }catch(e){status.textContent='لغو ناموفق بود: '+(e.message||e);}
}
async function initGlobalRefresh(){
  try{
    maintenanceChannel=sb().channel('mazzy-online-users-v2',{config:{presence:{key:maintenanceClientId},broadcast:{self:false}}});
    maintenancePresenceSignature='';
    maintenanceChannel.on('presence',{event:'sync'},()=>{maintenanceCheck();maintenanceRenderPlayers();});
    maintenanceChannel.on('presence',{event:'join'},()=>{maintenanceCheck();maintenanceRenderPlayers();});
    maintenanceChannel.on('presence',{event:'leave'},()=>{maintenanceCheck();maintenanceRenderPlayers();});
    maintenanceChannel.on('broadcast',{event:'admin-ping'},async({payload})=>{
      if(payload?.kind==='admin-ping'&&payload.to===maintenanceClientId){
        try{await maintenanceChannel.send({type:'broadcast',event:'admin-ping',payload:{kind:'admin-pong',to:payload.from,probeId:payload.probeId}});}catch(e){}
      }
    });
    maintenanceChannel.on('broadcast',{event:'refresh-now'},()=>location.reload());
    maintenanceChannel.on('postgres_changes',{event:'UPDATE',schema:'public',table:'site_control',filter:'singleton=eq.true'},({new:row})=>{
      maintenanceSchedule=row;
      maintenanceShowStatus();
      maintenanceCheck();
    });
    await subscribeChannel(maintenanceChannel);
    window.__mazzyMaintenanceReady=true;
    await maintenanceTrack();
    await maintenanceLoadSchedule();
    maintenanceRenderPlayers();
    if(maintenancePoll)clearInterval(maintenancePoll);
    maintenancePoll=setInterval(()=>{maintenanceLoadSchedule();maintenanceRenderPlayers();},30000);
    if(maintenancePingTimer)clearInterval(maintenancePingTimer);
    maintenancePingTimer=setInterval(maintenanceProbePlayers,10000);
    setInterval(maintenanceTrack,4000);
    window.addEventListener('message',e=>{
      if(e.data&&e.data.type==='mazzy-game-state')maintenanceSetChessActive(!!e.data.active);
      if(e.data&&e.data.type==='mazzy-spectator-state')maintenanceSetChessSpectator(!!e.data.active,e.data.room||'');
      if(e.data==='mazzy-back'){maintenanceSetChessActive(false);maintenanceSetChessSpectator(false);}
    });
  }catch(e){console.warn('سامانهٔ رفرش سراسری فعال نشد:',e);}
}
initGlobalRefresh();
ensureGlobalChannel().catch(e=>console.warn('Global presence unavailable:',e));

