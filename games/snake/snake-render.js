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

