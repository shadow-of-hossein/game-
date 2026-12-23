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

