import { levels as backup } from './levels.js';

const el = id => document.getElementById(id);
const canvas = el('screen');
const ctx = canvas.getContext('2d');
const W = 960, H = 512, T = 32;
const colors = {
  meadow: ['#8acaf5','#fff0be','#86badd','#5d9bb5','#98df9b','#447775'],
  sunset: ['#f9a1ab','#ffdbac','#df91b5','#ba729c','#ffd285','#985d80'],
  moon: ['#484c89','#ab9cda','#706aaa','#585c96','#b3b1f9','#5d5a89']
};
const held = new Set();
const physical = new Set();
const keyMap = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump'};
let levels = backup;
let mode = 'platform', state = 'menu', index = 0, camera = 0, tick = 0;
let world, worm, moveQueue, food, fruit, snakeClock, action;
let best = 0;
const saveKey = 'lumo-snake-best';
try { best = Number(localStorage.getItem(saveKey)) || 0; } catch {}

const intersects = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
function box(x,y,w,h) { return {x:x*T,y:y*T,w:w*T,h:h*T}; }
function resetLevel() {
  const level = levels[index];
  camera = 0;
  world = {
    player:{x:2*T,y:12*T,w:25,h:28,vx:0,vy:0,coyote:0,buffer:0,face:1},
    solids:[...level.ground.map(([x,w])=>box(x,14,w,2)), ...level.ledges.map(([x,y,w])=>box(x,y,w,1))],
    stars:level.stars.map(([x,y])=>({...box(x,y,.66,.66),taken:false})),
    bugs:level.critters.map(([x,min,max])=>({...box(x,13.35,.85,.65),min:min*T,max:max*T,dir:1})),
    score:0, goal:box(level.goal[0],level.goal[1]-2,1.1,2)
  };
}
function screen(title, description, label, callback, nextState) {
  state = nextState;
  held.clear();
  el('title').textContent = title;
  el('description').textContent = description;
  el('action').textContent = label;
  el('overlay').hidden = false;
  el('pause').disabled = nextState !== 'paused';
  action = callback;
}
function run() {
  state = 'playing';
  held.clear();
  el('overlay').hidden = true;
  el('hud').hidden = false;
  el('pause').disabled = false;
  el('action').blur();
  updateHud();
}
function updateHud() {
  el('level').textContent = mode === 'platform' ? `${index+1} / ${levels.length} · ${levels[index].name}` : 'Яблоневый сад';
  el('score').textContent = mode === 'platform' ? `★ ${world.score} / ${world.stars.length}` : `Яблоки ${fruit} · Рекорд ${best}`;
}
function choose(next) {
  mode = next;
  el('hud').hidden = true;
  el('platform').setAttribute('aria-pressed', String(mode === 'platform'));
  el('snake').setAttribute('aria-pressed', String(mode === 'snake'));
  el('vertical').hidden = mode === 'platform';
  el('jump').hidden = mode === 'snake';
  if (mode === 'platform') {
    index = 0;
    resetLevel();
    el('instructions').textContent = '← → или A / D — движение · Пробел — прыжок · P — пауза';
    screen('Лумо в облаках','Прыгай по островам, собирай звёзды и доберись до фонаря.','Играть',run,'menu');
  } else {
    resetSnake();
    el('instructions').textContent = 'Стрелки или W A S D — поворот · P — пауза';
    screen('Яблоневый сад','Собирай яблоки и обходи стенки и свой хвост.','Играть',run,'menu');
  }
}
function restart() {
  resetLevel();
  run();
}
function platformStep() {
  const p = world.player;
  p.vx = (Number(held.has('right'))-Number(held.has('left')))*5.4;
  if (p.vx) p.face = Math.sign(p.vx);
  if (p.buffer>0 && p.coyote>0) {
    p.vy=-12.5;
    p.buffer=0;
    p.coyote=0;
  }
  p.buffer--;
  p.coyote--;
  p.x=Math.max(0, Math.min(levels[index].width*T-p.w, p.x+p.vx));
  for (const b of world.solids) {
    if (!intersects(p,b)) continue;
    if (p.vx>0) p.x=b.x-p.w;
    if (p.vx<0) p.x=b.x+b.w;
  }
  p.vy=Math.min(p.vy+.56,15);
  p.y+=p.vy;
  for (const b of world.solids) {
    if (!intersects(p,b)) continue;
    if (p.vy>0) { p.y=b.y-p.h; p.coyote=7; }
    else if (p.vy<0) p.y=b.y+b.h;
    p.vy=0;
  }
  if (p.y>H+60) {
    screen('Ещё один прыжок!','Попробуй разбежаться перед краем острова.','Попробовать снова',restart,'end');
    return;
  }
  for (const star of world.stars) {
    if (!star.taken && intersects(p,star)) { star.taken=true; world.score++; updateHud(); }
  }
  for (const bug of world.bugs) {
    if (bug.gone) continue;
    bug.x+=bug.dir*1.45;
    if (bug.x<=bug.min || bug.x>=bug.max) bug.dir*=-1;
    if (!intersects(p,bug)) continue;
    if (p.vy>0 && p.y+p.h-p.vy<=bug.y+5) {
      bug.gone=true;
      p.y=bug.y-p.h;
      p.vy=-9;
    } else {
      screen('Жучок на тропе!','Перепрыгни через него или приземлись сверху.','Попробовать снова',restart,'end');
      return;
    }
  }
  if (intersects(p,world.goal)) {
    const last = index===levels.length-1;
    screen(last?'Все острова пройдены!':'Фонарь зажжён!',`Звёзды на уровне: ${world.score} из ${world.stars.length}.`,
      last?'Играть сначала':'Следующий остров',()=>{index=last?0:index+1;restart();},'end');
  }
  camera += (Math.max(0,Math.min(levels[index].width*T-W,p.x-W*.33))-camera)*.12;
}

const COLS=24, ROWS=13, CELL=32, OX=96, OY=48;
function resetSnake() {
  worm={body:[{x:5,y:6},{x:4,y:6},{x:3,y:6}],dir:{x:1,y:0}};
  moveQueue=null;
  fruit=0;
  snakeClock=0;
  apple(true);
}
function apple(first=false) {
  if (first) { food={x:11,y:6}; return; }
  const slots=[];
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) {
    if (!worm.body.some(p=>p.x===x && p.y===y)) slots.push({x,y});
  }
  food=slots[Math.floor(Math.random()*slots.length)];
}
function snakeStep() {
  if (++snakeClock<Math.max(5,12-Math.floor(fruit/4))) return;
  snakeClock=0;
  if (moveQueue) worm.dir=moveQueue;
  moveQueue=null;
  const head={x:worm.body[0].x+worm.dir.x,y:worm.body[0].y+worm.dir.y};
  const eats=head.x===food.x && head.y===food.y;
  const obstacles=eats?worm.body:worm.body.slice(0,-1);
  if (head.x<0 || head.y<0 || head.x>=COLS || head.y>=ROWS || obstacles.some(p=>p.x===head.x && p.y===head.y)) {
    screen('Попробуешь ещё?',`Яблоки: ${fruit} · Рекорд: ${best}`,'Играть снова',()=>{resetSnake();run();},'end');
    return;
  }
  worm.body.unshift(head);
  if (!eats) { worm.body.pop(); return; }
  fruit++;
  if (fruit>best) { best=fruit; try { localStorage.setItem(saveKey,String(best)); } catch {} }
  updateHud();
  apple();
  if (!food) screen('Весь сад собран!',`Яблоки: ${fruit}`,'Играть снова',()=>{resetSnake();run();},'end');
}
function press(key) {
  if (state!=='playing') return;
  held.add(key);
  if (mode==='platform' && (key==='jump' || key==='up')) world.player.buffer=8;
  if (mode==='snake' && !moveQueue) {
    const direction={left:{x:-1,y:0},right:{x:1,y:0},up:{x:0,y:-1},down:{x:0,y:1}}[key];
    if (direction && direction.x*worm.dir.x+direction.y*worm.dir.y===0) moveQueue=direction;
  }
}
function pause() {
  if (state==='paused') run();
  else if (state==='playing') screen('Пауза','Лумо подождёт.','Продолжить',run,'paused');
}
addEventListener('keydown',event=>{
  if (event.code==='KeyP' || event.code==='Escape') { if (!event.repeat) pause(); return; }
  const key=keyMap[event.code];
  if (!key || (state!=='playing' && event.target instanceof HTMLButtonElement)) return;
  event.preventDefault();
  if (!physical.has(event.code)) { physical.add(event.code); press(key); }
});
addEventListener('keyup',event=>{
  physical.delete(event.code);
  const key=keyMap[event.code];
  if (![...physical].some(code=>keyMap[code]===key)) held.delete(key);
});
for (const button of document.querySelectorAll('[data-key]')) {
  const key=button.dataset.key;
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    press(key);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type,()=>held.delete(key));
}
addEventListener('blur',()=>{physical.clear();held.clear();if(state==='playing') pause();});
el('platform').onclick=()=>choose('platform');
el('snake').onclick=()=>choose('snake');
el('pause').onclick=pause;
el('action').onclick=()=>action();

function round(x,y,w,h,r,fill) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
}
function circle(x,y,r,fill) {
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}
function star(x,y,r,color) {
  ctx.beginPath();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, d=i%2?r*.4:r;
    ctx.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
  }
  ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function landscape(palette) {
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,palette[0]);sky.addColorStop(1,palette[1]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  circle(763-camera*.025,104,67,'#fff2bc55');circle(763-camera*.025,104,47,'#fff2c7');
  for(let i=0;i<11;i++){
    const x=((i*188-camera*.20)%1150+1150)%1150-90, y=78+(i*29)%134;
    round(x,y,110,28,14,'#fff9ed91');circle(x+32,y+4,25,'#fff9ed91');circle(x+66,y-2,33,'#fff9ed91');
  }
  for(let layer=0;layer<2;layer++){
    ctx.beginPath();ctx.moveTo(0,H);
    for(let x=0;x<=W;x+=12){
      const offset=x+camera*(layer?.36:.20);
      ctx.lineTo(x,331+layer*52+Math.sin(offset/160)*37+Math.cos(offset/86)*17);
    }
    ctx.lineTo(W,H);ctx.fillStyle=palette[layer+2];ctx.fill();
  }
}
function drawPlatform() {
  const palette=colors[levels[index].theme];
  landscape(palette);
  ctx.save();ctx.translate(-camera,0);
  for(const b of world.solids){
    if (b.x+b.w<camera || b.x>camera+W) continue;
    round(b.x,b.y,b.w,b.h+5,8,palette[5]);
    round(b.x,b.y,b.w,11,5,palette[4]);
    for(let i=12;i<b.w;i+=22) circle(b.x+i,b.y+19+(i%7),2,'#ffe7be60');
  }
  for(const s of world.stars){
    if(s.taken) continue;
    const x=s.x+10,y=s.y+10+Math.sin(tick*.065+s.x*.03)*4;
    circle(x,y,15,'#fff5a054');star(x,y,12,'#fff093');star(x,y,7,'#fff8d5');
  }
  for(const b of world.bugs){
    if(b.gone) continue;
    round(b.x,b.y,b.w,b.h,9,'#bf74a1');
    circle(b.x+7,b.y+8,2.5,'#342d49');circle(b.x+18,b.y+8,2.5,'#342d49');
    for(let i=2;i<25;i+=9) circle(b.x+i,b.y+21,3,'#694b7a');
  }
  const g=world.goal;
  round(g.x+15,g.y+17,6,48,3,'#5b5278');circle(g.x+18,g.y+15,27,'#fff3a355');
  round(g.x+3,g.y+1,30,28,9,'#6c507d');round(g.x+7,g.y+5,22,19,6,'#ffe07d');star(g.x+18,g.y+15,8,'#fff8de');
  const p=world.player, x=p.x, y=p.y;
  round(x-2,y+19,28,11,5,'#dc8266');
  round(x-3,y-2,31,27,10,'#ffda91');
  round(x+2,y+4,21,15,7,'#fff1c6');
  circle(x+7+p.face*2,y+10,2.8,'#343551');circle(x+16+p.face*2,y+10,2.8,'#343551');
  round(x-4,y+17,33,5,2,'#e98097');
  star(x+12,y-5,6,'#fff7c8');
  ctx.restore();
}
function drawSnake() {
  ctx.fillStyle='#b8deac';ctx.fillRect(0,0,W,H);
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) {
    round(OX+x*CELL,OY+y*CELL,CELL,CELL,3,(x+y)%2?'#a1cb98':'#b1d5a1');
  }
  if(food){
    const x=OX+food.x*CELL+16,y=OY+food.y*CELL+17;
    circle(x,y,10,'#e77981');circle(x-4,y-4,3,'#ffc5a6');round(x+1,y-13,9,5,3,'#436d59');
  }
  worm.body.forEach((p,i)=>{
    const x=OX+p.x*CELL,y=OY+p.y*CELL;
    round(x+1,y+1,CELL-2,CELL-2,10,i?'#568a72':'#376e63');
    if(!i){circle(x+11,y+12,3,'#fff0c2');circle(x+22,y+12,3,'#fff0c2');}
  });
}
let last=0, debt=0;
function frame(now) {
  if (!last) last=now;
  debt+=Math.min(50,now-last);
  last=now;
  while(debt>=1000/60) {
    if(state==='playing') { if(mode==='platform') platformStep(); else snakeStep(); }
    tick++;
    debt-=1000/60;
  }
  if(mode==='platform') drawPlatform(); else drawSnake();
  requestAnimationFrame(frame);
}
choose('platform');
requestAnimationFrame(frame);

async function loadLevels() {
  try {
    const {url,key}=await fetch('backend.json').then(response=>response.json());
    const response=await fetch(`${url}/rest/v1/lumo_levels?select=layout&order=id.asc`,{
      headers:{apikey:key},signal:AbortSignal.timeout(6500)
    });
    if (!response.ok) throw Error('Levels unavailable');
    const remote=(await response.json()).map(row=>row.layout);
    if(remote.length!==backup.length || remote.some((row,i)=>row.id!==backup[i].id || !colors[row.theme] ||
      !Number.isInteger(row.width) || !['goal','ground','ledges','stars','critters'].every(key=>Array.isArray(row[key])))) {
      throw Error('Unexpected level data');
    }
    levels=remote;
    if (mode==='platform' && state==='menu') resetLevel();
    el('source').textContent='Уровни загружены из Supabase';
  } catch {
    el('source').textContent='Уровни из комплекта игры';
  }
}
loadLevels();
