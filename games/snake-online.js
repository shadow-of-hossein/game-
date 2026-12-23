function selectGameMode(mode) {
  state.setupTarget = mode === 'multi' ? 'multi' : 'single';
  state.gameMode = state.setupTarget;
  if(state.setupTarget==='multi'){goScreen('multiMenu');return;}
  document.getElementById('modeSetupTitle').textContent = '🎮 تنظیمات مود تک‌نفره';
  goScreen('modeSetup');
}
function collectModeSettings() {
  const selectedCircle = document.querySelector('#singleColors .color-option.selected');
  state.myColor = selectedCircle ? selectedCircle.dataset.color : document.getElementById('singleCustomSnake').value;
  state.settings = {
    speed: parseInt(document.getElementById('singleSpeed').value,10),
    wallMode: document.getElementById('singleWall').value,
    selfCollision: document.getElementById('singleSelfCollision').value,
    gridSize: parseInt(document.getElementById('singleGridSize').value,10),
    displayMode: document.getElementById('singleDisplayMode').checked ? 'fullscreen' : 'square',
    growthMode: document.getElementById('singleGrowthMode').value,
    mapDark: document.getElementById('singleMapDark').value,
    mapLight: document.getElementById('singleMapLight').value,
    bgColor: document.getElementById('singleBgColor').value,
    timer: Math.max(1,Math.min(30,parseInt(document.getElementById('singleTimer').value,10)||3)),
    collisionMode: 'pass',
    bots: Math.max(0,Math.min(5,parseInt(document.getElementById('singleBots').value,10)||0)),
  };
}
function continueModeSetup() {
  collectModeSettings();
  state.isHost = false;
  if (state.setupTarget === 'multi') { goScreen('multiMenu'); return; }
  state.gameMode = 'single';
  state.selectedPowers={};state.selectedPower=null;
  renderPowerChoices();goScreen('powerSelect');
}

// ============ ONLINE MULTIPLAYER — SUPABASE REALTIME ============
const SB_URL = 'https://xrbokjkknorzxlgklgod.supabase.co';
const SB_KEY = 'sb_publishable_17SqcrYkMdRqbGjY0UyYOw_i3w32pG2';
const MAX_PLAYERS = 8;
let sbClient = null, roomChannel = null, directoryChannel = null, directoryKey = null;
let directoryRooms = [];
let roomsRefreshTimer = null;
function sb() {
  if (!window.supabase?.createClient) throw new Error('کتابخانه اتصال آنلاین بارگذاری نشد. صفحه را تازه‌سازی کن.');
  if (!sbClient) sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}, realtime: { params: { eventsPerSecond: 30 } } });
  return sbClient;
}
function roomPlayers() {
  if (!roomChannel) return [];
  return Object.values(roomChannel.presenceState()).flat().filter(p => p && p.id && !p.isSpectator).map(p => ({id:p.id,name:p.name,color:p.color,isHost:!!p.isHost}));
}
function roomSpectators(){
  if(!roomChannel)return [];
  return Object.values(roomChannel.presenceState()).flat().filter(p=>p&&p.id&&p.isSpectator);
}
function updateLobbyFromPresence() {
  state.players = roomPlayers();
  const me = state.players.find(p => p.id === state.myId);
  if (me) state.myColor = me.color;
  const onlineIds=new Set(state.players.map(p=>p.id));
  state.remotePlayers=state.remotePlayers.filter(p=>p.isBot||onlineIds.has(p.id));
  updateLobbyUI();
  if (state.isHost) { updateDirectoryPresence(); sendNetwork({type:'lobby',players:state.players,settings:state.settings,features:state.features}); }
}
async function subscribeChannel(channel) {
  await new Promise((resolve,reject) => {
    const timeout = setTimeout(() => reject(new Error('اتصال زمان‌بر شد؛ دوباره تلاش کن.')), 12000);
    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') { clearTimeout(timeout); resolve(); }
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') { clearTimeout(timeout); reject(new Error('اتصال به سرور بازی ناموفق بود.')); }
    });
  });
}
async function ensureDirectory() {
  if (directoryChannel) return;
  directoryChannel = sb().channel('snake-public-room-directory', {config:{presence:{key:'browser-'+crypto.randomUUID()}}});
  directoryChannel.on('presence',{event:'sync'}, renderPublicRooms);
  directoryChannel.on('presence',{event:'join'}, renderPublicRooms);
  directoryChannel.on('presence',{event:'leave'}, renderPublicRooms);
  await subscribeChannel(directoryChannel);
  renderPublicRooms();
}
function renderPublicRooms() {
  if (!directoryChannel) return;
  const all = Object.values(directoryChannel.presenceState()).flat();
  const map = new Map();
  all.forEach(r => { if (r?.roomCode && r?.roomName) map.set(r.roomCode,r); });
  directoryRooms = [...map.values()];
  const box = document.getElementById('publicRooms');
  if (!box) return;
  if (!directoryRooms.length) { box.innerHTML='<div class="status-badge">فعلاً اتاق بازی فعالی نیست؛ اولین اتاق را بساز!</div>'; return; }
  box.innerHTML = directoryRooms.map(r => {
    const safeCode=encodeURIComponent(String(r.roomCode)).replace(/'/g,'%27');
    const status=r.status==='playing'?'🔴 در حال بازی':'🟡 در انتظار بازیکن';
    return `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#182b30;border:1px solid #456;border-radius:12px;padding:8px;margin:5px 0">
      <div style="flex:1;min-width:120px;text-align:right"><b>🏠 ${escapeHtml(r.roomName)}</b><small style="display:block;color:#bbc">${status} · ${Number(r.playerCount)||1}/${MAX_PLAYERS} بازیکن · 👁️ ${Number(r.spectatorCount)||0} تماشاگر</small></div>
      <button class="secondary" onclick="quickJoinRoom(decodeURIComponent('${safeCode}'))">ورود به بازی</button>
      <button class="secondary" onclick="spectateRoom(decodeURIComponent('${safeCode}'))">👁️ تماشا</button>
    </div>`;
  }).join('');
}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function refreshPublicRooms(){
  const box=document.getElementById('publicRooms'); if(box) box.innerHTML='<div class="status-badge wait">در حال دریافت اتاق‌ها...</div>';
  try { await ensureDirectory(); renderPublicRooms(); } catch(e) { if(box) box.innerHTML='<div class="status-badge err">'+escapeHtml(e.message)+'</div>'; }
}
function quickJoinRoom(code){joinRoom(code);}
async function spectateRoom(code){
 const code2=String(code||'').trim().normalize('NFC').replace(/\\s+/g,' ').slice(0,40);
 if(!code2)return;
 state.roomCode=code2;state.isHost=false;state.isSpectator=true;state.gameMode='multi';state.myId='viewer-'+crypto.randomUUID();
 setStatus('publicRoomStatus','👁️ در حال ورود برای تماشا...','wait');
 try{
  await ensureDirectory();roomChannel=sb().channel('snake-room:'+encodeURIComponent(code2),{config:{presence:{key:state.myId},broadcast:{self:false}}});
  bindRoomChannel();await subscribeChannel(roomChannel);let current=roomPlayers();
  for(let i=0;i<35&&!current.some(p=>p.isHost);i++){await new Promise(r=>setTimeout(r,200));current=roomPlayers();}
  if(!current.some(p=>p.isHost))throw Error('اتاق پیدا نشد یا میزبان خارج شده است.');
  await updateMyPresence();state.players=roomPlayers();enterLobby();
  document.getElementById('hostSettingsPanel').classList.add('hidden');document.getElementById('lobbyStartBtn').classList.add('hidden');
  await sendNetwork({type:'requestSpectatorSnapshot'});setStatus('publicRoomStatus','👁️ وارد اتاق تماشا شدی.','ok');
 }catch(e){setStatus('publicRoomStatus','❌ '+e.message,'err');await cleanupNetwork();}
}
async function updateDirectoryPresence(){
  if(!directoryChannel || !state.isHost || !roomChannel) return;
  try { await directoryChannel.track({roomCode:state.roomCode,roomName:state.roomCode,hostName:state.myName,playerCount:Math.max(1,state.players.length),spectatorCount:roomSpectators().length,maxPlayers:MAX_PLAYERS,status:state.gameActive?'playing':'waiting'}); } catch(e) { console.warn(e); }
}
async function updateMyPresence(){
  if(!roomChannel || !state.myId) return;
  try { await roomChannel.track({id:state.myId,name:state.myName,color:state.myColor,isHost:state.isHost}); } catch(e) { console.warn(e); }
}
function bindRoomChannel(){
  roomChannel.on('presence',{event:'sync'},updateLobbyFromPresence);
  roomChannel.on('presence',{event:'join'},updateLobbyFromPresence);
  roomChannel.on('presence',{event:'leave'},updateLobbyFromPresence);
  roomChannel.on('broadcast',{event:'game'},({payload})=>handleNetworkMessage(payload));
}
let outgoingSequence = 0;
async function sendNetwork(payload){
  if(!roomChannel) return;
  const packet={...payload,playerId:state.myId,playerName:state.myName,playerColor:state.myColor,isHost:state.isHost,seq:++outgoingSequence,sentAt:Date.now()};
  try { await roomChannel.send({type:'broadcast',event:'game',payload:packet}); } catch(e) { console.warn('Broadcast failed:',e); }
}
async function createRoom(){
  const code=document.getElementById('hostRoomCode').value.trim().normalize('NFC').replace(/\s+/g,' ').slice(0,40);
  if(!code){setStatus('hostStatus','❌ نام اتاق را وارد کن','err');return;}
  state.roomCode=code;state.isHost=true;state.isSpectator=false;state.gameMode='multi';state.myColor=state.myColor||'#4caf50';state.myId='host-'+crypto.randomUUID();
  document.getElementById('hostCreateBtn').disabled=true;setStatus('hostStatus','⏳ در حال ساخت اتاق...','wait');
  try{
    await ensureDirectory();
    if(directoryRooms.some(r=>r.roomCode===code)) throw new Error('این کد اتاق در حال استفاده است؛ کد دیگری انتخاب کن.');
    roomChannel=sb().channel('snake-room:'+encodeURIComponent(code),{config:{presence:{key:state.myId},broadcast:{self:false}}});
    bindRoomChannel();await subscribeChannel(roomChannel);
    await updateMyPresence();
    state.players=roomPlayers();
    await updateDirectoryPresence();
    setStatus('hostStatus','✅ اتاق ساخته شد؛ منتظر بازیکن‌ها...','ok');
    setTimeout(()=>enterLobby(),300);
  }catch(e){setStatus('hostStatus','❌ '+e.message,'err');await cleanupNetwork();}
  finally{document.getElementById('hostCreateBtn').disabled=false;}
}
function startSpectatorView(data){
 if(!state.isSpectator)return;
 cleanupGame();state.settings=data.settings||state.settings;state.features=data.features||state.features;
 state.items=data.items||state.items;state.portals=data.portals||[];state.snake=[];state.remotePlayers=[];state.bots=[];state.score=0;
 state.gameMode='multi';state.gameActive=true;state.gameEnded=false;
 if(data.snake?.length)state.remotePlayers.push({id:data.hostId||'spectated-host',name:data.hostName||'میزبان',color:data.hostColor||'#4caf50',snake:data.snake,previousSnake:[],direction:data.direction||'RIGHT',score:data.score||0,active:data.active!==false});
 if(Array.isArray(data.bots))state.remotePlayers.push(...data.bots.map(b=>({...b,previousSnake:[]})));
 applyBackground(state.settings.bgColor);document.body.classList.add('spectator-view');goScreen('gameScreen');updateCanvasSize();updateScoresUI();startGameRenderer();
 document.getElementById('gamePlayerName').textContent='تماشاگر';document.getElementById('powerHud')?.classList.add('hidden');document.getElementById('emoteBar')?.classList.add('hidden');
}
function handleNetworkMessage(data){
  if(!data || data.playerId===state.myId) return;
  if(data.type==='requestSpectatorSnapshot'&&state.isHost&&state.gameActive){sendNetwork({type:'spectatorSnapshot',settings:state.settings,features:state.features,items:state.items,portals:state.portals,snake:state.snake,direction:state.direction,score:state.score,active:state.gameActive,bots:state.bots.map(b=>({...b,snake:b.snake.map(seg=>({...seg}))})),hostId:state.myId,hostName:state.myName,hostColor:state.myColor,gridSize:state.settings.gridSize});}
  else if(data.type==='spectatorSnapshot'&&state.isSpectator){startSpectatorView(data);}
  else if(data.type==='lobby'){
    state.settings=data.settings||state.settings;state.features=data.features||state.features;
    state.players=data.players||roomPlayers();
    if(state.screen!=='lobby'&&state.screen!=='gameScreen'){
      goScreen('lobby');document.getElementById('lobbyRoomCode').textContent=state.roomCode;
      document.getElementById('hostSettingsPanel').classList.add('hidden');document.getElementById('lobbyStartBtn').classList.add('hidden');document.getElementById('lobbyWaitMsg').classList.remove('hidden');
    }
    updateLobbyUI();
  } else if(data.type==='requestLobby') { if(state.isHost) sendNetwork({type:'lobby',players:roomPlayers(),settings:state.settings,features:state.features}); }
  else if(data.type==='choosePower') {state.settings=data.settings||state.settings;state.features=data.features||state.features;state.selectedPowers={};state.selectedPower=null;goScreen('powerSelect');renderPowerChoices();}
  else if(data.type==='powerPick'&&state.isHost) {acceptPowerPick(data.playerId,data.power);}
  else if(data.type==='powerPicks') {state.selectedPowers=data.picks||{};renderPowerChoices();}
  else if(data.type==='powerTaken'&&data.playerIdTarget===state.myId) {document.getElementById('powerSelectionStatus').textContent='این قدرت انتخاب شده؛ یکی دیگر را انتخاب کن.';state.selectedPower=null;renderPowerChoices();}
  else if(data.type==='emote') {const rp=state.remotePlayers.find(p=>p.id===data.playerId);if(rp&&EMOTES.includes(data.emoji)){rp.emote=data.emoji;rp.emoteUntil=Date.now()+2200;}}
  else if(data.type==='iceBlast') {state.iceUntil=Date.now()+Math.min(8000,Math.max(1000,data.duration||4500));state.iceCasterId=data.casterId||data.playerId;state.iceRocket={start:Date.now()};}
  else if(data.type==='biteRequest'&&state.isHost) {
    if(data.victimId===state.myId)state.snake=state.snake.slice(0,Math.max(3,data.cutAt));
    const bot=state.bots.find(b=>b.id===data.victimId);if(bot)bot.snake=bot.snake.slice(0,Math.max(3,data.cutAt));
    const attacker=state.remotePlayers.find(p=>p.id===data.attackerId);if(attacker&&data.attackerScore!==undefined)attacker.score=data.attackerScore;
    sendNetwork({type:'bite',victimId:data.victimId,cutAt:data.cutAt,attackerId:data.attackerId,attackerScore:data.attackerScore});
  }
  else if(data.type==='bite') {
    if(data.victimId===state.myId)state.snake=state.snake.slice(0,Math.max(3,data.cutAt));
    const victim=state.remotePlayers.find(p=>p.id===data.victimId);if(victim)victim.snake=victim.snake.slice(0,Math.max(3,data.cutAt));
    const bot=state.bots.find(p=>p.id===data.victimId);if(bot)bot.snake=bot.snake.slice(0,Math.max(3,data.cutAt));
    const attacker=state.remotePlayers.find(p=>p.id===data.attackerId);if(attacker&&data.attackerScore!==undefined)attacker.score=data.attackerScore;
  }
  else if(data.type==='features') { if(!state.isHost) state.features=data.features||state.features;renderFeaturesList(); }
  else if(data.type==='eat' && state.isHost) { const i=state.items.findIndex(it=>it.id===data.itemId); if(i>=0){state.items.splice(i,1);refillItems();sendState({type:'world'});} }
  else if(data.type==='start'){
    if(state.isHost) return;
    state.settings=data.settings;state.features=data.features;state.selectedPowers=data.powers||{};state.selectedPower=state.selectedPowers[state.myId]||null;
    applyBackground(state.settings.bgColor);startGame();
    if(data.items)state.items=data.items;if(data.portals)state.portals=data.portals;
  } else if(data.type==='state' || data.type==='world') receiveRemoteState(data);
  else if(data.type==='gameOver') { if(!state.gameEnded) handleRemoteGameOver(); }
  else if(data.type==='roomClosed') { alert('میزبان اتاق را بست.');cleanupNetwork();goScreen('mainMenu'); }
}
function broadcastLobby(){
  state.players=roomPlayers();
  sendNetwork({type:'lobby',players:state.players,settings:state.settings,features:state.features});
  updateLobbyUI();updateDirectoryPresence();
}
function enterLobby(){
  goScreen('lobby');document.getElementById('lobbyRoomCode').textContent=state.roomCode;
  document.getElementById('hostSettingsPanel').classList.toggle('hidden',!state.isHost);
  document.getElementById('clientRoomSettings').classList.toggle('hidden',state.isHost);
  document.getElementById('lobbyStartBtn').classList.toggle('hidden',!state.isHost);
  document.getElementById('lobbyWaitMsg').classList.toggle('hidden',state.isHost);
  const setVal=(id,val)=>{const el=document.getElementById(id);if(el){if(el.type==='checkbox')el.checked=val==='fullscreen'||val===true;else el.value=val;}};
  setVal('hostGrowthMode',state.settings.growthMode||'expand');setVal('hostSpeed',state.settings.speed);setVal('hostWall',state.settings.wallMode);setVal('hostSelfCollision',state.settings.selfCollision);setVal('hostCollision',state.settings.collisionMode);setVal('hostGridSize',state.settings.gridSize);setVal('hostDisplayMode',state.settings.displayMode);setVal('hostMapDark',state.settings.mapDark);setVal('hostMapLight',state.settings.mapLight);setVal('hostBgColor',state.settings.bgColor);setVal('hostTimer',state.settings.timer);setVal('hostBots',state.settings.bots||0);setVal('hostBots',state.settings.bots||0);
  const bind=(id,key,transform)=>{const el=document.getElementById(id);if(!el)return;el.onchange=e=>{if(!state.isHost)return;state.settings[key]=transform?transform(e.target.value,e):e.target.value;broadcastLobby();};};
  bind('hostGrowthMode','growthMode');bind('hostSpeed','speed',parseInt);bind('hostWall','wallMode');bind('hostSelfCollision','selfCollision');bind('hostCollision','collisionMode');bind('hostGridSize','gridSize',parseInt);bind('hostDisplayMode','displayMode',(v,e)=>e.target.checked?'fullscreen':'square');bind('hostTimer','timer',parseInt);bind('hostBots','bots',v=>Math.max(0,Math.min(5,parseInt(v)||0)));bind('hostBots','bots',v=>Math.max(0,Math.min(5,parseInt(v)||0)));bind('hostMapDark','mapDark');bind('hostMapLight','mapLight');bind('hostBgColor','bgColor');
  const picker=document.getElementById('lobbyColors');picker.querySelectorAll('.color-option').forEach(o=>o.classList.remove('selected'));const opt=picker.querySelector(`[data-color="${state.myColor}"]`);if(opt)opt.classList.add('selected');document.getElementById('lobbyCustomColor').value=state.myColor;
  updateLobbyUI();
}
function renderClientRoomSettings(){
  const box=document.getElementById('clientRoomSettingsList');if(!box||state.isHost)return;
  const labels={speed:{400:'خیلی آهسته',280:'آهسته',200:'متوسط',140:'سریع',95:'خیلی سریع'},wallMode:{die:'برخورد با دیوار: حذف',wrap:'عبور از دیوار'},selfCollision:{die:'برخورد با خود: حذف',pass:'عبور از بدن خود'},growthMode:{expand:'رشد مار همراه با بزرگ‌شدن نقشه',limited:'رشد محدود مار'},displayMode:{fullscreen:'نقشه تمام‌صفحه',square:'نقشه معمولی'}};
  const rows=[
    ['سرعت',labels.speed[state.settings.speed]||state.settings.speed],
    ['برخورد با دیوار',labels.wallMode[state.settings.wallMode]||state.settings.wallMode],
    ['برخورد با خود',labels.selfCollision[state.settings.selfCollision]||state.settings.selfCollision],
    ['ابعاد نقشه',state.settings.gridSize+' × '+state.settings.gridSize],
    ['رشد مار',labels.growthMode[state.settings.growthMode]||state.settings.growthMode],
    ['نمایش',labels.displayMode[state.settings.displayMode]||state.settings.displayMode],
    ['مدت بازی',state.settings.timer+' دقیقه'],
    ['ربات‌ها',state.settings.bots||0]
  ];
  box.innerHTML=rows.map(([k,v])=>'<div class="player-item"><span style="flex:1">'+k+'</span><b>'+escapeHtml(v)+'</b></div>').join('');
}
function updateLobbyUI(){
  const list=document.getElementById('lobbyPlayersList');if(!list)return;state.players=roomPlayers();
  list.innerHTML=state.players.map(p=>`<div class="player-item"><div class="player-dot" style="background:${p.color}"></div><span style="flex:1;font-weight:bold">${escapeHtml(p.name)}${p.isHost?' 👑':''}${p.id===state.myId?' (تو)':''}</span><span style="color:#aaa;font-size:.75rem">${p.isHost?'میزبان':'بازیکن'}</span></div>`).join('');
  const viewers=roomSpectators(),viewerBox=document.getElementById('lobbySpectatorsList');if(viewerBox)viewerBox.innerHTML=viewers.length?viewers.map(p=>`<div class="player-item">👁️ ${escapeHtml(p.name||'تماشاگر')}</div>`).join(''):'<div class="status-badge">هنوز تماشاگری وارد نشده است.</div>';
  renderClientRoomSettings();
  if(state.isHost){const btn=document.getElementById('lobbyStartBtn');const enough=state.players.length>=2||(parseInt(state.settings.bots)||0)>0;btn.disabled=!enough;btn.textContent=enough?'🔥 شروع بازی':'⏳ منتظر بازیکن دوم یا ربات...';}
}
async function hostStartGame(){
  if(!state.isHost||(state.players.length<2&&!(parseInt(state.settings.bots)||0)))return;
  if(state.players.length>=7)state.settings.gridSize=Math.max(state.settings.gridSize,32);
  else if(state.players.length>=5)state.settings.gridSize=Math.max(state.settings.gridSize,28);
  state.selectedPowers={};state.selectedPower=null;
  goScreen('powerSelect');renderPowerChoices();
  await sendNetwork({type:'choosePower',settings:state.settings,features:state.features});
}
function renderPowerChoices(){
  const wrap=document.getElementById('powerChoices');if(!wrap)return;
  const mine=state.myId||'single';
  const used=Object.entries(state.selectedPowers||{}).filter(([id])=>id!==mine).map(([,p])=>p);
  wrap.innerHTML='';
  Object.entries(POWERS).forEach(([key,p])=>{
    const chosen=state.selectedPower===key,locked=used.includes(key),card=document.createElement('button');
    card.className=chosen?'primary':'secondary';
    card.style.cssText='width:100%;display:flex;align-items:center;gap:12px;justify-content:flex-start;text-align:right;margin:4px 0;'+(locked?'opacity:.38;':'');
    card.disabled=locked;
    card.innerHTML='<span style="font-size:1.8rem">'+p.emoji+'</span><span style="flex:1"><b>'+p.name+'</b><small style="display:block;color:#ddd;font-size:.72rem">'+p.desc+'</small></span>'+(locked?'<span>🔒 انتخاب شده</span>':chosen?'<span>✓</span>':'');
    card.onclick=()=>{state.selectedPower=key;renderPowerChoices();document.getElementById('confirmPowerBtn').disabled=false;};
    wrap.appendChild(card);
  });
  const count=Object.keys(state.selectedPowers||{}).length,status=document.getElementById('powerSelectionStatus');
  if(status)status.textContent=state.gameMode==='multi'?'قدرت انتخاب‌شده: '+count+' از '+state.players.length+' بازیکن':'قدرتت رو انتخاب کن';
  const btn=document.getElementById('confirmPowerBtn');if(btn)btn.disabled=!state.selectedPower||(state.gameMode==='multi'&&!!state.selectedPowers[mine]);
}
function confirmPowerSelection(){
  if(!state.selectedPower)return;
  if(state.gameMode!=='multi'){state.selectedPowers={single:state.selectedPower};startGame();return;}
  if(state.isHost)acceptPowerPick(state.myId,state.selectedPower);
  else{sendNetwork({type:'powerPick',power:state.selectedPower});document.getElementById('confirmPowerBtn').disabled=true;document.getElementById('powerSelectionStatus').textContent='⏳ منتظر انتخاب بقیه بازیکنان...';}
}
function acceptPowerPick(playerId,power){
  if(!state.isHost||!POWERS[power])return;
  if(state.selectedPowers[playerId])return;
  const duplicate=Object.entries(state.selectedPowers).some(([id,p])=>id!==playerId&&p===power);
  if(duplicate){
    if(playerId===state.myId){state.selectedPower=null;document.getElementById('powerSelectionStatus').textContent='این قدرت قبلاً انتخاب شده؛ یک قدرت دیگر بردار.';renderPowerChoices();}
    else sendNetwork({type:'powerTaken',playerIdTarget:playerId,power});
    return;
  }
  state.selectedPowers[playerId]=power;sendNetwork({type:'powerPicks',picks:state.selectedPowers});renderPowerChoices();
  if(state.players.length>=2&&state.players.every(p=>state.selectedPowers[p.id]))launchPowerGame();
}
function launchPowerGame(){
  if(!state.isHost)return;
  applyBackground(state.settings.bgColor);
  startGame();
  sendNetwork({type:'start',settings:state.settings,features:state.features,powers:state.selectedPowers,items:state.items,portals:state.portals});
  updateDirectoryPresence();
}
function updatePowerUI(){
  const btn=document.getElementById('powerUseBtn'),status=document.getElementById('powerStatus');if(!btn||!status)return;
  const p=POWERS[state.selectedPower];if(!p){btn.disabled=true;btn.textContent='⚡';status.textContent='بدون قدرت';return;}
  const now=Date.now(),active=now<state.powerActiveUntil,cool=Math.max(0,state.powerCooldownUntil-now);
  btn.textContent=p.emoji;btn.disabled=active||cool>0||!state.gameActive;btn.style.opacity=btn.disabled?'.55':'1';
  status.textContent=active?'فعال: '+Math.ceil((state.powerActiveUntil-now)/1000)+' ثانیه':cool>0?'آماده‌سازی: '+Math.ceil(cool/1000)+' ثانیه':p.name+' آماده است';
}
function isPowerActive(name){return !!state.selectedPower&&(!name||state.selectedPower===name)&&Date.now()<state.powerActiveUntil;}
function activatePower(){
  if(state.isSpectator)return;
  const p=POWERS[state.selectedPower],now=Date.now();if(!p||!state.gameActive||now<state.powerCooldownUntil||now<state.powerActiveUntil)return;
  state.powerActiveUntil=now+p.duration;state.powerCooldownUntil=state.powerActiveUntil+p.cooldown;
  if(state.selectedPower==='speed')state.speedBoost=Math.max(state.speedBoost,Math.ceil(p.duration/getCurrentSpeed()));
  if(state.selectedPower==='shield')state.shieldMoves=Math.max(state.shieldMoves,Math.ceil(p.duration/getCurrentSpeed()));
  if(state.selectedPower==='double')state.scoreMultiplierUntil=state.powerActiveUntil;
  if(state.selectedPower==='iceBomb'){
    const caster=state.myId||'single';state.iceUntil=now+p.duration;state.iceCasterId=caster;state.iceRocket={start:now};
    if(state.gameMode==='multi')sendNetwork({type:'iceBlast',casterId:caster,duration:p.duration});
  }
  if(state.selectedPower==='teleport'){
    const h=state.snake[0],step=4;let x=h.x,y=h.y;
    if(state.direction==='RIGHT')x+=step;if(state.direction==='LEFT')x-=step;if(state.direction==='UP')y-=step;if(state.direction==='DOWN')y+=step;
    const g=state.settings.gridSize;
    if(state.settings.wallMode==='wrap'){x=(x%g+g)%g;y=(y%g+g)%g;}else{x=Math.max(0,Math.min(g-1,x));y=Math.max(0,Math.min(g-1,y));}
    if(!state.snake.some((seg,i)=>i>0&&seg.x===x&&seg.y===y)){state.snake.unshift({x,y});state.snake.pop();}
  }
  if(state.selectedPower==='grow'){
    const tail=state.snake[state.snake.length-1];for(let i=0;i<4;i++)state.snake.push({...tail});state.score+=5;updateScoresUI();
  }
  if(state.gameMode==='multi')sendState({type:'state',snake:state.snake,direction:state.direction,score:state.score,active:state.gameActive});
  updatePowerUI();
}
function sendEmote(emoji){
  if(state.isSpectator||!EMOTES.includes(emoji)||!state.gameActive)return;
  state.emote=emoji;state.emoteUntil=Date.now()+2200;
  if(state.gameMode==='multi')sendNetwork({type:'emote',emoji});
}
function drawHeadEmote(snake,emoji,until){
  if(!snake||!snake.length||!emoji||Date.now()>until)return;
  const cs=state.cellSize,ctx=state.ctx,head=snake[0],x=head.x*cs+cs/2,y=head.y*cs-cs*.25,pulse=1+Math.sin(Date.now()/110)*.12;
  ctx.save();ctx.font=Math.floor(cs*.85*pulse)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=5;ctx.fillText(emoji,x,y);ctx.restore();
}
function moveBots(){
  if(state.gameMode==='multi'&&!state.isHost)return;
  for(const bot of state.bots){
    if(!bot.active||!bot.snake||!bot.snake.length)continue;
    const head=bot.snake[0],targets=state.items.filter(it=>it.type&&it.type.type==='good');
    const target=targets.sort((a,b)=>(Math.abs(a.x-head.x)+Math.abs(a.y-head.y))-(Math.abs(b.x-head.x)+Math.abs(b.y-head.y)))[0];
    const opts=[{d:'UP',x:0,y:-1},{d:'DOWN',x:0,y:1},{d:'LEFT',x:-1,y:0},{d:'RIGHT',x:1,y:0}].filter(o=>!((bot.direction==='UP'&&o.d==='DOWN')||(bot.direction==='DOWN'&&o.d==='UP')||(bot.direction==='LEFT'&&o.d==='RIGHT')||(bot.direction==='RIGHT'&&o.d==='LEFT')));
    opts.sort((a,b)=>{const da=target?Math.abs(head.x+a.x-target.x)+Math.abs(head.y+a.y-target.y):Math.random();const db=target?Math.abs(head.x+b.x-target.x)+Math.abs(head.y+b.y-target.y):Math.random();return da-db;});
    const chosen=opts.find(o=>{let x=head.x+o.x,y=head.y+o.y,g=state.settings.gridSize;if(state.settings.wallMode==='wrap'){x=(x+g)%g;y=(y+g)%g;}return x>=0&&y>=0&&x<g&&y<g&&!bot.snake.some(seg=>seg.x===x&&seg.y===y);});
    if(!chosen)continue;
    bot.direction=chosen.d;let nx=head.x+chosen.x,ny=head.y+chosen.y,g=state.settings.gridSize;
    if(state.settings.wallMode==='wrap'){nx=(nx+g)%g;ny=(ny+g)%g;}
    if(nx<0||ny<0||nx>=g||ny>=g){bot.active=false;continue;}
    bot.snake.unshift({x:nx,y:ny});
    const item=state.items.find(it=>it.x===nx&&it.y===ny);
    if(item&&item.type&&item.type.type==='good'){bot.score+=item.points||1;state.items=state.items.filter(it=>it.id!==item.id);if(bot.snake.length>(state.settings.growthMode==='limited'?42:120))bot.snake.pop();if(state.gameMode==='single'||state.isHost)refillItems();}
    else bot.snake.pop();
  }
}
function maybeGrowMap(){
  if(state.gameMode==='multi'&&!state.isHost)return;
  const lengths=[state.snake.length,...state.remotePlayers.filter(p=>p.active).map(p=>(p.snake||[]).length),...state.bots.map(b=>b.snake.length)];
  const longest=Math.max(0,...lengths),current=state.settings.gridSize;
  const target=Math.min(64,Math.ceil((longest/.52)/4)*4);
  if(state.settings.growthMode!=='expand')return;
  if(longest>=Math.floor(current*.52)&&target>current){
    state.settings.gridSize=Math.max(current+4,target);updateCanvasSize();
    if(state.gameMode==='multi')sendState({type:'world',gridSize:state.settings.gridSize});
  }
}
function applyPowerMagnet(){
  const head=state.snake[0];if(!head)return;
  for(const it of state.items){if(!it.type||it.type.type!=='good')continue;const dx=head.x-it.x,dy=head.y-it.y;if(Math.abs(dx)+Math.abs(dy)<=5){it.x+=Math.sign(dx);it.y+=Math.sign(dy);}}
}


function leaveLobby(){cleanupNetwork();goScreen('multiMenu');}
async function joinRoom(roomCode){
  const code=String(roomCode||'').trim().normalize('NFC').replace(/\s+/g,' ').slice(0,40);
  if(!code){setStatus('joinStatus','❌ نام اتاق را وارد کن','err');return;}
  state.roomCode=code;state.isHost=false;state.isSpectator=false;state.gameMode='multi';state.myColor=state.myColor||COLORS[(Math.floor(Math.random()*7)+1)%COLORS.length];state.myId='p-'+crypto.randomUUID();
  setStatus('publicRoomStatus','⏳ در حال ورود به اتاق '+code+'...','wait');
  try{
    await ensureDirectory();
    roomChannel=sb().channel('snake-room:'+encodeURIComponent(code),{config:{presence:{key:state.myId},broadcast:{self:false}}});bindRoomChannel();await subscribeChannel(roomChannel);
    let current=roomPlayers();
    for(let attempt=0;attempt<35 && !current.some(p=>p.isHost);attempt++){await new Promise(resolve=>setTimeout(resolve,200));current=roomPlayers();}
    if(!current.some(p=>p.isHost)){await sb().removeChannel(roomChannel);roomChannel=null;throw new Error('اتاقی با این کد پیدا نشد یا میزبان خارج شده است.');}
    if(current.length>=MAX_PLAYERS){await sb().removeChannel(roomChannel);roomChannel=null;throw new Error('ظرفیت اتاق تکمیل است (۸ بازیکن).');}
    await updateMyPresence();state.players=roomPlayers();
    setStatus('publicRoomStatus','✅ وارد اتاق شدی!','ok');
    enterLobby();
    await sendNetwork({type:'requestLobby'});
  }catch(e){setStatus('publicRoomStatus','❌ '+e.message,'err');}
  finally{}
}

// ============ CANVAS SIZE ============
