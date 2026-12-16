'use strict';
// Only game data is portable. Never interpret imported text as HTML or executable code.
const Saves=((D,G)=>{
  const key='mochime-tower-v1',format='mochime-tower/save',limit=256*1024;
  function requireValue(ok){if(!ok)throw Error('セーブの内容を確認できません。')}
  function int(v,min=0,max=1e8){requireValue(Number.isSafeInteger(v)&&v>=min&&v<=max)}
  function obj(v){requireValue(v!==null&&typeof v==='object'&&!Array.isArray(v))}
  function word(v){requireValue(typeof v==='string'&&v.length<=1024&&!/[<>&"'\x00-\x1f]/.test(v))}
  function list(v,fn,n=100,unique=false){
    requireValue(Array.isArray(v)&&v.length<=n);
    if(unique)requireValue(new Set(v).size===v.length);
    v.forEach(x=>fn(x));
  }
  function known(v,map){requireValue(typeof v==='string'&&Object.hasOwn(map,v))}
  // The live dictionaries will also contain EX-only IDs. They cannot appear in old records.
  const heroes=new Set(D.regular),goods=new Set(D.regularThings),events=new Set(D.regularEvents);
  function hero(v){requireValue(heroes.has(v))}
  function thing(id,kind){requireValue(goods.has(id));if(kind)requireValue(D.things[id].kind===kind)}
  function room(v){
    obj(v);
    if(v.event){requireValue(events.has(v.event));return}
    hero(v.id);
    if(v.focus!==undefined)known(v.focus,D.drops);
    for(const k of ['elite','boss'])if(k in v)requireValue(typeof v[k]==='boolean');
  }
  // The old release ended on the rooftop. An unclosed victory can still continue.
  function upgradeFirst(s){
    if(s.version!==1)return;
    s.version=2;s.legacy=s.wins;s.wins=0;
    const r=s.run;
    if(!r)return;
    Object.assign(r,{spent:0,earned:r.coins,rerolls:0,store:r.phase==='reward'?{sold:false,daily:'soda'}:null});
    if(r.phase==='won'&&r.floor===10){
      r.phase='lunch';r.max+=18;r.hp=r.max;r.atk+=2;
    }
  }
  function upgradeThird(s){
    if(s.version!==3)return;
    s.version=4;
    s.second=G.profile().second;
    list(s.heroes,hero,100,true);
    s.second.earned=D.second.awards.first*s.heroes.length;
    if(s.run){
      Object.assign(s.run,{chapter:1,buddy:null,flavor:null,snackTotal:0,badge:0,prize:0,spark:0,cloud:0});
      // A saved victory already counts towards the retroactive award.
    }
  }
  function upgradeFourth(s){
    if(s.version!==4)return;
    const r=s.run,b=s.second;
    obj(b);int(b.high,0,30);
    // v4 already paid for toge and counted the win. Only grant the new rest.
    if(r?.chapter===2&&r.phase==='won'){
      requireValue(r.floor===30&&r.e?.id==='toge'&&r.e.hp===0&&r.dessert==='いちごプリン'&&b.wins&&b.marks?.[r.hero]===30);
      int(r.max,1,2000);int(r.hp,1,r.max);int(r.atk,1,1000);
      G.rest(r);delete r.dessert;
    }
    b.clears=0;s.version=5;
  }
  function upgradeFifth(s){
    if(s.version!==5)return;
    requireValue(!Object.hasOwn(s,'ex'));
    s.ex=D.ex.progress();
    s.version=6;
  }
  const X=D.ex,L=G.ex.limits;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function bossState(e){
      if(e.id==='fox')int(e.lights,0,9);
      if(e.id==='tree')int(e.apples,0,Math.min(e.step,3));
      if(e.id==='silverKing'){
        int(e.foil,0,4);int(e.exposed,0,2);
        requireValue((e.foil===0)===(e.exposed>0)&&e.foil>=4-e.step*2);
      }
      if(e.id==='archToge'){
        int(e.share,0,6);requireValue(e.step!==0||e.share===2);
      }
      if(e.id==='seraph'){
        list(e.chimes,k=>requireValue(['hit','guard','skill'].includes(k)),2);
        requireValue(e.step===e.turn-1&&e.step%3===e.chimes.length);
      }else requireValue(e.chimes===undefined);
  }
  function trip(t,mode){
    obj(t);requireValue(Object.keys(t).length===4&&D.course(t).accepts(t)&&t.mode===mode);
  }
  function loadout(s,r){
    const allowed=G.roster(s,3);
    requireValue(allowed.includes(r.hero)&&(r.buddy===null||r.buddy!==r.hero&&allowed.includes(r.buddy)));
    const c=D.cast[r.hero],food=s.second.pantry[r.hero]?.owned||[];
    if(D.guests.ids.includes(r.hero))requireValue(['special','power'].includes(r.flavor)&&r.baseHP===c.hp+80);
    else{
      requireValue(r.flavor===null||['power','special'].includes(r.flavor)&&food.includes(r.flavor));
      requireValue(r.baseHP===c.hp+72||r.baseHP===c.hp+80&&food.includes('bun'));
    }
    requireValue(r.baseAtk===c.atk+12+Number(r.flavor==='power'));
    int(r.max,r.baseHP,r.baseHP+L.hp);int(r.atk,r.baseAtk,r.baseAtk+L.atk);
    int(r.coins,0,L.coins);int(r.earned,0,2000);int(r.spent,0,r.earned);
    requireValue(r.earned-r.spent===r.coins);
    function item(id,kind){known(id,D.things);requireValue(D.things[id].kind===kind)}
    item(r.weapon,'武器');item(r.armor,'防具');
    list(r.items,id=>item(id,'道具'),L.items);
    list(r.skills,id=>item(id,'技'),L.skills,true);
    list(r.traits,id=>item(id,'特性'),L.traits,true);
    requireValue(r.skills[0]===c.skill&&r.traits[0]===c.trait&&(!r.buddy||r.skills[1]===D.cast[r.buddy].skill));
  }
  function exProgress(s){
    const ex=s.ex;obj(ex);requireValue(Object.keys(ex).length===5);
    const guests=D.guests;
    const guest=id=>requireValue(guests.ids.includes(id));
    list(ex.seen,guest,30,true);list(ex.open,guest,30,true);
    obj(ex.beats);obj(ex.encore);
    const specials=ex.encore.special||{};
    obj(specials);
    for(const [id,n] of Object.entries(specials)){
      requireValue(guests.special.includes(id)&&ex.encore.high>=100&&ex.open.includes(id));
      int(n,1,ex.beats[id]);
    }
    for(const id of ex.seen){
      requireValue(ex.normal.runs&&(!guests.limited.includes(id)||ex.encore.runs));
      if(guests.special.includes(id))requireValue(ex.normal.high>=100);
    }
    for(const [id,n] of Object.entries(ex.beats)){
      requireValue(ex.seen.includes(id));int(n,1);
      if(n>=3&&!guests.special.includes(id))requireValue(ex.open.includes(id));
    }
    for(const id of ex.open)requireValue(ex.beats[id]&&(!guests.special.includes(id)||specials[id]));
    for(const name of ['normal','encore']){
      const m=ex[name];obj(m);requireValue(Object.keys(m).length===(name==='encore'&&m.special?5:4));
      int(m.runs);int(m.clears,0,m.runs);int(m.high,0,D.maxRecord);
      requireValue(!!m.high===!!m.runs&&(!m.runs||G.ex.available(s,name))&&(!m.clears||m.high>=X.last));
      const p=m.checkpoint;
      if(p===null){requireValue(!m.runs||m.clears);continue}
      obj(p);requireValue(m.runs>m.clears);
      const keys='trip floor hero buddy flavor baseHP baseAtk max atk coins earned spent weapon armor traits items skills'.split(' ');
      requireValue(Object.keys(p).length===keys.length&&keys.every(k=>Object.hasOwn(p,k)));
      trip(p.trip,name);int(p.floor,0,Math.min(p.trip.last,m.high)-1);requireValue(p.floor%10===0);
      loadout(s,p);
    }
    requireValue(ex.normal.runs+ex.encore.runs+s.second.runs<=s.runs);
  }
  function exRun(s,r){
    trip(r.trip,r.trip?.mode);
    const rec=s.ex[r.trip.mode],p=rec.checkpoint;
    requireValue(rec.runs&&r.hard===false&&!r.snackTotal&&!r.prize&&!r.badge);
    int(r.floor,1,Math.min(r.trip.last,rec.high));loadout(s,r);
    if(r.phase==='won')requireValue(D.course(r.trip).final(r.floor)&&rec.clears&&p===null);
    else{
      requireValue(p&&same(p.trip,r.trip)&&p.floor===10*Math.floor((r.floor-1)/10));
      for(const k of ['hero','buddy','baseHP','baseAtk','flavor'])requireValue(p[k]===r[k]);
      for(const k of ['max','atk','spent','earned'])requireValue(r[k]>=p[k]);
    }
    int(r.hp,0,r.max);requireValue((r.hp===0)===(r.phase==='lost'));
    int(r.kills,0,100);int(r.rerolls,0,6);
    int(r.energy,0,5);int(r.spark,0,3);int(r.cloud,0,1000);
    list(r.history,word,300);
    list(r.joins,x=>requireValue(G.roster(s,3).includes(x)),100,true);
    requireValue(r.join===null||r.joins.includes(r.join));
    if(r.previousEnemy!==null)known(r.previousEnemy,D.cast);
    const choices=D.course(r.trip).route.rooms(r.trip,r.floor,r.previousEnemy);
    requireValue(same(choices,r.options));
    if(r.phase==='route')requireValue(choices.length===2&&r.room===null);
    else requireValue(choices.some(room=>same(room,r.room)));
    if(r.phase!=='reward')requireValue(r.store===null&&r.loot===null&&r.rerolls===0);
    if(r.phase==='route'||r.phase==='event'){
      requireValue(r.e===null&&(r.phase==='route'||!!r.room.event));return;
    }
    const e=r.e;obj(e);
    requireValue(e.id===r.room.id&&!!e.id);
    requireValue(e.max===D.course(r.trip).stats(r.trip,r.floor,D.cast[e.id].bulk,r.room.elite).hp);
    int(e.hp,0,e.max);int(e.turn,1,1000);int(e.step,0,e.turn-1);
    for(const k of ['syrup','shield','bonus'])int(e[k],0,10000);
    for(const k of ['boost','cover','prep','regen','money'])int(r[k],0,1000);
    requireValue(typeof r.rescued==='boolean'&&[null,'hit','guard','skill'].includes(r.previous));
    requireValue(e.rage===false?e.step===e.turn-1:e.rage===true&&e.id==='king'&&e.step<e.turn-1);
    bossState(e);
    obj(r.x);int(r.x.rest,0,2);int(r.x.parcel,0,12);int(r.x.discount,0,1);requireValue([0,12].includes(r.x.gust));
    int(r.x.lastPower,0,500);int(r.x.sugar,0,e.id==='tea'?3:0);
    requireValue(r.x.pillow===0||e.id==='dream'&&[12,36].includes(r.x.pillow)&&[2,3].includes(e.turn%4));
    requireValue(Object.keys(r.x).length===Object.keys(G.tactics.start()).length);
    if(r.phase==='fight'||r.phase==='lost'){requireValue(e.hp>0);return}
    requireValue(e.hp===0&&e.turn>1);
    if(r.phase==='won')return;
    requireValue(!D.course(r.trip).final(r.floor));
    if(r.room.boss){
      requireValue(r.hp===r.max&&r.phase===(r.floor%100?'lunch':'regroup'));return;
    }
    requireValue(r.phase==='reward'&&same(r.loot,G.ex.draw(r)));
    obj(r.store);requireValue(r.store.daily===G.ex.daily(r)&&typeof r.store.sold==='boolean');
  }
  function progress(s){
    const b=s.second;obj(b);obj(b.marks);obj(b.pantry);
    int(b.runs);int(b.high,0,D.second.last);int(b.wins,0,b.runs);int(b.earned,0,1e12);
    int(b.clears,0,b.wins);
    requireValue(b.runs<=s.runs&&(!b.runs||s.wins>0));
    const marks=Object.values(b.marks);
    requireValue(!!b.wins===marks.some(n=>n>=30)&&!!b.clears===marks.includes(D.second.last));
    requireValue(!b.clears||s.open.includes('archToge'));
    let guaranteed=s.heroes.length*D.second.awards.first;
    for(const [id,n] of Object.entries(b.marks)){
      int(n,10,D.second.last);
      requireValue(s.open.includes(id)&&Object.hasOwn(D.second.bosses,n)&&n<=b.high);
      for(let f=10;f<=n;f+=10)guaranteed+=D.second.awards[f];
    }
    for(const [id,plate] of Object.entries(b.pantry)){
      requireValue(s.wins&&s.open.includes(id));obj(plate);
      list(plate.owned,k=>known(k,D.second.prices),3,true);
      requireValue(plate.owned.length>0&&(plate.active===null?plate.owned.every(x=>x==='bun'):
        plate.active!=='bun'&&plate.owned.includes(plate.active)));
    }
    requireValue(b.earned>=guaranteed&&G.balance(s)>=0&&(s.wins||!b.earned));
  }
  function validate(s){
    obj(s);upgradeFirst(s);
    if(s.version===2){
      s.version=3;s.legacy20=s.wins;s.wins=0;s.heroes=[];
      if(s.run?.phase==='won'&&s.run.floor===20){
        const r=s.run;
        r.phase='lunch';r.max+=20;r.hp=r.max;r.atk+=2;delete r.dessert;
      }
    }
    upgradeThird(s);
    upgradeFourth(s);
    upgradeFifth(s);
    requireValue(s.version===6);int(s.legacy20);
    for(const k of ['runs','wins','legacy'])int(s[k]);
    int(s.high,0,D.last);int(s.hardWins??0);
    requireValue(typeof s.sound==='boolean'&&(!('music' in s)||typeof s.music==='boolean'));
    list(s.open,hero,100,true);list(s.seen,hero,100,true);
    requireValue(D.starters.every(id=>s.open.includes(id)));
    list(s.heroes,id=>{hero(id);requireValue(s.open.includes(id))},100,true);
    if(s.lastHero!==undefined)requireValue(s.heroes.includes(s.lastHero));
    if(s.photos!==undefined){
      obj(s.photos);
      for(const [id,photo] of Object.entries(s.photos)){
        requireValue(s.heroes.includes(id));obj(photo);
        list(photo.guests,hero,6,true);
        requireValue(photo.guests.length===6&&!photo.guests.includes(id)&&typeof photo.hard==='boolean');
        word(photo.dessert);
      }
    }
    obj(s.beats);for(const [id,n] of Object.entries(s.beats)){hero(id);int(n)}
    progress(s);exProgress(s);
    if(s.run!==null)validateRun(s,s.run);
    return s;
  }
  function validateRun(s,r){
    obj(r);if(r.chapter===3)return exRun(s,r);
    hero(r.hero);requireValue(s.open.includes(r.hero)&&typeof r.hard==='boolean');
    int(r.chapter,1,2);
    const back=r.chapter===2,{bosses,last}=D.chapter(r.chapter);
    requireValue(!back||s.wins&&!r.hard&&s.second.runs&&s.second.high>=r.floor);
    requireValue(r.buddy===null||back&&s.open.includes(r.buddy)&&r.buddy!==r.hero);
    requireValue(r.flavor===null||back&&['special','power'].includes(r.flavor)&&s.second.pantry[r.hero]?.owned.includes(r.flavor));
    int(r.spark,0,3);int(r.cloud,0,1000);int(r.snackTotal,0,10000);int(r.prize,0,back?60:30);int(r.badge,0,back?240:35);
    requireValue(r.snackTotal<=s.second.earned&&r.snackTotal>=r.prize+r.badge);
    requireValue(['fight','route','event','reward','lunch','lost','won'].includes(r.phase));
    int(r.floor,1,last);int(r.max,1,2000);int(r.hp,r.phase==='lost'?0:1,r.max);
    if(back&&r.floor>30)requireValue(s.second.marks[r.hero]>=10*Math.floor((r.floor-1)/10));
    int(r.atk,1,1000);int(r.energy,0,5);
    for(const k of ['coins','earned','spent','kills','rerolls'])int(r[k],0,5000);
    requireValue(r.earned===r.coins+r.spent);
    for(const k of ['money','regen','boost','cover','prep'])if(k in r)int(r[k],0,5000);
    if(r.pickWeapon!==undefined)requireValue(D.weapons.includes(r.pickWeapon));
    if(r.pickItem!==undefined)requireValue(D.supplies.includes(r.pickItem));
    thing(r.weapon,'武器');if(r.armor!==null)thing(r.armor,'防具');
    list(r.items,x=>thing(x,'道具'));
    list(r.skills,x=>thing(x,'技'),100,true);
    if(r.buddy)requireValue(r.skills.includes(D.cast[r.buddy].skill));
    list(r.traits,x=>thing(x,'特性'),100,true);
    for(const [floor,stop] of Object.entries(D.second.stops)){
      const chosen=stop.choices.filter(id=>r.traits.includes(id));
      requireValue(chosen.length===Number(r.floor>Number(floor)));
    }
    requireValue(r.skills.includes(D.cast[r.hero].skill)&&r.traits.includes(D.cast[r.hero].trait));
    list(r.joins,hero,100,true);if(r.join!=null)hero(r.join);
    list(r.history,word,300);if('dessert' in r)word(r.dessert);
    list(r.options,room,2);requireValue(r.options.length===2);
    if(r.room)room(r.room);
    if(r.phase==='event'){requireValue(!bosses[r.floor]);known(r.room.event,D.events)}
    if(r.phase==='route')requireValue(!bosses[r.floor]&&r.options.some(x=>x.id)&&r.options.every(x=>x.event||
      !x.boss&&!Object.values(bosses).includes(x.id)&&(back?D.second.groups[Math.floor((r.floor-1)/10)].includes(x.id):D.second.original.includes(x.id))));
    if(['fight','lost','reward','won','lunch'].includes(r.phase)){
      const e=r.e;obj(e);hero(e.id);
      requireValue(e.id===r.room.id&&(!bosses[r.floor]? !r.room.boss&&!Object.values(bosses).includes(e.id)&&
        (back?D.second.groups[Math.floor((r.floor-1)/10)].includes(e.id):D.second.original.includes(e.id)):bosses[r.floor]===e.id&&r.room.boss));
      int(e.max,1,5000);int(e.hp,0,e.max);
      for(const k of ['syrup','shield','step','bonus'])int(e[k],0,10000);
      int(e.turn,1,1000);requireValue(typeof e.rage==='boolean');
      if(back)requireValue(!e.rage&&e.step===e.turn-1);
      bossState(e);
      if(r.phase==='fight'){requireValue(e.hp>0);for(const k of ['boost','cover','prep'])int(r[k],0,5000)}
      if(r.phase==='lost')requireValue(!r.hp);
      if(r.phase==='lunch')requireValue(r.room.boss&&r.floor<last&&!e.hp&&(!back||s.second.marks[r.hero]>=r.floor));
      if(r.phase==='won')requireValue(r.floor===last&&!e.hp&&typeof r.dessert==='string'&&(!back||s.second.clears&&s.second.marks[r.hero]===last));
      if(r.phase==='reward'){
        requireValue(!e.hp&&!r.room.boss&&r.floor<last);
        list(r.loot,x=>thing(x),3,true);requireValue(r.loot.length===3);
        int(r.money);int(r.regen);
        obj(r.store);thing(r.store.daily,'道具');requireValue(typeof r.store.sold==='boolean');
      }
    }
  }
  function parse(text){
    requireValue(typeof text==='string'&&text.length<=limit);
    return JSON.parse(text,(k,v)=>{
      requireValue(k!=='__proto__'&&k!=='constructor'&&k!=='prototype');
      if(typeof v==='string')word(v);
      return v;
    });
  }
  // Accidental damage detection, not authentication.
  function checksum(state){
    const text=JSON.stringify(state);
    let h=2166136261;
    for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
    return (h>>>0).toString(16).padStart(8,'0');
  }
  function encode(state){
    validate(state);
    const text=JSON.stringify({format,version:1,created:new Date().toISOString(),checksum:checksum(state),state});
    requireValue(text.length<=limit);
    return text;
  }
  function encodeFile(state){
    const text=encode(state);
    requireValue(new TextEncoder().encode(text).byteLength<=limit);
    return text;
  }
  function decode(text){
    const file=parse(text);obj(file);
    requireValue(file.format===format&&file.version===1&&file.state&&checksum(file.state)===file.checksum);
    return validate(file.state);
  }
  function local(text){return validate(parse(text))}
  return {key,limit,encode,encodeFile,decode,local,validate};
})(typeof module==='undefined'?TowerData:require('./data.js'),typeof module==='undefined'?Tower:require('./engine.js'));
if(typeof module!=='undefined')module.exports=Saves;
