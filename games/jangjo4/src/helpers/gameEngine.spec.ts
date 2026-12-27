import {describe,expect,it} from "vitest";
import {applyRoomCommand,initializeRoomState} from "./gameEngine";

const state=()=>initializeRoomState([
 {userId:"11",name:"شاه نخست",role:"host"},
 {userId:"22",name:"شاه دوم",role:"player"}
],"forest");

describe("multiplayer room engine",()=>{
 it("creates one isolated kingdom for each room member",()=>{
  const game=state();
  expect(game.kingdoms).toHaveLength(2);
  expect(game.kingdoms[0].userId).toBe("11");
  expect(game.kingdoms[1].userId).toBe("22");
  expect(game.day).toBe(1);
 });
 it("keeps spectators out of the playable kingdom list",()=>{
  const game=initializeRoomState([{userId:"1",name:"میزبان",role:"host"},{userId:"2",name:"تماشاگر",role:"spectator"}],"forest");
  expect(game.players).toHaveLength(1);
  expect(game.kingdoms).toHaveLength(1);
 });
 it("builds only in the acting player's realm and charges its resources",()=>{
  const before=state();
  const after=applyRoomCommand(before,"11",{type:"build",kind:"farm",x:10,y:30},true);
  expect(after.kingdoms[0].buildings.at(-1)?.kind).toBe("farm");
  expect(after.kingdoms[0].resources.wood).toBe(before.kingdoms[0].resources.wood-20);
  expect(after.kingdoms[1]).toEqual(before.kingdoms[1]);
  expect(before.kingdoms[0].buildings).toHaveLength(3);
 });
 it("trains a troop from the acting player's idle population",()=>{
  const before=state();
  const after=applyRoomCommand(before,"22",{type:"train",kind:"guard"},false);
  expect(after.kingdoms[1].troops).toHaveLength(1);
  expect(after.kingdoms[1].idle).toBe(before.kingdoms[1].idle-1);
  expect(after.kingdoms[0]).toEqual(before.kingdoms[0]);
 });
 it("transfers resources between kingdoms without changing the source state",()=>{
  const before=state();
  const after=applyRoomCommand(before,"11",{type:"trade",targetId:1,resource:"wood",amount:25},true);
  expect(after.kingdoms[0].resources.wood).toBe(before.kingdoms[0].resources.wood-25);
  expect(after.kingdoms[1].resources.wood).toBe(before.kingdoms[1].resources.wood+25);
  expect(before.kingdoms[0].resources.wood).toBe(230);
 });
 it("records resource requests and lets only the recipient accept them",()=>{
  const before=state();
  const requested=applyRoomCommand(before,"11",{type:"request",targetId:1,resource:"stone",amount:30},true);
  expect(requested.requests).toHaveLength(1);
  expect(requested.requests[0].status).toBe("pending");
  const accepted=applyRoomCommand(requested,"22",{type:"respondRequest",requestId:requested.requests[0].id,accept:true},false);
  expect(accepted.kingdoms[1].resources.stone).toBe(before.kingdoms[1].resources.stone-30);
  expect(accepted.kingdoms[0].resources.stone).toBe(before.kingdoms[0].resources.stone+30);
  expect(accepted.requests[0].status).toBe("accepted");
  expect(()=>applyRoomCommand(requested,"11",{type:"respondRequest",requestId:requested.requests[0].id,accept:true},true)).toThrow();
 });
 it("records royal letters and limits read receipts to their recipient",()=>{
  const before=state();
  const sent=applyRoomCommand(before,"11",{type:"letter",targetId:1,text:"پیشنهاد صلح و دادوستد"},true);
  expect(sent.letters).toHaveLength(1);
  expect(sent.letters[0].toUserId).toBe("22");
  expect(sent.letters[0].read).toBe(false);
  const read=applyRoomCommand(sent,"22",{type:"markLetter",letterId:sent.letters[0].id},false);
  expect(read.letters[0].read).toBe(true);
  expect(()=>applyRoomCommand(sent,"11",{type:"markLetter",letterId:sent.letters[0].id},true)).toThrow();
 });
 it("moves only the selected troop group when troop ids are supplied",()=>{
  let game=state();
  game=applyRoomCommand(game,"11",{type:"train",kind:"guard"},true);
  game=applyRoomCommand(game,"11",{type:"train",kind:"guard"},true);
  const [first,second]=game.kingdoms[0].troops;
  const secondStart={x:second.x,y:second.y};
  game=applyRoomCommand(game,"11",{type:"move",x:62,y:18,troopIds:[first.id]},true);
  game=applyRoomCommand(game,"11",{type:"endDay"},true);
  const troops=game.kingdoms[0].troops;
  expect(troops.find(t=>t.id===second.id)?.x).toBe(secondStart.x);
  expect(troops.find(t=>t.id===second.id)?.y).toBe(secondStart.y);
  expect(troops.find(t=>t.id===first.id)?.x).not.toBe(secondStart.x);
 });
 it("makes hunting lodges produce food and leather",()=>{
  const built=applyRoomCommand(state(),"11",{type:"build",kind:"hunt",x:26,y:23},true);
  const next=applyRoomCommand(built,"11",{type:"endDay"},true);
  expect(next.kingdoms[0].resources.food).toBeGreaterThan(built.kingdoms[0].resources.food);
  expect(next.kingdoms[0].resources.leather).toBeGreaterThan(built.kingdoms[0].resources.leather);
 });
 it("lets a defensive moat reduce abstract siege damage",()=>{
  let game=applyRoomCommand(state(),"22",{type:"build",kind:"moat",x:54,y:23},false);
  game=applyRoomCommand(game,"11",{type:"train",kind:"guard"},true);
  game=applyRoomCommand(game,"11",{type:"move",x:62,y:18},true);
  for(let day=0;day<5;day++)game=applyRoomCommand(game,"11",{type:"endDay"},true);
  game=applyRoomCommand(game,"11",{type:"siege",targetId:1},true);
  expect(game.kingdoms[1].fortification).toBe(95.5);
 });
 it("allows only the host to advance the shared day",()=>{
  expect(()=>applyRoomCommand(state(),"22",{type:"endDay"},false)).toThrow("میزبان");
  expect(applyRoomCommand(state(),"11",{type:"endDay"},true).day).toBe(2);
 });
 it("resolves a siege as abstract fortification damage",()=>{
  let game=applyRoomCommand(state(),"11",{type:"train",kind:"guard"},true);
  game=applyRoomCommand(game,"11",{type:"move",x:62,y:18},true);
  for(let day=0;day<5;day++)game=applyRoomCommand(game,"11",{type:"endDay"},true);
  game=applyRoomCommand(game,"11",{type:"siege",targetId:1},true);
  expect(game.kingdoms[1].fortification).toBe(95);
  expect(game.kingdoms[1].alive).toBe(true);
 });
});