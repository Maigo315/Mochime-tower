'use strict';
// Only game data is portable. Never interpret imported text as HTML or executable code.
const Saves=((D)=>{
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
  function hero(v){known(v,D.cast)}
  function thing(id,kind){known(id,D.things);if(kind)requireValue(D.things[id].kind===kind)}
  function room(v){
    obj(v);
    if(v.event){known(v.event,D.events);return}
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
  function validate(s){
    obj(s);upgradeFirst(s);
    if(s.version===2){
      s.version=3;s.legacy20=s.wins;s.wins=0;s.heroes=[];
      if(s.run?.phase==='won'&&s.run.floor===20){
        const r=s.run;
        r.phase='lunch';r.max+=20;r.hp=r.max;r.atk+=2;delete r.dessert;
      }
    }
    requireValue(s.version===3);int(s.legacy20);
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
    const r=s.run;if(r===null)return s;
    obj(r);hero(r.hero);requireValue(s.open.includes(r.hero)&&typeof r.hard==='boolean');
    requireValue(['fight','route','event','reward','lunch','lost','won'].includes(r.phase));
    int(r.floor,1,D.last);int(r.max,1,2000);int(r.hp,r.phase==='lost'?0:1,r.max);
    int(r.atk,1,1000);int(r.energy,0,5);
    for(const k of ['coins','earned','spent','kills','rerolls'])int(r[k],0,5000);
    requireValue(r.earned===r.coins+r.spent);
    for(const k of ['money','regen','boost','cover','prep'])if(k in r)int(r[k],0,5000);
    if(r.pickWeapon!==undefined)requireValue(D.weapons.includes(r.pickWeapon));
    if(r.pickItem!==undefined)requireValue(D.supplies.includes(r.pickItem));
    thing(r.weapon,'武器');if(r.armor!==null)thing(r.armor,'防具');
    list(r.items,x=>thing(x,'道具'));
    list(r.skills,x=>thing(x,'技'),100,true);
    list(r.traits,x=>thing(x,'特性'),100,true);
    requireValue(r.skills.includes(D.cast[r.hero].skill)&&r.traits.includes(D.cast[r.hero].trait));
    list(r.joins,hero,100,true);if(r.join!=null)hero(r.join);
    list(r.history,word,300);if('dessert' in r)word(r.dessert);
    list(r.options,room,2);requireValue(r.options.length===2);
    if(r.room)room(r.room);
    if(r.phase==='event')known(r.room.event,D.events);
    if(r.phase==='route')requireValue(!D.bosses[r.floor]&&r.options.some(x=>x.id));
    if(['fight','lost','reward','won','lunch'].includes(r.phase)){
      const e=r.e;obj(e);hero(e.id);
      requireValue(e.id===r.room.id&&(!D.bosses[r.floor]? !r.room.boss&&!Object.values(D.bosses).includes(e.id):D.bosses[r.floor]===e.id&&r.room.boss));
      int(e.max,1,5000);int(e.hp,0,e.max);
      for(const k of ['syrup','shield','step','bonus'])int(e[k],0,10000);
      int(e.turn,1,1000);requireValue(typeof e.rage==='boolean');
      if(e.id==='fox')int(e.lights,0,9);
      if(e.id==='seraph'){
        list(e.chimes,k=>requireValue(['hit','guard','skill'].includes(k)),2);
        requireValue(e.step===e.turn-1&&e.step%3===e.chimes.length);
      }else requireValue(e.chimes===undefined);
      if(r.phase==='fight'){requireValue(e.hp>0);for(const k of ['boost','cover','prep'])int(r[k],0,5000)}
      if(r.phase==='lost')requireValue(!r.hp);
      if(r.phase==='lunch')requireValue([10,20].includes(r.floor)&&!e.hp);
      if(r.phase==='won')requireValue(r.floor===D.last&&!e.hp&&typeof r.dessert==='string');
      if(r.phase==='reward'){
        requireValue(!e.hp&&!r.room.boss&&r.floor<D.last);
        list(r.loot,x=>thing(x),3,true);requireValue(r.loot.length===3);
        int(r.money);int(r.regen);
        obj(r.store);thing(r.store.daily,'道具');requireValue(typeof r.store.sold==='boolean');
      }
    }
    return s;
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
    return JSON.stringify({format,version:1,created:new Date().toISOString(),checksum:checksum(state),state});
  }
  function decode(text){
    const file=parse(text);obj(file);
    requireValue(file.format===format&&file.version===1&&file.state&&checksum(file.state)===file.checksum);
    return validate(file.state);
  }
  function local(text){return validate(parse(text))}
  return {key,limit,encode,decode,local,validate};
})(typeof module==='undefined'?TowerData:require('./data.js'));
if(typeof module!=='undefined')module.exports=Saves;
