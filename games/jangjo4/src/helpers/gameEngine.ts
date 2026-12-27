import {advanceEconomy,chargeResources,moveToward,type ResourceBag,type ResourceCost} from "../gameRules";
export type RoomBuild="house"|"farm"|"wood"|"quarry"|"mine"|"ranch"|"market"|"barracks"|"archery"|"stable"|"wall"|"tower"|"park"|"hunt"|"moat";
export type RoomUnit="guard"|"archer"|"cavalry"|"engineer";
export type RoomPlayer={userId:string;name:string;role:string;kingdomId:number};
export type RoomBuilding={id:string;kind:RoomBuild;x:number;y:number;level:number};
export type RoomTroop={id:string;kind:RoomUnit;x:number;y:number;tx:number;ty:number;moving:boolean;hp:number};
export type RoomKingdom={id:number;userId:string;name:string;color:string;x:number;y:number;resources:ResourceBag;population:number;idle:number;morale:number;tax:number;ration:number;fortification:number;alive:boolean;buildings:RoomBuilding[];troops:RoomTroop[]};
export type RoomResourceRequest={id:string;fromUserId:string;toUserId:string;resource:keyof ResourceBag;amount:number;status:"pending"|"accepted"|"declined"};
export type RoomLetter={id:string;fromUserId:string;toUserId:string;text:string;day:number;read:boolean};
export type RoomState={revision:number;phase:"playing"|"finished";day:number;terrain:string;players:RoomPlayer[];kingdoms:RoomKingdom[];requests:RoomResourceRequest[];letters:RoomLetter[];log:string[]};
export type RoomCommand=
 | {type:"build";kind:RoomBuild;x:number;y:number}
 | {type:"train";kind:RoomUnit}
 | {type:"tax";value:number}
 | {type:"move";x:number;y:number;troopIds?:number[]}
 | {type:"trade";targetId:number;resource:keyof ResourceBag;amount:number}
 | {type:"request";targetId:number;resource:keyof ResourceBag;amount:number}
 | {type:"respondRequest";requestId:string;accept:boolean}
 | {type:"letter";targetId:number;text:string}
 | {type:"markLetter";letterId:string}
 | {type:"siege";targetId:number}
 | {type:"endDay"};
const palette=["#d7ad59","#779b68","#b96c51","#7b9cb3","#9b80ad","#ba8b52","#5c9d92","#ad6872"];
const starts=[[18,18],[62,18],[18,62],[62,62],[40,9],[73,40],[40,73],[7,40]];
const initialResources=():ResourceBag=>({gold:360,wood:230,stone:150,iron:65,food:250,leather:24});
const buildData:Record<RoomBuild,{cost:ResourceCost;workers:number;yield?:Partial<ResourceBag>;comfort?:number}>={
 house:{cost:{wood:18,stone:4},workers:0},
 farm:{cost:{wood:20,gold:8},workers:4,yield:{food:7}},
 wood:{cost:{wood:14,gold:5},workers:3,yield:{wood:5}},
 quarry:{cost:{wood:24,gold:8},workers:4,yield:{stone:4}},
 mine:{cost:{wood:26,stone:8},workers:4,yield:{iron:2}},
 ranch:{cost:{wood:22,gold:10},workers:3,yield:{food:4,leather:1}},
 market:{cost:{wood:25,stone:8},workers:2,yield:{gold:5}},
 barracks:{cost:{wood:28,stone:18,gold:15},workers:2},
 archery:{cost:{wood:22,iron:5,gold:8},workers:2},
 stable:{cost:{wood:32,stone:10,gold:18},workers:2},
 wall:{cost:{stone:14},workers:0},
 tower:{cost:{stone:38,wood:10},workers:1},
 park:{cost:{wood:12,gold:22},workers:1,comfort:1},hunt:{cost:{wood:24,gold:10},workers:3,yield:{food:4,leather:1}},moat:{cost:{stone:22,wood:8},workers:0}
};
const unitData:Record<RoomUnit,{cost:ResourceCost;population:number;hp:number}>={
 guard:{cost:{gold:12,iron:2,food:3},population:1,hp:100},
 archer:{cost:{gold:10,wood:2,food:3},population:1,hp:70},
 cavalry:{cost:{gold:28,iron:2,food:5},population:2,hp:160},
 engineer:{cost:{gold:18,wood:8,food:4},population:1,hp:90}
};
const distance=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
const appendLog=(state:RoomState,message:string):string[]=>[message,...state.log].slice(0,12);
export function initializeRoomState(input:{userId:string;name:string;role:string}[],terrain:string):RoomState{
 const players:RoomPlayer[]=input.filter(p=>p.role!=="spectator").map((p,i)=>({...p,kingdomId:i}));
 const kingdoms=players.map((p,i)=>{
  const [x,y]=starts[i%starts.length];
  return{id:i,userId:p.userId,name:p.name,color:palette[i%palette.length],x,y,resources:initialResources(),population:42,idle:18,morale:76,tax:0,ration:2,fortification:100,alive:true,
   buildings:[{id:"b-"+i+"-1",kind:"house" as const,x:x-2,y:y+3,level:1},{id:"b-"+i+"-2",kind:"farm" as const,x:x-5,y:y+7,level:1},{id:"b-"+i+"-3",kind:"barracks" as const,x:x+5,y:y+6,level:1}],troops:[] as RoomTroop[]};
 });
 return{revision:1,phase:"playing",day:1,terrain,players,kingdoms,requests:[],letters:[],log:["بازی آغاز شد؛ هر پادشاه قلمرو خود را اداره می‌کند."]};
}
export function applyRoomCommand(state:RoomState,actorUserId:string,command:RoomCommand,isHost:boolean):RoomState{
 if(state.phase!=="playing")throw new Error("این بازی در حال اجرا نیست.");
 const own=state.kingdoms.find(k=>k.userId===actorUserId&&k.alive);
 if(!own)throw new Error("قلمرو فعال این بازیکن پیدا نشد.");
 let next:RoomState={...state,revision:state.revision+1,requests:[...(state.requests||[])],letters:[...(state.letters||[])],kingdoms:state.kingdoms.map(k=>({...k,resources:{...k.resources},buildings:[...k.buildings],troops:[...k.troops]}))};
 const updateOwn=(change:(kingdom:RoomKingdom)=>RoomKingdom)=>({...next,kingdoms:next.kingdoms.map(k=>k.userId===actorUserId?change(k):k)});
 if(command.type==="build"){
  const meta=buildData[command.kind];
  if(command.x<0||command.x>80||command.y<0||command.y>80||distance(own,{x:command.x,y:command.y})>17)throw new Error("محل ساخت خارج از محدودهٔ قلمرو است.");
  if(own.buildings.some(b=>distance(b,{x:command.x,y:command.y})<1.8))throw new Error("این محل اشغال شده است.");
  const paid=chargeResources(own.resources,meta.cost);if(!paid)throw new Error("منابع کافی برای ساخت وجود ندارد.");
  if(own.idle<meta.workers)throw new Error("جمعیت بیکار برای این سازه کافی نیست.");
  next=updateOwn(k=>({...k,resources:paid,idle:k.idle-meta.workers,buildings:[...k.buildings,{id:"b-"+next.revision+"-"+k.buildings.length,kind:command.kind,x:command.x,y:command.y,level:1}]}));
  next.log=appendLog(next,"ساختمان جدید به قلمرو "+own.name+" افزوده شد.");
 }else if(command.type==="train"){
  const meta=unitData[command.kind],paid=chargeResources(own.resources,meta.cost);if(!paid)throw new Error("منابع کافی برای آموزش نیرو وجود ندارد.");
  if(own.idle<meta.population)throw new Error("جمعیت بیکار کافی نیست.");
  next=updateOwn(k=>({...k,resources:paid,idle:k.idle-meta.population,troops:[...k.troops,{id:"u-"+next.revision+"-"+k.troops.length,kind:command.kind,x:k.x,y:k.y+4,tx:k.x,ty:k.y,moving:false,hp:meta.hp}]}));
  next.log=appendLog(next,"نیروی تازه به سپاه "+own.name+" پیوست.");
 }else if(command.type==="tax"){
  if(!Number.isFinite(command.value)||command.value< -3||command.value>4)throw new Error("نرخ مالیات معتبر نیست.");
  next=updateOwn(k=>({...k,tax:command.value}));
  next.log=appendLog(next,"نرخ مالیات قلمرو "+own.name+" تغییر کرد.");
 }else if(command.type==="move"){
  if(command.x<0||command.x>80||command.y<0||command.y>80)throw new Error("مقصد حرکت معتبر نیست.");
  if(!own.troops.length)throw new Error("ابتدا باید نیرویی آموزش بدهی.");
  const selected=command.troopIds?.length?new Set(command.troopIds):null;
  next=updateOwn(k=>({...k,troops:k.troops.map(t=>!selected||selected.has(t.id)?{...t,tx:command.x,ty:command.y,moving:true}:t)}));
  next.log=appendLog(next,"فرمان جابه‌جایی سپاه صادر شد.");
 }else if(command.type==="trade"){
  const target=next.kingdoms.find(k=>k.id===command.targetId&&k.id!==own.id&&k.alive);
  if(!target)throw new Error("قلمرو مقصد برای دادوستد پیدا نشد.");
  if(!Number.isInteger(command.amount)||command.amount<1||command.amount>500)throw new Error("مقدار دادوستد معتبر نیست.");
  if(own.resources[command.resource]<command.amount)throw new Error("منابع کافی برای ارسال وجود ندارد.");
  next={...next,kingdoms:next.kingdoms.map(k=>k.id===own.id?{...k,resources:{...k.resources,[command.resource]:k.resources[command.resource]-command.amount}}:k.id===target.id?{...k,resources:{...k.resources,[command.resource]:k.resources[command.resource]+command.amount}}:k)};
  next.log=appendLog(next,command.amount+" واحد منبع از "+own.name+" به "+target.name+" ارسال شد.");
 }else if(command.type==="request"){
  const target=next.kingdoms.find(k=>k.id===command.targetId&&k.id!==own.id&&k.alive);
  if(!target)throw new Error("قلمرو مقصد برای درخواست پیدا نشد.");
  if(!Number.isInteger(command.amount)||command.amount<1||command.amount>500)throw new Error("مقدار درخواست معتبر نیست.");
  const request:RoomResourceRequest={id:"req-"+next.revision,fromUserId:actorUserId,toUserId:target.userId,resource:command.resource,amount:command.amount,status:"pending"};
  next={...next,requests:[...next.requests,request]};
  next.log=appendLog(next,"درخواست "+command.amount+" واحد منبع برای "+target.name+" ارسال شد.");
 }else if(command.type==="respondRequest"){
  const request=next.requests.find(r=>r.id===command.requestId&&r.toUserId===actorUserId&&r.status==="pending");
  if(!request)throw new Error("این درخواست در انتظار پاسخ شما نیست.");
  if(command.accept){
   const recipient=next.kingdoms.find(k=>k.userId===request.toUserId&&k.alive),sender=next.kingdoms.find(k=>k.userId===request.fromUserId&&k.alive);
   if(!recipient||!sender)throw new Error("یکی از قلمروهای این درخواست دیگر فعال نیست.");
   if(recipient.resources[request.resource]<request.amount)throw new Error("منابع کافی برای پذیرفتن درخواست وجود ندارد.");
   next={...next,kingdoms:next.kingdoms.map(k=>k.userId===recipient.userId?{...k,resources:{...k.resources,[request.resource]:k.resources[request.resource]-request.amount}}:k.userId===sender.userId?{...k,resources:{...k.resources,[request.resource]:k.resources[request.resource]+request.amount}}:k),requests:next.requests.map(r=>r.id===request.id?{...r,status:"accepted" as const}:r)};
   next.log=appendLog(next,"درخواست منابع پذیرفته شد و محموله ارسال شد.");
  }else{
   next={...next,requests:next.requests.map(r=>r.id===request.id?{...r,status:"declined" as const}:r)};
   next.log=appendLog(next,"درخواست منابع رد شد.");
  }
 }else if(command.type==="letter"){
  const target=next.kingdoms.find(k=>k.id===command.targetId&&k.id!==own.id&&k.alive),message=command.text.trim();
  if(!target)throw new Error("مخاطب نامه پیدا نشد.");
  if(!message||message.length>600)throw new Error("متن نامه باید بین ۱ تا ۶۰۰ نویسه باشد.");
  const letter:RoomLetter={id:"letter-"+next.revision,fromUserId:actorUserId,toUserId:target.userId,text:message,day:next.day,read:false};
  next={...next,letters:[...next.letters,letter]};
  next.log=appendLog(next,"نامه‌ای از "+own.name+" به دربار "+target.name+" فرستاده شد.");
 }else if(command.type==="markLetter"){
  const letter=next.letters.find(l=>l.id===command.letterId&&l.toUserId===actorUserId);
  if(!letter)throw new Error("این نامه متعلق به دربار شما نیست.");
  next={...next,letters:next.letters.map(l=>l.id===letter.id?{...l,read:true}:l)};
 }else if(command.type==="siege"){
  if(!own.troops.length)throw new Error("برای این فرمان، سپاه آماده لازم است.");
  const target=next.kingdoms.find(k=>k.id===command.targetId&&k.id!==own.id&&k.alive);
  if(!target)throw new Error("قلمرو رقیب پیدا نشد.");
  const engaged=own.troops.filter(t=>distance(t,target)<=7).length;if(!engaged)throw new Error("سپاه هنوز به محدودهٔ این قلعه نرسیده است.");const moatCount=target.buildings.filter(b=>b.kind==="moat").length,damage=engaged*5*Math.max(.5,1-moatCount*.1),fortification=Math.max(0,target.fortification-damage),captured=fortification===0;
  next={...next,kingdoms:next.kingdoms.map(k=>k.id===target.id?{...k,fortification,alive:!captured}:k)};
  next.log=appendLog(next,captured?"قلمرو "+target.name+" سقوط کرد.":"استحکامات "+target.name+" آسیب دید.");
  if(next.kingdoms.filter(k=>k.id!==own.id&&k.alive).length===0)next.phase="finished";
 }else{
  if(!isHost)throw new Error("فقط میزبان می‌تواند روز جدید را آغاز کند.");
  next={...next,day:next.day+1,kingdoms:next.kingdoms.map(k=>{
   if(!k.alive)return k;
   const production:ResourceCost={};
   let comfort=0;
   k.buildings.forEach(b=>{const y=buildData[b.kind].yield;if(y)Object.entries(y).forEach(([r,v])=>production[r as keyof ResourceBag]=(production[r as keyof ResourceBag]||0)+(v||0));comfort+=buildData[b.kind].comfort||0;});
   const economy=advanceEconomy({resources:k.resources,population:k.population,ration:k.ration,tax:k.tax,production,comfort,morale:k.morale});
   const alive=economy.morale>0;
   const troops=k.troops.map(t=>{if(!t.moving)return t;const step=moveToward(t,{x:t.tx,y:t.ty},8);return{...t,x:step.x,y:step.y,moving:!step.arrived};});return{...k,resources:economy.resources,morale:economy.morale,alive,population:alive&&economy.morale>55&&k.population<120?k.population+1:k.population,idle:alive&&economy.morale>55&&k.population<120?k.idle+1:k.idle,troops};
  })};
  next.log=appendLog(next,"روز "+(next.day-1)+" به پایان رسید.");
  if(next.kingdoms.filter(k=>k.alive).length<=1)next.phase="finished";
 }
 return next;
}