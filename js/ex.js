'use strict';
// The length is a release setting, never a value chosen by the player.
function exChapter(last=1000){
  if(!Number.isSafeInteger(last)||last<100||last%100!==0)throw RangeError('EXは100階単位です。');
  const sections=last/100;
  // A suspended run lives in s.run. A retry point belongs to exactly one mode.
  const mode=()=>({runs:0,high:0,clears:0,checkpoint:null});
  const progress=()=>({normal:mode(),encore:mode(),open:[],seen:[],beats:{}});
  function floorKind(floor){
    if(!Number.isInteger(floor)||floor<1||floor>last)return null;
    return floor%100===0?'special':floor%10===0?'boss':'road';
  }
  // Persist these four values with both the run and its retry point.
  // Version 2 changes battle stats only. Keep the route stream compatible with v1.
  const rules=2;
  function accepts(trip){
    return trip?.last===last&&[1,rules].includes(trip.rules)&&['normal','encore'].includes(trip.mode)&&
      Number.isInteger(trip.seed)&&trip.seed>=0&&trip.seed<=0xffffffff;
  }
  function journey(seed,mode){
    const trip={seed,mode,last,rules};
    if(!accepts(trip))throw RangeError('EXの冒険を確認できません。');
    return trip;
  }
  // A small independent stream per purpose and index. Never advance Math.random
  // when inspecting a floor, resuming, shopping or replaying a fight.
  function random(trip,purpose,index,attempt=0){
    if(!accepts(trip))throw RangeError('EXの抽選設定が一致しません。');
    let state=trip.seed;
    for(const c of [1,last,trip.mode,purpose,index,attempt].join('/')){
      state=Math.imul(state^c.charCodeAt(0),16777619);
    }
    return ()=>{
      state=(state+0x9e3779b9)>>>0;
      let z=Math.imul(state^(state>>>16),0x85ebca6b);
      z=Math.imul(z^(z>>>13),0xc2b2ae35);
      return ((z^(z>>>16))>>>0)/4294967296;
    };
  }
  function position(floor){
    const kind=floorKind(floor);
    if(!kind)return null;
    const section=Math.floor((floor-1)/100),block=Math.floor((floor-1)%100/10);
    const tier=sections===1?0:Math.round(9*section/(sections-1));
    return {kind,section,block,tier,nextBoss:Math.ceil(floor/10)*10,final:floor===last};
  }
  // Calibrate against the position inside a section and a 0..9 progression tier.
  // Growing the tower must never inflate guard, healing or base damage without bound.
  function stats(trip,floor,bulk,elite=false){
    const p=position(floor);
    if(!p||!accepts(trip))throw RangeError('EXの階を確認できません。');
    const {tier,block,kind}=p;
    const hp=kind==='special'?800+tier*70:kind==='boss'?470+tier*32+block*20:
      136+tier*7+block*4+bulk+(elite?32:0);
    const power=26+tier+Math.floor(block/3)+(elite?2:0)+(trip.mode==='encore'?2:0);
    // Preserve battles started in the development build, including their enemy maximum.
    const scale=trip.rules===1?1:kind==='road'?1.06:kind==='boss'?1.4:1.35;
    const bonus=trip.rules===1?0:block===0&&kind==='road'?-1:2+Math.floor(tier/3);
    return {hp:Math.round(hp*scale),power:power+bonus,guard:34+Math.floor(block*2/3),shield:14+block+tier,heal:12+block+tier,
      pressure:kind==='road'?7:kind==='boss'?13:19};
  }
  // Repartition the groups if the release length changes. Do not drop the last groups.
  function routes({bosses,special=[],groups,limited=[],focus}){
    const reserved=[...bosses,...special,...limited];
    if(bosses.length<3||![0,2].includes(special.length)||new Set(reserved).size!==reserved.length||
       !groups.length||groups.some(g=>new Set(g).size<3||g.some(id=>reserved.includes(id)))||
       new Set(focus).size<2)throw Error('EXの出現候補を確認してください。');
    const pools=Array.from({length:sections},(_,i)=>{
      const start=Math.floor(i*groups.length/sections),end=Math.floor((i+1)*groups.length/sections);
      return [...new Set(groups.slice(start,Math.max(start+1,end)).flat())];
    });
    function deck(trip,cycle){
      const cards=[...bosses],roll=random(trip,'deck',cycle);
      for(let i=cards.length-1;i>0;i--){
        const j=Math.floor(roll()*(i+1));
        [cards[i],cards[j]]=[cards[j],cards[i]];
      }
      return cards;
    }
    function bossAt(trip,floor){
      const kind=floorKind(floor);
      if(kind==='special'){
        if(!special.length)throw Error('百階のボスが未登録です。');
        return special[Math.floor(random(trip,'special',floor)()*2)];
      }
      if(kind!=='boss')return null;
      const i=floor/10-Math.floor(floor/100)-1,cycle=Math.floor(i/bosses.length);
      const cards=deck(trip,cycle);
      // The boundary swap never touches the final card, so only one prior deck is needed.
      if(cycle&&cards[0]===deck(trip,cycle-1).at(-1))[cards[0],cards[1]]=[cards[1],cards[0]];
      return cards[i%cards.length];
    }
    function rooms(trip,floor,previous=null){
      const p=position(floor);
      if(!p)return null;
      if(p.kind!=='road')return [{id:bossAt(trip,floor),boss:true}];
      const roll=random(trip,'rooms',floor);
      const pick=pool=>pool[Math.floor(roll()*pool.length)];
      const group=pools[p.section],all=trip.mode==='encore'?group.concat(limited):group;
      const a={id:pick(all.filter(id=>id!==previous)),focus:pick(focus)};
      if(floor===1)return [a];
      const digit=floor%10;
      if(digit===9)return [a,{event:'table'}];
      if(digit===3||digit===6)return [a,{event:pick(['clock','basket','icebox','caramel','shop'])}];
      const elite=digit===4||digit===8;
      const b={id:pick((elite?group:all).filter(id=>id!==a.id&&id!==previous)),focus:pick(focus.filter(x=>x!==a.focus))};
      if(elite)b.elite=true;
      return [a,b];
    }
    return {bossAt,rooms,ready:special.length===2};
  }
  return Object.freeze({
    last,sections,roads:last-last/10,bossCount:last/10-sections,specialCount:sections,
    floorKind,final:floor=>floor===last,progress,accepts,journey,random,position,stats,routes
  });
}
if(typeof module!=='undefined')module.exports=exChapter;
