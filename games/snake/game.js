
// ============ CONSTANTS ============
const COLORS = ['#4caf50', '#ff5722', '#2196f3', '#e91e63', '#ffc107', '#9c27b0', '#00bcd4', '#ff9800'];

const ITEM_TYPES = [
  { name: 'سیب', color: '#ff4444', points: 1, weight: 14, emoji: '🍎', type: 'good' },
  { name: 'پرتقال', color: '#ff9800', points: 2, weight: 14, emoji: '🍊', type: 'good' },
  { name: 'موز', color: '#ffeb3b', points: 3, weight: 12, emoji: '🍌', type: 'good' },
  { name: 'هندوانه', color: '#4caf50', points: 4, weight: 10, emoji: '🍉', type: 'good' },
  { name: 'توت‌فرنگی', color: '#e91e63', points: 5, weight: 8, emoji: '🍓', type: 'good' },
  { name: 'انگور', color: '#9c27b0', points: 3, weight: 10, emoji: '🍇', type: 'good' },
  { name: 'بمب', color: '#222', points: null, weight: 14, emoji: '💣', type: 'bomb', requires: 'bombs' },
  { name: 'میوه سرعت', color: '#2196f3', points: 2, weight: 10, emoji: '⚡', type: 'speed', requires: 'speedFruit' },
  { name: 'سیب طلایی', color: '#ffd700', points: 10, weight: 5, emoji: '⭐', type: 'good', requires: 'goldenApple' },
  { name: 'میوه رنگین‌کمان', color: '#ff00ff', points: 15, weight: 3, emoji: '🌈', type: 'good', requires: 'rainbowFruit' },
];

const FEATURES = {
  bombs:        { title: '💣 بمب‌ها', desc: 'بمب‌های سیاه روی نقشه ظاهر می‌شن و امتیاز منفی تصادفی (۳ تا ۱۲) می‌دن', default: true },
  fastFruits:   { title: '⚡ میوه‌های سریع', desc: 'بعضی میوه‌ها فقط چند ثانیه هستن و باید سریع خورده بشن', default: true },
  goldenApple:  { title: '🌟 سیب طلایی', desc: 'به‌ندرت یک ستاره طلایی ظاهر می‌شه که ۱۰ امتیاز داره', default: true },
  magnet:       { title: '🧲 آهنربای میوه', desc: 'میوه‌های نزدیک (تا ۳ خونه) به سمت سر مار جذب می‌شن', default: true },
  chain:        { title: '🔗 امتیاز زنجیره‌ای', desc: 'اگه پشت سر هم میوه بخوری، امتیازت ضربدر می‌شه (تا ۳.۵ برابر)', default: true },
  speedFruit:   { title: '💨 میوه سرعت', desc: 'میوه آبی مار را برای ۱۵ حرکت سریع‌تر می‌کنه', default: true },
  portal:       { title: '🌀 پورتال', desc: 'دو پورتال روی نقشه که مار را از یکی به دیگری تلپورت می‌کنن', default: false },
  rainbowFruit: { title: '🌈 میوه رنگین‌کمان', desc: 'میوه‌ای نادر و رنگارنگ که ۱۵ امتیاز می‌ده', default: true },
  bigStart:     { title: '🐍 شروع بزرگتر', desc: 'مار از ابتدا با طول بیشتر شروع می‌کنه (۸ بخش)', default: false },
};

const POWERS = {
  invisible: { name:'نامرئی‌شدن', emoji:'👻', duration:5000, cooldown:22000, desc:'۵ ثانیه از دید بقیه پنهان می‌شی.' },
  bite: { name:'گاز گرفتن', emoji:'🦷', duration:4500, cooldown:18000, desc:'با برخورد به بدن حریف، بخشی از مارش کوتاه می‌شه و امتیاز می‌گیری.' },
  speed: { name:'سرعت انفجاری', emoji:'⚡', duration:5000, cooldown:20000, desc:'برای چند ثانیه سریع‌تر حرکت می‌کنی.' },
  magnet: { name:'جذب میوه‌های مثبت', emoji:'🧲', duration:6500, cooldown:24000, desc:'میوه‌های مثبت اطرافت به سمت سرت کشیده می‌شن.' },
  shield: { name:'سپر آبی', emoji:'🛡️', duration:5000, cooldown:23000, desc:'مثل سپر آبی داخل بازی، برای چند ثانیه از برخوردها محافظت می‌شی و رنگ مارت آبی می‌شه.' },
  double: { name:'امتیاز دوبرابر', emoji:'💎', duration:6500, cooldown:25000, desc:'برای چند ثانیه امتیاز میوه‌ها دو برابر می‌شه.' },
  teleport: { name:'تلپورت', emoji:'🌀', duration:1200, cooldown:26000, desc:'یک جهش سریع به جلو انجام می‌دی.' },
  grow: { name:'رشد ناگهانی', emoji:'🌱', duration:1200, cooldown:28000, desc:'چهار بخش به طول مارت اضافه می‌شه.' },
  iceBomb: { name:'بمب یخی', emoji:'🚀', duration:4500, cooldown:32000, desc:'موشک به مرکز مپ می‌خوره و همه به‌جز تو برای چند ثانیه یخ می‌زنن.' }
};
const EMOTES = ['😂','😎','😍','😡','👑','💀','🤡','🔥'];


// ============ STATE ============
const state = {
  screen: 'mainMenu',
  gameMode: 'single',
  setupTarget: 'single',
  isHost: false,
  isSpectator: false,
  roomCode: '',
  myName: 'بازیکن',
  myColor: '#4caf50',
  settings: {
    speed: 200, wallMode: 'die', selfCollision: 'die',
    gridSize: 20, displayMode: 'square',
    mapDark: '#2c5a2a', mapLight: '#3e7d3a', bgColor: '#0a1f0a',
    timer: 3, collisionMode: 'pass', bots: 0, growthMode: 'expand',
  },
  features: {
    bombs: true, fastFruits: true, goldenApple: true,
    magnet: true, chain: true, speedFruit: true,
    portal: false, rainbowFruit: true, bigStart: false,
  },
  snake: [], direction: 'RIGHT', nextDirection: 'RIGHT',
  score: 0, items: [], portals: [], gameActive: false, gameEnded: false,
  remainingSeconds: 0, gameLoop: null, timerInterval: null,
  shieldMoves: 0, chainCount: 0, chainTimer: 0, speedBoost: 0, tick: 0,
  selectedPower: null, selectedPowers: {}, powerActiveUntil: 0, powerCooldownUntil: 0,
  powerActive: false, scoreMultiplierUntil: 0, iceUntil: 0, iceCasterId: null, iceRocket: null, lastBiteAt: 0, emote: '', emoteUntil: 0, bots: [],
  remote: { snake: [], score: 0, active: true, name: '', color: '#ff5722', direction: 'LEFT' },
  players: [], remotePlayers: [], myId: null, renderFrame: null,
  peer: null, conn: null, connections: [],
  canvas: null, ctx: null, cellSize: 0,
};

// ============ HELPERS ============
function adjustColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  let r = (num >> 16) & 0xff, g = (num >> 8) & 0xff, b = num & 0xff;
  r = Math.max(0, Math.min(255, Math.round(r + amount * 255)));
  g = Math.max(0, Math.min(255, Math.round(g + amount * 255)));
  b = Math.max(0, Math.min(255, Math.round(b + amount * 255)));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function applyBackground(bgColor) {
  document.body.style.background = `radial-gradient(circle at 30% 10%, ${adjustColor(bgColor, 0.15)}, ${bgColor})`;
}

function savePlayerName() {
  const name = document.getElementById('playerNameInput').value.trim();
  if (!name) { document.getElementById('playerNameInput').focus(); return; }
  state.myName = name.slice(0, 24);
  try{localStorage.setItem('snakePlayerName',state.myName);}catch(e){}
  ensureGlobalChannel().catch(e=>console.warn('Global presence unavailable:',e));
  goScreen('gameLibrary');
}

function showSnakeGameEntry() {
  let savedName = state.myName || '';
  try { savedName = savedName || localStorage.getItem('snakePlayerName') || ''; } catch(e) {}
  if (savedName.trim()) {
    state.myName = savedName.trim().slice(0, 24);
    goScreen('gameModeSelect');
  } else {
    document.getElementById('snakePlayerNameInput').value = '';
    goScreen('snakeNameSetup');
  }
}

let snakeOverlay = null;
async function openSnakeGame() {
  if (snakeOverlay) { snakeOverlay.style.display = 'block'; return; }
  snakeOverlay = document.createElement('div');
  snakeOverlay.id = 'mazzySnakeOverlay';
  snakeOverlay.style.cssText = 'position:fixed;inset:0;z-index:99998;background:#0a1f0a;';
  const frame = document.createElement('iframe');
  frame.title = 'بازی مار مازی';
  frame.allow = 'fullscreen';
  frame.style.cssText = 'width:100%;height:100%;border:0;display:block;background:#0a1f0a;';
  snakeOverlay.appendChild(frame);
  document.body.appendChild(snakeOverlay);

  const close = () => {
    if (snakeOverlay) { snakeOverlay.remove(); snakeOverlay = null; }
  };
  window.addEventListener('message', function onSnakeMessage(e) {
    if (e.data === 'mazzy-back') {
      close();
      window.removeEventListener('message', onSnakeMessage);
    }
  });

  const playerName = state.myName || localStorage.getItem('snakePlayerName') || '';
  frame.srcdoc = '<div style="font:16px sans-serif;color:white;background:#0a1f0a;padding:24px;direction:rtl">در حال بارگذاری بازی مار…</div>';
  try {
    const response = await fetch('https://xrbokjkknorzxlgklgod.supabase.co/functions/v1/game-html?game=snake&v=0.0.28', {cache:'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    let html = await response.text();
    if (!html.trim().toLowerCase().includes('<html')) throw new Error('پاسخ سرور HTML معتبر نیست.');
    const handoff = '<script>try{localStorage.setItem("snakePlayerName",' + JSON.stringify(playerName) + ')}catch(e){}<\/script>';
    html = html.replace(/<head([^>]*)>/i, '<head$1>' + handoff);
    const boot = '<script>(function(){const original=window.goScreen;window.goScreen=function(name){if(name==="gameLibrary"&&window.parent!==window){window.parent.postMessage("mazzy-back","*");return;}return original.apply(this,arguments);};setTimeout(function(){if(typeof showSnakeGameEntry==="function")showSnakeGameEntry();},0);})();<\/script>';
    html = html.replace(/<\/body>/i, boot + '</body>');
    frame.srcdoc = html;
  } catch (error) {
    frame.srcdoc = '<div style="font:16px sans-serif;color:#fff;background:#0a1f0a;padding:24px;direction:rtl">بارگذاری بازی مار ناموفق بود. اتصال اینترنت را بررسی و دوباره تلاش کنید.<br><small style="opacity:.7">' + String(error.message || error) + '</small></div>';
  }
}

function saveSnakePlayerName() {
  const input = document.getElementById('snakePlayerNameInput');
  const name = input.value.trim();
  if (!name) { input.focus(); return; }
  state.myName = name.slice(0, 24);
  try { localStorage.setItem('snakePlayerName', state.myName); } catch(e) {}
  ensureGlobalChannel().catch(e => console.warn('Global presence unavailable:', e));
  goScreen('gameModeSelect');
}

function goScreen(name) {
  if (roomsRefreshTimer) { clearInterval(roomsRefreshTimer); roomsRefreshTimer = null; }
  if(name==='multiMenu') { setTimeout(refreshPublicRooms,50); roomsRefreshTimer = setInterval(() => { if(state.screen==='multiMenu') refreshPublicRooms(); }, 1500); }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(name);
  if (el) el.classList.add('active');
  state.screen = name;
  if (window.__mazzyMaintenanceReady) { maintenanceTrack(); maintenanceCheck(); }
  const chatButton=document.getElementById('globalChatButton');
  if(chatButton)chatButton.style.display=name==='nameSetup'?'none':'';
  if (name !== 'gameScreen') {
    document.body.classList.remove('fullscreen-game');
    tryExitFullscreen();
  }
}

function tryRequestFullscreen() {
  try {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
    else if (el.msRequestFullscreen) el.msRequestFullscreen();
  } catch (e) {}
}

function tryExitFullscreen() {
  try {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
    else if (document.mozFullScreenElement) document.mozCancelFullScreen();
    else if (document.msFullscreenElement) document.msExitFullscreen();
  } catch (e) {}
}

['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange'].forEach(evt => {
  document.addEventListener(evt, () => {
    if (state.screen === 'gameScreen' && state.canvas) {
      setTimeout(() => {
        updateCanvasSize();
        drawGame();
      }, 250);
    }
  });
});

function setStatus(id, text, cls) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = 'status-badge ' + cls;
}

function populateColorPicker(containerId, defaultColor) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  COLORS.forEach(c => {
    const div = document.createElement('div');
    div.className = 'color-option';
    div.style.background = c;
    div.dataset.color = c;
    if (c === defaultColor) div.classList.add('selected');
    div.onclick = () => {
      container.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
      div.classList.add('selected');
      if (containerId === 'lobbyColors') {
        state.myColor = c;
        document.getElementById('lobbyCustomColor').value = c;
        if (roomChannel) { updateMyPresence(); if (state.isHost) broadcastLobby(); }
      } else if (containerId === 'singleColors') {
        document.getElementById('singleCustomSnake').value = c;
      }
    };
    container.appendChild(div);
  });
}

// ============ INIT ============
document.addEventListener('mazzy:snake-ready', () => {
  document.getElementById('playerNameInput').value = state.myName === 'بازیکن' ? '' : state.myName;
  populateColorPicker('singleColors', '#4caf50');
  populateColorPicker('lobbyColors', '#4caf50');
  renderFeaturesList();
  state.canvas = document.getElementById('gameCanvas');
  state.ctx = state.canvas.getContext('2d');

  document.getElementById('singleCustomSnake').oninput = (e) => {
    document.querySelectorAll('#singleColors .color-option').forEach(o => o.classList.remove('selected'));
  };
  document.getElementById('lobbyCustomColor').oninput = (e) => {
    document.querySelectorAll('#lobbyColors .color-option').forEach(o => o.classList.remove('selected'));
    state.myColor = e.target.value;
    if (state.isHost) {
      updateMyPresence(); broadcastLobby();
    } else if (roomChannel) {
      state.myColor = e.target.value; updateMyPresence();
    }
  };

  const canvas = state.canvas;
  let touchStart = null;
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    touchStart = { x: t.clientX - rect.left, y: t.clientY - rect.top };
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!touchStart) return;
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    const cx = t.clientX - rect.left, cy = t.clientY - rect.top;
    const dx = cx - touchStart.x, dy = cy - touchStart.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    const d = state.direction;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && d !== 'LEFT') state.nextDirection = 'RIGHT';
      else if (dx < 0 && d !== 'RIGHT') state.nextDirection = 'LEFT';
    } else {
      if (dy > 0 && d !== 'UP') state.nextDirection = 'DOWN';
      else if (dy < 0 && d !== 'DOWN') state.nextDirection = 'UP';
    }
    touchStart = { x: cx, y: cy };
  }, { passive: false });
  canvas.addEventListener('touchend', () => { touchStart = null; });

  window.addEventListener('resize', () => {
    if (state.screen === 'gameScreen' && state.canvas) {
      updateCanvasSize();
      drawGame();
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (state.screen !== 'gameScreen' || !state.gameActive) return;
  const d = state.direction;
  switch (e.key) {
    case 'ArrowUp': case 'w': case 'W':
      if (d !== 'DOWN') state.nextDirection = 'UP'; e.preventDefault(); break;
    case 'ArrowDown': case 's': case 'S':
      if (d !== 'UP') state.nextDirection = 'DOWN'; e.preventDefault(); break;
    case 'ArrowLeft': case 'a': case 'A':
      if (d !== 'RIGHT') state.nextDirection = 'LEFT'; e.preventDefault(); break;
    case 'ArrowRight': case 'd': case 'D':
      if (d !== 'LEFT') state.nextDirection = 'RIGHT'; e.preventDefault(); break;
  }
});

// ============ FEATURES MODAL ============
function renderFeaturesList() {
  const list = document.getElementById('featuresList');
  list.innerHTML = '';
  Object.entries(FEATURES).forEach(([key, f]) => {
    const div = document.createElement('div');
    div.className = 'feature-item';
    div.innerHTML = `
      <input type="checkbox" id="feat_${key}" ${state.features[key] ? 'checked' : ''}>
      <div class="info">
        <div class="title">${f.title}</div>
        <div class="desc">${f.desc}</div>
      </div>`;
    div.querySelector('input').onchange = (e) => {
      state.features[key] = e.target.checked;
      if (state.isHost && roomChannel) sendNetwork({ type: 'features', features: state.features });
    };
    list.appendChild(div);
  });
}
function openSettings() {
  renderFeaturesList();
  document.getElementById('settingsModal').classList.add('active');
  const isClientMulti = state.gameMode === 'multi' && !state.isHost && !!roomChannel;
  const lockMsg = document.getElementById('clientLockMsg');
  if (isClientMulti) {
    lockMsg.classList.remove('hidden');
    document.querySelectorAll('#featuresList input').forEach(i => i.disabled = true);
  } else {
    lockMsg.classList.add('hidden');
    document.querySelectorAll('#featuresList input').forEach(i => i.disabled = false);
  }
}
function closeSettings() { document.getElementById('settingsModal').classList.remove('active'); }
function openProfilePanel(){document.getElementById('profileModal').classList.add('active');updateGlobalStatsUI();sendGlobalPing();}
function closeProfilePanel(){document.getElementById('profileModal').classList.remove('active');}
function renamePlayer(){
  const next=prompt('نام جدیدت را وارد کن:',state.myName);
  if(next===null)return;
  const clean=next.trim().slice(0,24);
  if(!clean){alert('نام نمی‌تواند خالی باشد.');return;}
  state.myName=clean;
  try{localStorage.setItem('snakePlayerName',clean);}catch(e){}
  if(globalChannel)maintenanceTrack();
  if(roomChannel)updateMyPresence();
  updateGlobalStatsUI();
}
let globalChannel=null,globalUserId=null,globalJoinedAt=Date.now(),globalPingTimer=null,globalPingValue=null,globalPingStarted=0,globalPingTimeout=null,globalOnlineCount=0,chatReturnScreen='gameLibrary';
async function sendGlobalPing(){
  const label=document.getElementById('profilePing');
  if(!globalChannel){if(label)label.textContent='پینگ: در حال اتصال...';return;}
  if(globalPingValue)return;
  globalOnlineCount=Object.values(globalChannel.presenceState()).flat().length;
  if(globalOnlineCount<2){if(label)label.textContent='پینگ: منتظر کاربر دیگر';return;}
  globalPingValue=crypto.randomUUID();globalPingStarted=performance.now();
  const pingId=globalPingValue;
  if(label)label.textContent='پینگ: در حال اندازه‌گیری...';
  try{
    await globalChannel.send({type:'broadcast',event:'latency',payload:{kind:'ping',from:globalUserId,pingId}});
    globalPingTimeout=setTimeout(()=>{
      if(globalPingValue===pingId){globalPingValue=null;if(label)label.textContent='پینگ: پاسخ دریافت نشد';}
    },2500);
  }catch(e){globalPingValue=null;if(label)label.textContent='پینگ: خطای اتصال';}
}
async function ensureGlobalChannel(){
  if(globalChannel){await maintenanceTrack();return;}
  globalUserId='maz-'+crypto.randomUUID();
  globalChannel=sb().channel('mazzy-global-users',{config:{presence:{key:globalUserId},broadcast:{self:false}}});
  globalChannel.on('presence',{event:'sync'},()=>{globalOnlineCount=Object.values(globalChannel.presenceState()).flat().length;updateGlobalStatsUI();maintenanceRenderPlayers();});
  globalChannel.on('broadcast',{event:'chat'},({payload})=>appendChatMessage(payload));
  globalChannel.on('broadcast',{event:'latency'},async({payload})=>{
    if(payload?.kind==='ping'&&payload.from!==globalUserId){
      try{await globalChannel.send({type:'broadcast',event:'latency',payload:{kind:'pong',to:payload.from,pingId:payload.pingId}});}catch(e){console.warn('Ping reply failed:',e);}
    }else if(payload?.kind==='pong'&&payload.to===globalUserId&&payload.pingId===globalPingValue){
      globalPingValue=null;if(globalPingTimeout)clearTimeout(globalPingTimeout);
      const label=document.getElementById('profilePing');
      if(label)label.textContent='پینگ: '+Math.max(0,Math.round(performance.now()-globalPingStarted))+' ms';
    }
  });
  await subscribeChannel(globalChannel);
  await globalChannel.track({id:globalUserId,name:state.myName&&state.myName!=='بازیکن'?state.myName:'بازدیدکننده',joinedAt:globalJoinedAt,active:maintenanceIsPlaying(),screen:state.screen||'unknown',updatedAt:Date.now()});
  globalOnlineCount=Object.values(globalChannel.presenceState()).flat().length;updateGlobalStatsUI();
  await new Promise(resolve=>setTimeout(resolve,300));
  sendGlobalPing();
  globalPingTimer=setInterval(sendGlobalPing,7000);
}
function updateGlobalStatsUI(){
  const label='کاربران آنلاین: '+globalOnlineCount;
  const p=document.getElementById('profileOnline'),c=document.getElementById('chatOnlineCount');
  if(p)p.textContent=label;if(c)c.textContent=label;
}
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
function updateCanvasSize() {
  const canvas=state.canvas,dpr=Math.min(window.devicePixelRatio||1,2);
  const vw=window.innerWidth,vh=window.visualViewport?window.visualViewport.height:window.innerHeight;
  let cssW,cssH;
  if(state.settings.displayMode==='fullscreen'){
    document.body.classList.add('fullscreen-game');
    cssW=Math.max(220,vw-16);cssH=Math.max(180,vh-160);
  }else{
    document.body.classList.remove('fullscreen-game');
    const base=Math.max(240,Math.min(vw-30,vh-260,400));cssW=base;cssH=base;
  }
  canvas.style.width=cssW+'px';canvas.style.height=cssH+'px';
  canvas.width=Math.floor(cssW*dpr);canvas.height=Math.floor(cssH*dpr);
  state.cellSize=Math.min(canvas.width,canvas.height)/20;
}

// ============ GAME LOGIC ============
function startGame() {
  resetGameData();
  goScreen('gameScreen');
  updateCanvasSize();
  updateScoresUI();
  const profile=document.getElementById('gamePlayerName');if(profile)profile.textContent=state.myName;
  startTimer(state.settings.timer);
  if (state.settings.displayMode === 'fullscreen') {
    tryRequestFullscreen();
    setTimeout(() => { updateCanvasSize(); drawGame(); }, 350);
  }
  startGameRenderer();
  gameTick();
}

function resetGameData() {
  const g = state.settings.gridSize;
  const mid = Math.floor(g / 2);
  let startLen = state.features.bigStart ? 8 : 4;
  startLen = Math.max(1, Math.min(startLen, Math.floor(g / 2) - 1));
  let head={x:mid,y:mid}, initialDirection='RIGHT';
  if(state.gameMode==='multi'){
    const slot=Math.max(0,state.players.findIndex(p=>p.id===state.myId))%8;
    const starts=[{x:2,y:mid,d:'RIGHT'},{x:g-3,y:mid,d:'LEFT'},{x:mid,y:2,d:'DOWN'},{x:mid,y:g-3,d:'UP'},{x:2,y:2,d:'RIGHT'},{x:g-3,y:2,d:'LEFT'},{x:2,y:g-3,d:'RIGHT'},{x:g-3,y:g-3,d:'LEFT'}];
    const sp=starts[slot];head={x:Math.max(0,Math.min(g-1,sp.x)),y:Math.max(0,Math.min(g-1,sp.y))};initialDirection=sp.d;
  }
  state.snake=[];
  for(let i=0;i<startLen;i++){
    const dx=initialDirection==='RIGHT'?-1:initialDirection==='LEFT'?1:0;
    const dy=initialDirection==='DOWN'?-1:initialDirection==='UP'?1:0;
    state.snake.push({x:Math.max(0,Math.min(g-1,head.x+dx*i)),y:Math.max(0,Math.min(g-1,head.y+dy*i))});
  }
  state.direction=initialDirection;
  state.nextDirection=initialDirection;
  state.score = 0;
  state.gameActive = true;
  state.gameEnded = false;
  state.items = [];
  state.powerActiveUntil=0;state.powerCooldownUntil=0;state.powerActive=false;state.iceUntil=0;state.iceCasterId=null;state.iceRocket=null;state.scoreMultiplierUntil=0;state.lastBiteAt=0;state.emote='';state.emoteUntil=0;
  state.shieldMoves = 0;
  state.chainCount = 0;
  state.chainTimer = 0;
  state.speedBoost = 0;
  state.tick = 0;

  if (state.features.portal) {
    state.portals = [
      { x: Math.floor(g * 0.15), y: Math.floor(g * 0.15) },
      { x: Math.floor(g * 0.85), y: Math.floor(g * 0.85) },
    ];
  } else {
    state.portals = [];
  }

  for (let i = 0; i < 6; i++) { const it = generateItem(); if (it) state.items.push(it); }

  state.bots=[];
  const botCount=Math.max(0,Math.min(5,parseInt(state.settings.bots)||0));
  for(let bi=0;bi<botCount;bi++){
    const bx=Math.max(2,Math.min(g-3,mid+(bi%3-1)*3)),by=Math.max(2,Math.min(g-3,mid+(Math.floor(bi/3)-1)*3));
    state.bots.push({id:'bot-'+bi,name:'ربات '+(bi+1),color:COLORS[(bi+2)%COLORS.length],snake:[{x:bx,y:by},{x:Math.max(0,bx-1),y:by},{x:Math.max(0,bx-2),y:by}],direction:'RIGHT',score:0,active:true,isBot:true});
  }
  if(state.gameMode==='multi'){state.remotePlayers=state.isHost?state.bots.slice():[];state.remote={snake:[],score:0,active:true,name:'',color:'#ff5722',direction:'LEFT'};}
  else state.remotePlayers=state.bots.slice();
}

function getItemType() {
  let types = ITEM_TYPES.filter(t => !t.requires || state.features[t.requires]);
  const totalWeight = types.reduce((s, t) => s + t.weight, 0);
  let rand = Math.random() * totalWeight, accum = 0;
  for (const t of types) { accum += t.weight; if (rand <= accum) return { ...t }; }
  return { ...types[0] };
}

function isPositionEmpty(x, y) {
  for (const s of state.snake) if (s.x === x && s.y === y) return false;
  for (const it of state.items) if (it.x === x && it.y === y) return false;
  for (const p of state.portals) if (p.x === x && p.y === y) return false;
  if (state.gameMode === 'multi') for (const rp of state.remotePlayers) for (const s of (rp.snake||[])) if (s.x === x && s.y === y) return false;
  return true;
}

function generateItem() {
  const g = state.settings.gridSize;
  const empty = [];
  for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) if (isPositionEmpty(i, j)) empty.push({ x: i, y: j });
  if (empty.length === 0) return null;
  const pos = empty[Math.floor(Math.random() * empty.length)];
  const type = getItemType();
  let life;
  if (type.type === 'bomb') life = 120;
  else if (state.features.fastFruits && Math.random() < 0.3) life = 50;
  else life = 100;
  return { id: crypto.randomUUID(), x: pos.x, y: pos.y, type, life, emoji: type.emoji, color: type.color, points: type.points };
}

function refillItems() {
  const target = 5 + Math.floor(Math.random() * 3);
  while (state.items.length < target && state.items.length < 10) {
    const it = generateItem();
    if (it) state.items.push(it); else break;
  }
}

function updateItemsLife() {
  if (state.gameMode === 'multi' && !state.isHost) return;
  for (let i = 0; i < state.items.length; i++) {
    state.items[i].life--;
    if (state.items[i].life <= 0) { state.items.splice(i, 1); i--; }
  }
  refillItems();
}

function applyMagnet() {
  if (!state.features.magnet && !isPowerActive('magnet')) return;
  const head = state.snake[0];
  if (!head) return;
  const range = 3;
  for (const it of state.items) {
    if (it.type.type === 'bomb') continue;
    const dx = it.x - head.x;
    const dy = it.y - head.y;
    const dist = Math.abs(dx) + Math.abs(dy);
    if (dist <= range && dist > 1) {
      let nx = it.x, ny = it.y;
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx !== 0) nx += dx > 0 ? -1 : 1;
        else if (dy !== 0) ny += dy > 0 ? -1 : 1;
      } else {
        if (dy !== 0) ny += dy > 0 ? -1 : 1;
        else if (dx !== 0) nx += dx > 0 ? -1 : 1;
      }
      if (nx >= 0 && ny >= 0 && nx < state.settings.gridSize && ny < state.settings.gridSize && isPositionEmpty(nx, ny)) {
        it.x = nx; it.y = ny;
      }
    }
  }
}

function eatItem(headX, headY) {
  for (let i = 0; i < state.items.length; i++) {
    const it = state.items[i];
    if (it.x === headX && it.y === headY) {
      if (it.type.type === 'bomb') {
        const dmg = Math.floor(Math.random() * 10) + 3;
        state.score = Math.max(0, state.score - dmg);
        if (state.snake.length > 3) state.snake = state.snake.slice(0, Math.max(3, state.snake.length - 2));
      } else if (it.type.type === 'shield') {
        state.shieldMoves = 15;
        state.score += it.type.points;
      } else if (it.type.type === 'speed') {
        state.speedBoost = 15;
        state.score += it.type.points;
      } else {
        let pts = it.type.points;
        if (state.features.chain) {
          if (state.chainTimer > 0) state.chainCount++;
          else state.chainCount = 1;
          state.chainTimer = 35;
          const mult = 1 + Math.min(state.chainCount - 1, 6) * 0.5;
          pts = Math.round(pts * mult);
        }
        if(Date.now()<state.scoreMultiplierUntil)pts*=2;
        state.score += pts;
      }
      updateScoresUI();
      const eatenId=it.id;
      state.items.splice(i, 1);
      if (state.gameMode !== 'multi' || state.isHost) refillItems();
      else sendNetwork({type:'eat',itemId:eatenId});
      return true;
    }
  }
  return false;
}

function moveSnake() {
  if (!state.gameActive) return;
  state.direction = state.nextDirection;
  const newHead = { ...state.snake[0] };
  switch (state.direction) {
    case 'RIGHT': newHead.x++; break;
    case 'LEFT': newHead.x--; break;
    case 'UP': newHead.y--; break;
    case 'DOWN': newHead.y++; break;
  }
  const g = state.settings.gridSize;
  const hasShield = state.shieldMoves > 0;

  if (state.features.portal && state.portals.length === 2) {
    const pi = state.portals.findIndex(p => p.x === newHead.x && p.y === newHead.y);
    if (pi >= 0) {
      const other = state.portals[1 - pi];
      newHead.x = other.x; newHead.y = other.y;
    }
  }

  if (state.settings.wallMode === 'wrap' || hasShield) {
    if (newHead.x < 0) newHead.x = g - 1;
    if (newHead.x >= g) newHead.x = 0;
    if (newHead.y < 0) newHead.y = g - 1;
    if (newHead.y >= g) newHead.y = 0;
  } else {
    if (newHead.x < 0 || newHead.x >= g || newHead.y < 0 || newHead.y >= g) {
      state.gameActive = false; endGame('💥 به دیوار خوردی!'); return;
    }
  }

  if (state.settings.selfCollision === 'die' && !hasShield) {
    for (let i = 0; i < state.snake.length; i++) {
      if (state.snake[i].x === newHead.x && state.snake[i].y === newHead.y) {
        state.gameActive = false; endGame('💀 به خودت خوردی!'); return;
      }
    }
  }

  if(!hasShield){
    for(const rp of state.remotePlayers){
      if(!rp.active||rp.invisible||rp.shieldActive)continue;
      const hitIndex=(rp.snake||[]).findIndex(seg=>seg.x===newHead.x&&seg.y===newHead.y);
      if(hitIndex>=1&&isPowerActive('bite')&&Date.now()-state.lastBiteAt>700){
        state.lastBiteAt=Date.now();state.score+=5;rp.snake=rp.snake.slice(0,Math.max(3,hitIndex));
        const bite={type:'bite',victimId:rp.id,cutAt:hitIndex,attackerId:state.myId,attackerScore:state.score};
        if(state.gameMode==='multi'){if(state.isHost)sendNetwork(bite);else sendNetwork({type:'biteRequest',...bite});}
        updateScoresUI();break;
      }
    }
  }

  const ate = eatItem(newHead.x, newHead.y);
  state.snake.unshift(newHead);
  if (!ate || state.snake.length>(state.settings.growthMode==='limited'?42:120)) state.snake.pop();

  if (state.shieldMoves > 0) state.shieldMoves--;
  if (state.speedBoost > 0) state.speedBoost--;
  if (state.chainTimer > 0) {
    state.chainTimer--;
    if (state.chainTimer === 0) state.chainCount = 0;
  }

  if (state.gameMode === 'multi') {
    sendState({type:'state',snake:state.snake,direction:state.direction,score:state.score,active:state.gameActive,invisible:isPowerActive('invisible'),shieldActive:state.shieldMoves>0,bots:state.isHost?state.bots.map(b=>({...b,snake:b.snake.map(seg=>({...seg}))})):undefined,gridSize:state.settings.gridSize});
  }
}

function getCurrentSpeed() {
  let speed = state.settings.speed;
  if (state.speedBoost > 0) speed = speed / 1.3;
  return speed;
}

function gameTick() {
  if(!state.gameActive||state.isSpectator)return;
  state.tick++;
  if(state.powerActiveUntil&&Date.now()>=state.powerActiveUntil)state.powerActive=false;
  const iceActive=Date.now()<state.iceUntil;
  const isIceCaster=state.iceCasterId===(state.myId||'single');
  if(!iceActive)moveBots();
  if(!iceActive||isIceCaster)moveSnake();
  maybeGrowMap();
  if(state.gameActive){updateItemsLife();applyMagnet();if(isPowerActive('magnet'))applyPowerMagnet();}
  updatePowerUI();
  if(state.gameActive)state.gameLoop=setTimeout(gameTick,getCurrentSpeed());
}

function renderGameFrame() {
  if (!state.gameActive) { state.renderFrame = null; return; }
  drawGame();
  state.renderFrame = requestAnimationFrame(renderGameFrame);
}

function startGameRenderer() {
  if (state.renderFrame) cancelAnimationFrame(state.renderFrame);
  state.renderFrame = requestAnimationFrame(renderGameFrame);
}

function stopGameRenderer() {
  if (state.renderFrame) cancelAnimationFrame(state.renderFrame);
  state.renderFrame = null;
}

function sendState(msg) {
  if(state.isHost && state.gameMode==='multi') sendNetwork({...msg,worldItems:state.items,portals:state.portals});
  else sendNetwork(msg);
}
function receiveRemoteState(data) {
  if(data.isHost && data.worldItems) state.items=data.worldItems;
  if(data.isHost && data.portals) state.portals=data.portals;
  if(data.isHost&&Number.isFinite(data.gridSize)&&data.gridSize!==state.settings.gridSize){state.settings.gridSize=data.gridSize;updateCanvasSize();}
  if(data.isHost&&Array.isArray(data.bots)){
    for(const bot of data.bots){let existing=state.remotePlayers.find(p=>p.id===bot.id);if(!existing){existing={...bot,previousSnake:[],lastSnapshotAt:0,snapshotDuration:state.settings.speed,snakeSeq:0};state.remotePlayers.push(existing);}else{existing.snake=bot.snake;existing.score=bot.score;existing.active=bot.active;existing.direction=bot.direction;}}
  }
  if(!data.playerId || (!state.isSpectator&&data.playerId===state.myId))return;
  let rp=state.remotePlayers.find(p=>p.id===data.playerId);
  if(!rp){rp={id:data.playerId,name:data.playerName||'بازیکن',color:data.playerColor||'#ff5722',snake:[],previousSnake:[],lastSnapshotAt:0,snapshotDuration:state.settings.speed,snakeSeq:0,score:0,active:true,direction:'LEFT'};state.remotePlayers.push(rp);}
  if(data.snake && (!Number.isFinite(data.seq) || data.seq>rp.snakeSeq)) {
    const now=performance.now();
    const gap=rp.lastSnapshotAt ? now-rp.lastSnapshotAt : state.settings.speed;
    rp.previousSnake=rp.snake?.length ? rp.snake.map(s=>({x:s.x,y:s.y})) : data.snake.map(s=>({x:s.x,y:s.y}));
    rp.snake=data.snake;
    rp.snapshotDuration=Math.max(80,Math.min(400,gap));
    rp.lastSnapshotAt=now;
    if(Number.isFinite(data.seq)) rp.snakeSeq=data.seq;
  }
  if(data.direction)rp.direction=data.direction;if(data.score!==undefined)rp.score=data.score;if(data.active!==undefined)rp.active=data.active;
  if(data.invisible!==undefined)rp.invisible=data.invisible;if(data.shieldActive!==undefined)rp.shieldActive=data.shieldActive;
  state.remote=state.remotePlayers[0]||state.remote;updateScoresUI();if(state.isSpectator&&state.gameActive)drawGame();
}

function getInterpolatedRemoteSnake(player) {
  const current=player.snake||[];
  const previous=player.previousSnake||[];
  if(!previous.length || !player.lastSnapshotAt) return current;
  const duration=Math.max(80,player.snapshotDuration||state.settings.speed||200);
  const t=Math.max(0,Math.min(1,(performance.now()-player.lastSnapshotAt)/duration));
  return current.map((point,index)=>{
    const from=previous[index]||point;
    const dx=point.x-from.x,dy=point.y-from.y;
    // Snap across wrap/portal jumps; interpolate ordinary one-cell movement.
    if(Math.abs(dx)>1 || Math.abs(dy)>1) return point;
    return {x:from.x+dx*t,y:from.y+dy*t};
  });
}

function handleBitten(fromIndex) {
  if (fromIndex < state.snake.length) {
    state.snake = state.snake.slice(0, fromIndex);
    if (state.snake.length < 1) {
      state.gameActive = false; endGame('💀 حریف کاملاً خوردت!');
    }
  }
}

function handleRemoteGameOver() {
  if (state.gameEnded) return;
  state.gameEnded = true;
  state.gameActive = false;
  if (window.__mazzyMaintenanceReady) { maintenanceTrack(); maintenanceCheck(); }
  if (state.gameLoop) { clearTimeout(state.gameLoop); state.gameLoop = null; }
  if (state.timerInterval) { clearInterval(state.timerInterval); state.timerInterval = null; }
  setTimeout(() => showResult(), 800);
}

function startTimer(minutes) {
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.remainingSeconds = minutes * 60;
  updateTimerDisplay();
  state.timerInterval = setInterval(() => {
    if (state.remainingSeconds > 0) {
      state.remainingSeconds--;
      updateTimerDisplay();
      if (state.remainingSeconds <= 0) {
        clearInterval(state.timerInterval);
        if (state.gameActive) { state.gameActive = false; endGame('⏰ زمان تمام شد!'); }
      }
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = Math.floor(state.remainingSeconds / 60);
  const s = state.remainingSeconds % 60;
  document.getElementById('timerDisplay').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateScoresUI() {
  const c = document.getElementById('scoresContainer');
  const makeItem = (name, score, color, isMe) => {
    let badges = '';
    if (isMe && state.shieldMoves > 0) badges += `<span style="color:#ffd700; font-size:0.75rem;">🛡️${state.shieldMoves}</span>`;
    if (isMe && state.chainCount > 1) badges += `<span style="color:#ff9800; font-size:0.75rem;">🔗×${state.chainCount}</span>`;
    if (isMe && state.speedBoost > 0) badges += `<span style="color:#2196f3; font-size:0.75rem;">⚡</span>`;
    return `<div class="score-item">
      <div class="score-color" style="background:${color};"></div>
      <span>${name}: ${score}</span>${badges}
    </div>`;
  };
  c.innerHTML = makeItem(state.myName,state.score,state.myColor,true) + state.remotePlayers.filter(p=>p.active).map(p=>makeItem(p.name,p.score,p.color,false)).join('');
}

// ============ RENDER ============
function drawGame() {
  const ctx = state.ctx, canvas = state.canvas;
  const g = state.settings.gridSize, cs = Math.min(canvas.width,canvas.height)/20;
  state.cellSize = cs;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle = state.settings.mapDark;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const cameraHead=state.snake[0]||{x:Math.floor(g/2),y:Math.floor(g/2)};
  const worldPixels=g*cs;
  const cameraX=worldPixels<=canvas.width?(canvas.width-worldPixels)/2:Math.max(canvas.width-worldPixels,Math.min(0,canvas.width/2-(cameraHead.x+.5)*cs));
  const cameraY=worldPixels<=canvas.height?(canvas.height-worldPixels)/2:Math.max(canvas.height-worldPixels,Math.min(0,canvas.height/2-(cameraHead.y+.5)*cs));
  ctx.save();ctx.translate(cameraX,cameraY);
  for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
    ctx.fillStyle = (i + j) % 2 === 0 ? state.settings.mapDark : state.settings.mapLight;
    ctx.fillRect(i * cs, j * cs, cs - 0.5, cs - 0.5);
  }

  if (state.features.portal && state.portals.length === 2) {
    state.portals.forEach((p, idx) => {
      const x = p.x * cs + cs / 2, y = p.y * cs + cs / 2;
      const r = cs * 0.42;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      const c1 = idx === 0 ? '#00bcd4' : '#ff9800';
      const c2 = idx === 0 ? 'rgba(0,188,212,0.2)' : 'rgba(255,152,0,0.2)';
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c1;
      ctx.lineWidth = cs * 0.08;
      ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'white';
      ctx.font = `bold ${Math.floor(cs * 0.4)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🌀', x, y);
    });
  }

  for (const it of state.items) {
    const cx = it.x * cs + cs / 2, cy = it.y * cs + cs / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, cs * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = it.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = cs * 0.05;
    ctx.stroke();
    ctx.font = `${Math.floor(cs * 0.55)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.fillText(it.emoji, cx, cy);
    if (it.type.type !== 'bomb' && it.type.type !== 'shield' && it.type.type !== 'speed' && it.points > 0) {
      ctx.font = `bold ${Math.max(8, Math.floor(cs * 0.24))}px monospace`;
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = cs * 0.04;
      ctx.textAlign = 'right';
      ctx.strokeText(`+${it.points}`, it.x * cs + cs * 0.95, it.y * cs + cs * 0.92);
      ctx.fillText(`+${it.points}`, it.x * cs + cs * 0.95, it.y * cs + cs * 0.92);
    }
    if (it.life < 30) {
      ctx.font = `bold ${Math.max(8, Math.floor(cs * 0.22))}px monospace`;
      ctx.fillStyle = it.life < 15 ? '#ff4444' : '#ffff88';
      ctx.textAlign = 'left';
      ctx.fillText(`${Math.ceil(it.life * state.settings.speed / 1000)}`, it.x * cs + cs * 0.1, it.y * cs + cs * 0.2);
    }
  }

  state.remotePlayers.forEach(p=>{if(p.active&&!p.invisible&&p.snake?.length){const sn=state.gameMode==='multi'?getInterpolatedRemoteSnake(p):p.snake;drawSnake(sn,p.color,p.direction||'LEFT',false);drawHeadEmote(sn,p.emote,p.emoteUntil);}});
  if(state.snake.length>0){drawSnake(state.snake,state.myColor,state.direction,true);drawHeadEmote(state.snake,state.emote,state.emoteUntil);}
  ctx.restore();
  const now=Date.now();
  if(state.iceRocket&&now-state.iceRocket.start<850){
    const t=Math.min(1,(now-state.iceRocket.start)/850),x=canvas.width*(.08+.42*t),y=canvas.height*(.12+.38*t);
    ctx.save();ctx.font=Math.max(24,cs*1.6)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#9cecff';ctx.shadowBlur=18;ctx.fillText('🚀',x,y);ctx.restore();
  }else if(state.iceRocket&&now-state.iceRocket.start>=850){state.iceRocket=null;}
  if(now<state.iceUntil){
    ctx.save();ctx.fillStyle='rgba(125,220,255,.28)';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.font=Math.max(28,cs*2)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('❄️',canvas.width/2,canvas.height/2);
    ctx.font=Math.max(14,cs*.65)+'px sans-serif';ctx.fillStyle='#fff';ctx.fillText('یخ زدی!',canvas.width/2,canvas.height/2+cs*1.5);ctx.restore();
  }
}

function drawSnake(snake, color, direction, isMe) {
  if (snake.length === 0) return;
  if (isMe && state.shieldMoves > 0) color = '#2196f3';
  const cs = state.cellSize;
  const ctx = state.ctx;

  // Shadow + body path (with wall-wrap break)
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = cs * 0.35;
  ctx.shadowOffsetX = cs * 0.05;
  ctx.shadowOffsetY = cs * 0.08;
  ctx.strokeStyle = color;
  ctx.lineWidth = cs * 0.78;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < snake.length; i++) {
    const x = snake[i].x * cs + cs / 2;
    const y = snake[i].y * cs + cs / 2;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      const prev = snake[i - 1];
      const dx = Math.abs(snake[i].x - prev.x);
      const dy = Math.abs(snake[i].y - prev.y);
      if (dx > 1 || dy > 1) {
        // WALL WRAP → break line so no trail!
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
  ctx.stroke();
  ctx.restore();

  // Stripes
  const darkColor = adjustColor(color, -0.18);
  ctx.fillStyle = darkColor;
  for (let i = 1; i < snake.length; i += 2) {
    const seg = snake[i];
    ctx.beginPath();
    ctx.arc(seg.x * cs + cs / 2, seg.y * cs + cs / 2, cs * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shield glow
  if (isMe && state.shieldMoves > 0) {
    ctx.save();
    const glow = 0.6 + 0.35 * Math.sin(state.tick * 0.3);
    ctx.strokeStyle = `rgba(33, 150, 243, ${glow})`;
    ctx.lineWidth = cs * 0.18;
    ctx.shadowColor = '#2196f3';
    ctx.shadowBlur = cs * 0.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < snake.length; i++) {
      const x = snake[i].x * cs + cs / 2;
      const y = snake[i].y * cs + cs / 2;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        const prev = snake[i - 1];
        const dx = Math.abs(snake[i].x - prev.x);
        const dy = Math.abs(snake[i].y - prev.y);
        if (dx > 1 || dy > 1) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // Speed boost trail
  if (isMe && state.speedBoost > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(100, 200, 255, 0.25)';
    for (let i = 1; i < snake.length; i += 2) {
      const seg = snake[i];
      ctx.beginPath();
      ctx.arc(seg.x * cs + cs / 2, seg.y * cs + cs / 2, cs * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // === HEAD ===
  const head = snake[0];
  const hx = head.x * cs + cs / 2;
  const hy = head.y * cs + cs / 2;
  const headR = cs * 0.48;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(hx, hy, headR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = adjustColor(color, 0.15);
  ctx.beginPath();
  ctx.arc(hx - headR * 0.2, hy - headR * 0.2, headR * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const eyeSize = cs * 0.13;
  const eyeDist = cs * 0.17;
  const eyeSide = cs * 0.15;
  let e1x, e1y, e2x, e2y;
  switch (direction) {
    case 'RIGHT': e1x = hx + eyeDist; e1y = hy - eyeSide; e2x = hx + eyeDist; e2y = hy + eyeSide; break;
    case 'LEFT':  e1x = hx - eyeDist; e1y = hy - eyeSide; e2x = hx - eyeDist; e2y = hy + eyeSide; break;
    case 'UP':    e1x = hx - eyeSide; e1y = hy - eyeDist; e2x = hx + eyeSide; e2y = hy - eyeDist; break;
    case 'DOWN':  e1x = hx - eyeSide; e1y = hy + eyeDist; e2x = hx + eyeSide; e2y = hy + eyeDist; break;
  }

  ctx.fillStyle = 'white';
  ctx.beginPath(); ctx.arc(e1x, e1y, eyeSize, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(e2x, e2y, eyeSize, 0, Math.PI * 2); ctx.fill();

  const pupilOff = eyeSize * 0.35;
  let px = 0, py = 0;
  switch (direction) {
    case 'RIGHT': px = pupilOff; break;
    case 'LEFT':  px = -pupilOff; break;
    case 'UP':    py = -pupilOff; break;
    case 'DOWN':  py = pupilOff; break;
  }
  ctx.fillStyle = 'black';
  ctx.beginPath(); ctx.arc(e1x + px, e1y + py, eyeSize * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(e2x + px, e2y + py, eyeSize * 0.55, 0, Math.PI * 2); ctx.fill();

  // Tongue
  if (isMe && state.tick % 50 < 18) {
    const tLen = cs * 0.38;
    const tongueOff = headR * 0.75;
    let tmx, tmy, t1x, t1y, t2x, t2y;
    switch (direction) {
      case 'RIGHT': tmx = hx + tongueOff; tmy = hy; t1x = tmx + tLen; t1y = tmy - cs * 0.1; t2x = tmx + tLen; t2y = tmy + cs * 0.1; break;
      case 'LEFT':  tmx = hx - tongueOff; tmy = hy; t1x = tmx - tLen; t1y = tmy - cs * 0.1; t2x = tmx - tLen; t2y = tmy + cs * 0.1; break;
      case 'UP':    tmx = hx; tmy = hy - tongueOff; t1x = tmx - cs * 0.1; t1y = tmy - tLen; t2x = tmx + cs * 0.1; t2y = tmy - tLen; break;
      case 'DOWN':  tmx = hx; tmy = hy + tongueOff; t1x = tmx - cs * 0.1; t1y = tmy + tLen; t2x = tmx + cs * 0.1; t2y = tmy + tLen; break;
    }
    ctx.strokeStyle = '#ff3366';
    ctx.lineWidth = cs * 0.06;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tmx, tmy); ctx.lineTo(t1x, t1y);
    ctx.moveTo(tmx, tmy); ctx.lineTo(t2x, t2y);
    ctx.stroke();
  }
}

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

