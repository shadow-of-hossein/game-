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
