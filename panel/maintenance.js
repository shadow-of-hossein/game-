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
