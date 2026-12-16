'use strict';
// EX keeps its own wallet, retry points and deterministic draws. Only the
// permanent bestiary and the single suspended adventure are shared.
function climbRules(D,{roster,initial,enter,heal,effect,earn,pay,equip,price}){
  const {cast:C,things:T,ex:X}=D;
  const copy=v=>JSON.parse(JSON.stringify(v));
  const limits={skills:5,traits:8,items:6,coins:60,hp:60,atk:10};
  const kits=[
    {name:'おひるね組',armor:'scarf',skills:['wall'],items:['soda','blanket']},
    {name:'はねかえし組',armor:'pillow',skills:['nap'],items:['blanket','milk']},
    {name:'みつあつめ組',armor:'scarf',skills:['pour'],items:['jam','milk']}
  ];
  const travel=[D.lunch,D.charms,...Object.values(D.second.stops).map(x=>x.choices)];
  const gifts=r=>travel[(r.floor/10-1)%travel.length].filter(id=>!r.traits.includes(id));
  const protectedCount=(r,key)=>key==='items'?0:key==='skills'&&r.buddy?2:1;
  // An exchange is atomic, including multi-item event bundles. The indices
  // refer to the pre-purchase bag, so identical tools stay distinguishable.
  function exchange(r,goods){
    const key=({技:'skills',特性:'traits',道具:'items'})[T[goods[0]]?.kind];
    if(!key)return null;
    const count=goods.length+r[key].length-limits[key];
    return count>0?{key,count,first:protectedCount(r,key)}:null;
  }
  function receive(r,goods,remove=[]){
    if(goods.some(id=>!T[id]||r.traits.includes(id)||r.skills.includes(id)))return false;
    const swap=exchange(r,goods);
    if(!Array.isArray(remove)||remove.length!==(swap?.count||0)||new Set(remove).size!==remove.length)return false;
    if(swap){
      if(remove.some(i=>!Number.isInteger(i)||i<swap.first||i>=r[swap.key].length))return false;
      r[swap.key]=r[swap.key].filter((_,i)=>!remove.includes(i));
    }
    for(const id of goods)equip(r,id);
    return true;
  }
  function grow(r,size=0,atk=0){
    r.max=Math.min(r.baseHP+limits.hp,r.max+size);
    r.atk=Math.min(r.baseAtk+limits.atk,r.atk+atk);
  }
  // Replacing a late loadout shouldn't put a traveller back at floor-one strength.
  const kitTraits=[['layers','crust','comet','cider','tiara'],['rice','bud','doily','ribbon','wicker'],['spoonful','parfait','scepter','comet','cider']];
  function provisions(floor,index,course=D.ex){
    const {block,tier}=course.position(floor);
    return kitTraits[index].slice(0,Math.floor(block/2)+Number(tier>=6));
  }
  function setKit(r,index){
    const k=kits[index];
    r.weapon=D.weapons[index];r.armor=k.armor;r.items=[...k.items];
    const traits=r.trip.rules===1?[]:provisions(r.floor+1,index,D.course(r.trip));
    r.traits=[...new Set([C[r.hero].trait,...traits])];
    r.skills=[C[r.hero].skill,...r.buddy?[C[r.buddy].skill]:[]];
    for(const skill of k.skills)if(!r.skills.includes(skill))r.skills.push(skill);
  }
  function pack(s,trip,floor,{hero,buddy=null,kit=0,tasting='special'}){
    const ids=roster(s,3);
    if(!ids.includes(hero)||buddy!==null&&(!ids.includes(buddy)||hero===buddy)||!Number.isInteger(kit)||!kits[kit])return null;
    if(!['special','power'].includes(tasting))return null;
    const {hp,atk,flavor}=initial(s,hero,3,tasting);
    const point={trip,floor,hero,buddy,flavor,baseHP:hp,baseAtk:atk,max:hp,atk,coins:0,earned:0,spent:0};
    setKit(point,kit);
    return point;
  }
  function begin(s,point,count){
    const rec=s.ex[point.trip.mode];
    if(count){rec.runs++;s.runs++}
    rec.checkpoint=copy(point);
    s.run={...copy(point),chapter:3,hard:false,hp:point.max,joins:[],kills:0,snackTotal:0};
    advance(s);
    return true;
  }
  function available(s,mode){
    return D.exRoute.ready&&s.second.clears>0&&(mode==='normal'||mode==='encore'&&s.ex.normal.clears>0);
  }
  function depart(s,mode,config){
    if(!available(s,mode)||s.ex[mode].checkpoint)return false;
    const point=pack(s,X.journey(Math.floor(Math.random()*4294967296),mode),0,config);
    return !!point&&begin(s,point,true);
  }
  function retryEx(s,mode,kit=null){
    if(!available(s,mode)||!s.ex[mode].checkpoint)return false;
    const point=copy(s.ex[mode].checkpoint);
    if(kit!==null){
      if(!Number.isInteger(kit)||!kits[kit])return false;
      setKit(point,kit);
    }
    return begin(s,point,true);
  }
  function regroup(s,config){
    const r=s.run;
    if(r?.chapter!==3||r.phase!=='regroup')return false;
    const point=pack(s,r.trip,r.floor,config);
    return !!point&&begin(s,point,false);
  }
  function advance(s){
    const r=s.run,record=s.ex[r.trip.mode];
    if(D.course(r.trip).final(r.floor))return false;
    const previous=r.floor%10?r.room?.id||null:null;
    r.floor++;
    Object.assign(r,{phase:'route',previousEnemy:previous,room:null,loot:null,join:null,e:null,store:null,rerolls:0,
      prize:0,badge:0,energy:0,spark:0,cloud:0,history:[],regen:0,money:0});
    delete r.x;
    r.options=D.course(r.trip).route.rooms(r.trip,r.floor,previous);
    record.high=Math.max(record.high,r.floor);
    if(r.options.length===1)enter(s,r.options[0]);
    return true;
  }
  function checkpoint(s,id,remove){
    const r=s.run;
    if(r.phase!=='lunch'||id!=='keep'&&(!gifts(r).includes(id)||!receive(r,[id],remove)))return false;
    const rec=s.ex[r.trip.mode];
    rec.checkpoint=copy(Object.fromEntries(Object.keys(rec.checkpoint).map(key=>[key,r[key]])));
    return advance(s);
  }
  function daily(r){
    const pool=D.drops.道具;
    return pool[Math.floor(D.course(r.trip).random(r.trip,'store',r.floor)()*pool.length)];
  }
  const pool=[...Object.values(D.drops).flat(),...D.extras,...D.finalDrops,...D.second.drops,...D.second.upperDrops];
  function draw(r){
    const available=pool.filter(id=>![r.armor,r.weapon,...r.skills,...r.traits].includes(id));
    let choices=[];
    for(let i=0;i<=r.rerolls;i++){
      const roll=D.course(r.trip).random(r.trip,'reward',r.floor,i),prior=choices;
      choices=[];
      for(let j=0;j<3;j++){
        const group=available.filter(id=>j?choices.every(x=>T[x].kind!==T[id].kind):i||T[id].kind===r.room.focus);
        const fresh=group.filter(id=>!prior.includes(id)),options=fresh.length?fresh:group;
        choices.push(options[Math.floor(roll()*options.length)]);
      }
    }
    return choices;
  }
  function reroll(r){
    if(r.phase!=='reward'||!pay(r,price(r)))return false;
    r.rerolls++;r.loot=draw(r);return true;
  }
  function reward(s){
    const r=s.run,id=r.e.id,rec=s.ex[r.trip.mode];
    r.kills++;
    const book=D.regular.includes(id)?s:s.ex;
    book.beats[id]=(book.beats[id]||0)+1;
    const roll=D.course(r.trip).random(r.trip,'join',r.floor,book.beats[id])();
    const special=D.guests.special.includes(id),encore=r.trip.mode==='encore';
    if(special&&encore){
      rec.special??={};
      rec.special[id]=(rec.special[id]||0)+1;
    }
    const joins=special?encore:id==='archToge'||book.beats[id]>=3||roll<(r.room.boss?0.6:0.35);
    if(!book.open.includes(id)&&joins){
      book.open.push(id);r.joins.push(id);r.join=id;
    }
    r.money=Math.min(limits.coins-r.coins,(r.room.boss?5:r.room.elite?4:2)+effect(r,'cash'));
    earn(r,r.money);
    r.gained=!!r.room.elite&&r.atk<r.baseAtk+limits.atk;
    if(r.gained)grow(r,0,1);
    if(D.course(r.trip).final(r.floor)){
      rec.clears++;rec.checkpoint=null;r.phase='won';return;
    }
    if(r.room.boss){
      r.phase=r.floor%100?'lunch':'regroup';
      if(r.phase==='lunch')grow(r,6,1);
      r.hp=r.max;return;
    }
    r.store={daily:daily(r),sold:false};
    const was=r.hp;heal(r,12+effect(r,'after'));r.regen=r.hp-was;
    r.phase='reward';r.loot=draw(r);
  }
  function take(s,id,remove){
    const r=s.run;
    if(r.phase!=='reward')return false;
    if(id==='snack')heal(r,18);
    else if(!r.loot.includes(id)||!receive(r,[id],remove))return false;
    return advance(s);
  }
  function deal(r,q,goods,remove){
    if(!q||r.coins<(q.cost||0)||r.hp<=(q.pay||0)||!receive(r,goods,remove))return false;
    pay(r,q.cost||0);earn(r,Math.min(q.earn||0,limits.coins-r.coins));
    grow(r,q.size,q.atk);heal(r,(q.heal||0)-(q.pay||0));
    return true;
  }
  function buy(r,i,remove){
    if(r.phase!=='reward'||r.store.sold||!Number.isInteger(i)||i===0&&r.hp===r.max||
      i===2&&r.hp===r.max&&r.max===r.baseHP+limits.hp&&r.atk===r.baseAtk+limits.atk)return false;
    if(!deal(r,D.counter[i]?.[2],i===1?[r.store.daily]:[],remove))return false;
    return r.store.sold=true;
  }
  function visit(s,i,remove){
    const r=s.run;
    if(r.phase!=='event'||!Number.isInteger(i))return false;
    const q=D.events[r.room.event].options[i]?.[2];
    return deal(r,q,q?.goods||[],remove)&&advance(s);
  }
  return {available,depart,retryEx,regroup,checkpoint,reward,draw,daily,gifts,limits,kits,provisions,exchange,grow,take,buy,reroll,visit};
}
if(typeof module!=='undefined')module.exports=climbRules;
