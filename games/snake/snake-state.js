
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

