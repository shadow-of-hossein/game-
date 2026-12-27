export type ResourceBag = { gold:number; wood:number; stone:number; iron:number; food:number; leather:number };
export type ResourceCost = Partial<ResourceBag>;
export type EconomyInput = {
  resources: ResourceBag;
  population: number;
  ration: number;
  tax: number;
  production: ResourceCost;
  comfort: number;
  morale: number;
};
export function canAfford(resources:ResourceBag,cost:ResourceCost):keyof ResourceBag|null{
  for(const key of Object.keys(cost) as (keyof ResourceBag)[])if(resources[key]<(cost[key]||0))return key;
  return null;
}
export function chargeResources(resources:ResourceBag,cost:ResourceCost):ResourceBag|null{
  if(canAfford(resources,cost))return null;
  const next={...resources};
  for(const key of Object.keys(cost) as (keyof ResourceBag)[])next[key]-=cost[key]||0;
  return next;
}
export function advanceEconomy(input:EconomyInput):{resources:ResourceBag;morale:number}{
  const resources={...input.resources};
  for(const key of Object.keys(input.production) as (keyof ResourceBag)[])resources[key]+=input.production[key]||0;
  const foodUse=Math.max(0,input.population)*Math.max(0,input.ration)*0.025;
  resources.food=Math.max(0,resources.food-foodUse);
  resources.gold=Math.max(0,resources.gold+input.tax*1.6);
  const morale=input.resources.food+ (input.production.food||0) - foodUse <= 0
    ? Math.max(0,input.morale-2.2)
    : Math.min(100,input.morale+0.12+Math.max(0,input.comfort)*0.14);
  return {resources,morale};
}
export function moveToward(from:{x:number;y:number},to:{x:number;y:number},speed:number):{x:number;y:number;arrived:boolean}{
  const dx=to.x-from.x,dy=to.y-from.y,distance=Math.hypot(dx,dy);
  if(distance<=Math.max(0,speed))return{x:to.x,y:to.y,arrived:true};
  if(distance===0)return{x:to.x,y:to.y,arrived:true};
  const step=Math.max(0,speed)/distance;
  return{x:from.x+dx*step,y:from.y+dy*step,arrived:false};
}
export function resolveFortification(current:number,pressure:number):{fortification:number;captured:boolean}{
  const fortification=Math.max(0,current-Math.max(0,pressure)*0.45);
  return {fortification,captured:fortification===0};
}
