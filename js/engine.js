'use strict';
const Tower = ((D)=>{
  const {things:T,cast:C}=D, pick=a=>a[Math.floor(Math.random()*a.length)];
  const cap=(n,m)=>Math.max(0,Math.min(m,n));
  const B=D.second;
  const unlocked=(s,n)=>n===1||n===2&&s.wins>0||n===3&&s.second.clears>0;
  const playable=(s,n)=>unlocked(s,n)&&(n!==3||D.exRoute.ready);
  const roster=(s,n)=>unlocked(s,n)?s.open.filter(id=>D.regular.includes(id)).concat(n===3?s.ex.open:[]):[];
  const bossAt=(n,floor,trip)=>n===3?D.course(trip).route.bossAt(trip,floor):D.chapter(n)?.bosses?.[floor];
  const exStats=r=>D.course(r.trip).stats(r.trip,r.floor,C[r.room.id].bulk,r.room.elite);
  const profile=()=>({version:6,legacy:0,legacy20:0,heroes:[],open:[...D.starters],seen:[],beats:{},runs:0,wins:0,high:0,sound:true,run:null,
    second:{earned:0,marks:{},pantry:{},runs:0,high:0,wins:0,clears:0},ex:D.ex.progress()});
  const effect=(r,k)=>[r.armor,...r.traits].reduce((n,id)=>n+(T[id]?.[k]||0),r.flavor==='special'?(B.recipes[r.hero]||D.guests.recipes[r.hero]).effects[k]||0:0);
  // The wallet is derived from permanent purchases, never from a run's coins.
  const balance=s=>s.second.earned-Object.values(s.second.pantry).reduce((sum,p)=>sum+p.owned.reduce((n,id)=>n+B.prices[id],0),0);
  function feed(s,hero,id){
    if(!roster(s,2).includes(hero)||!Object.hasOwn(B.prices,id))return false;
    const plate=s.second.pantry[hero]||{owned:[],active:null};
    if(!plate.owned.includes(id)){
      if(balance(s)<B.prices[id])return false;
      plate.owned.push(id);
    }
    if(id!=='bun')plate.active=id;
    s.second.pantry[hero]=plate;
    return true;
  }
  function initial(s,hero,chapter,tasting='special'){
    const c=C[hero],plate=chapter>=2?s.second.pantry[hero]:null;
    if(chapter===3&&D.guests.ids.includes(hero))return {hp:c.hp+80,atk:c.atk+12+Number(tasting==='power'),flavor:tasting};
    if(chapter===3){const base=initial(s,hero,2);return {...base,hp:base.hp+72,atk:base.atk+12}}
    return {hp:c.hp+(plate?.owned.includes('bun')?8:0),atk:c.atk+(plate?.active==='power'?1:0),flavor:plate?.active||null};
  }
  function points(r,room){
    if(r.chapter===3)return 0;
    const tier=Math.ceil(r.floor/10);
    return tier*(r.chapter===2?2:1)*(room.boss?5:room.elite?2:1);
  }
  function award(s,r){
    const first=r.chapter===1&&r.floor===D.last&&!s.heroes.includes(r.hero);
    if(!s.wins&&!first)return;
    const b=s.second;
    if(first)r.badge=B.awards.first;
    if(r.chapter===2&&r.room.boss&&r.floor>(b.marks[r.hero]||0)){
      b.marks[r.hero]=r.floor;r.badge=B.awards[r.floor];
    }
    r.prize=s.wins?points(r,r.room):0;
    b.earned+=r.prize+r.badge;r.snackTotal+=r.prize+r.badge;
  }
  const tactics=(typeof module==='undefined'?exTactics:require('./tactics.js'))(D,effect);
  const heal=(r,n)=>r.hp=cap(r.hp+n,r.max);
  const charge=(r,n)=>r.energy=cap(r.energy+n,5);
  const coat=(r,n)=>{if(n>0) r.e.syrup+=n+effect(r,'sticky')};
  function start(s,hero,weapon,item,hard=false,chapter=1,buddy=null){
    if(chapter===3||!playable(s,chapter))return false;
    const allowed=roster(s,chapter);
    if(!allowed.includes(hero))return false;
    if(chapter===1)buddy=null;
    if(buddy!==null&&(buddy===hero||!allowed.includes(buddy)))return false;
    const c=C[hero],{hp,atk,flavor}=initial(s,hero,chapter);
    s.runs++;if(chapter===2)s.second.runs++;
    s.run={hero,weapon,chapter,buddy,flavor,snackTotal:0,hard:!!(chapter===1&&(s.wins||s.legacy||s.legacy20||s.beats.fox)&&hard),armor:null,hp,max:hp,atk,energy:0,floor:0,
      items:[item],traits:[c.trait],skills:buddy?[c.skill,C[buddy].skill]:[c.skill],spent:0,earned:0,coins:0,joins:[],kills:0,history:[]};
    next(s);
    return true;
  }
  function route(r,except){
    const group=r.chapter===2?B.groups[Math.floor((r.floor-1)/10)]:r.floor>20?D.summit:r.floor>10?D.upper:B.original.filter(id=>id!=='origin'&&!D.summit.includes(id)&&!D.upper.includes(id)&&!Object.values(D.bosses).includes(id));
    const enemies=group.filter(id=>id!==except&&id!==r.room?.id);
    return {id:pick(enemies),focus:pick(Object.keys(D.drops))};
  }
  function next(s){
    const r=s.run;if(r.chapter===3||!playable(s,r.chapter)||r.floor>=D.chapter(r.chapter).last)return;
    r.floor++; r.phase='route';r.loot=null;r.join=null;r.e=null;
    const back=r.chapter===2,record=back?s.second:s,boss=bossAt(r.chapter,r.floor);
    record.high=Math.max(record.high,r.floor);
    r.badge=r.prize=0;
    let a=route(r),b=route(r,a.id);
    if(a.focus===b.focus)b.focus=pick(Object.keys(D.drops).filter(k=>k!==a.focus));
    const pos=r.floor%10,upper=r.floor>30;
    if(pos===4||pos===8)b.elite=true;
    else if(pos===9)b={event:upper?'table':r.floor===9?'picnic':r.floor===19?'morning':back?'cafe':'dinner'};
    else if(pos===3||pos===6||Math.random()<.14){
      const local=r.floor<=40?'basket':r.floor<=50?'icebox':'caramel';
      b={event:upper?(pos===3?local:pick([local,'clock','shop'])):
        back?(r.floor===3?'cart':pick(['cart','clock','shop'])):pick(r.floor>20?['stars','dough','shop']:r.floor>10?['kettle','bell','shop']:['bath','bakery','shop'])};
    }
    r.store=null;r.rerolls=0;
    r.options=[a,b];
    if(boss) enter(s,{id:boss,boss:true});
    else if(r.floor===1) enter(s,a);
  }
  function enter(s,opt){
    const r=s.run;
    if(r.chapter===3&&(r.phase!=='route'||!r.options.includes(opt)))return false;
    if(opt.event){r.phase='event';r.room=opt;return}
    const f=r.floor,c=C[opt.id];
    const ordinary=15+7*f+c.bulk+(opt.elite?14:0)+(f>10?8:0);
    const hp=r.chapter===3?D.course(r.trip).stats(r.trip,f,c.bulk,opt.elite).hp:
      r.chapter===2?(opt.boss?B.health[f]:Math.round(ordinary*1.16)):
      Math.round((opt.boss?(f===10?184:f===20?388:570):ordinary)*(r.hard?1.2:1));
    r.boost=0;r.cover=0;r.prep=0;r.previous=null;r.rescued=false;
    if(r.chapter===3)r.x=tactics.start();
    r.phase='fight';r.energy=cap(effect(r,'start'),5);r.room=opt;
    r.e={id:c.id,hp,max:hp,syrup:0,shield:0,turn:1,step:0,bonus:0,rage:false};
    r.spark=cap(effect(r,'fizz'),3);r.cloud=0;
    if(c.id==='fox')r.e.lights=9;
    if(c.id==='seraph')r.e.chimes=[];
    if(c.id==='tree')r.e.apples=0;
    if(c.id==='silverKing')Object.assign(r.e,{foil:4,exposed:0});
    if(c.id==='archToge')r.e.share=2;
    coat(r,effect(r,'coat')); const book=D.regular.includes(c.id)?s:s.ex;
    if(!book.seen.includes(c.id))book.seen.push(c.id);
    r.history=[c.quote];
  }
  function intent(r){
    const e=r.e;
    const list=e.id==='toge'&&e.turn>6?
      [['お皿を抱えて',1.02],['いちごをかばう',1.12],['三時をぬすむ',2,'clock']]:
      e.chimes&&e.turn>6?
      [['ひときわ高く',1.12],['みんなの足音',1],['おやつの大合唱',1.85,'peal'],['食器の行進',1],['空いっぱいの拍手',1.2],['おやつの大合唱',1.85,'peal']]:
      e.id==='fox'&&e.turn>5?
      [['朝の鐘',1.12],['おすそ分け',.75,'drain'],['湯気の向こう',0,'guard'],['狐の嫁入り',1.3],['九灯の大宴会',0,'festival']]:
      e.rage?[['大噴火グラタン',1.85],['おかわり準備',0,'power'],['熱々おたま',1.15],['あつっ',0,'guard']]:C[e.id].pattern;
    const [name,factor,extra]=list[e.step%list.length];
    const cues=B.cues[e.id];
    const ex=r.chapter===3?exStats(r):null;
    const pressure=Math.max(0,e.turn-(ex?.pressure??(r.floor>30&&r.room.boss?13:e.chimes||e.id==='toge'?11:e.id==='fox'||e.id==='chrono'?9:7)))*2;
    const floorPower=ex?.power??(r.floor>30?33+Math.floor((r.floor-30)*.55):r.floor<=10?4+r.floor+Math.floor(r.floor/5):17+Math.floor((r.floor-10)*.8));
    const base=floorPower+e.bonus+pressure+(ex?0:(r.room.elite?2:0)+(r.hard||r.chapter===2?2:0));
    if(extra==='festival')return {name:e.lights?name:'灯りが消えた！',damage:e.lights*6,info:e.lights?'':'反動 30',festival:true};
    const damage=Math.round(factor*base);
    const timing=cues?{cue:cues[Math.floor(e.step/3)%cues.length],due:3-e.step%3}:{};
    if(extra==='clock')return {name,damage,info:'合図で阻止',clock:true,...timing};
    if(extra==='peal')return {name,damage,peal:true,info:'三つの鐘で阻止'};
    if(extra==='share')return {name,damage:0,info:'分け方で変化',share:true};
    const amount=({guard:ex?.shield??4+r.floor,heal:ex?.heal??3+Math.floor(r.floor/2),power:2,drain:1})[extra];
    const info=extra?({guard:'次の盾＋',heal:'回復',power:'ちから＋',drain:'のび－'})[extra]+amount:'';
    const move={name,damage,extra,amount,info,eruption:e.rage&&e.step%list.length===0,...timing};
    return ex?tactics.intent(r,move):move;
  }
  function strength(r){
    return r.atk+effect(r,'strength')+(r.hp*2<=r.max?effect(r,'low'):0)+(r.coins>=5?effect(r,'purse'):0)+(r.phase==='fight'?(r.boost||0)+(r.prep||0)+(r.e.turn<=3?effect(r,'rush'):0):0);
  }
  // Compute the result of each choice once for both the buttons and the turn.
  function upperMove(e,kind){
    if(e.id==='tree'){
      const used=kind==='skill'?e.apples:0;
      return {apples:Math.min(3,e.apples-used+(kind==='hit'?1:0)),used,extraHit:used*36,heal:used*12};
    }
    if(e.id==='silverKing'){
      if(e.exposed)return {exposed:e.exposed-1,foil:e.exposed===1?4:0,extraHit:kind==='guard'?0:65};
      const foil=Math.max(0,e.foil-(kind==='hit'?2:1));
      return {foil,exposed:foil?0:2,absorb:foil?35:0,cancel:!foil};
    }
    if(e.id==='archToge'){
      const share=cap(e.share+(kind==='hit'?1:kind==='guard'?-1:0),6);
      const serving=e.turn%4===0,diff=Math.abs(3-share);
      return {share,serving,cancel:serving&&!diff,extraHit:serving&&!diff?140:0,
        damage:serving?[0,40,80,120][diff]:undefined};
    }
    return {};
  }
  function estimate(r,id){
    const w=T[r.weapon], t=T[id],a=strength(r);
    let hits=1,power=0,energy=0,syrup=0,block=effect(r,'ward'),recover=0,bonus=0;
    if(id==='hit'){
      hits=w.hits||1; power=Math.ceil(a/hits)+(w.power||0)+effect(r,'perHit');
      hits+=effect(r,'repeat');
      block+=hits*((w.wrap||0)+effect(r,'wrap'));
      syrup=(w.syrup||0)+effect(r,'syrup');energy=1+(w.gain||0);
    }else if(id==='guard'){
      const guard=r.chapter===3?exStats(r).guard:10+(r.floor>10?4:0)+Math.floor(r.floor/3)+Math.max(0,Math.floor((r.floor-21)/10))*4;
      block+=guard+(w.block||0)+effect(r,'block');energy=2;syrup=effect(r,'glaze');
    }else{
      power=a*t.mul+effect(r,'skill')+(w.skill||0)+(t.burst||0)*r.e.syrup+(t.wealth?Math.floor(r.coins*t.wealth/2):0)+(t.stock||0)*r.items.length+(r.hp*2<=r.max?t.lowHit||0:0);
      block+=(t.guard||0)+effect(r,'skillGuard');
      syrup=(t.syrup||0)+effect(r,'drizzle')+(w.drizzle||0);recover=(t.heal||0)+effect(r,'nurse');energy=r.energy===5?-5+effect(r,'return'):-t.cost;
      if(r.energy===5){bonus=a+5+effect(r,'nova');recover+=effect(r,'rekindle')}
    }
    block+=(r.cover||0)+(r.cloud||0)+(r.e.turn>=4?effect(r,'late'):0);
    const reflect=effect(r,'counter'),kind=id==='hit'||id==='guard'?id:'skill';
    const chain=(kind==='skill'&&r.previous==='hit'||kind==='hit'&&r.previous==='skill')?effect(r,'chain'):0;
    const chord=r.e.chimes?.length===2&&new Set([...r.e.chimes,kind]).size===3;
    const spark=kind==='hit'?Math.min(3-r.spark,effect(r,'spark')+(w.spark||0)):0;
    const zap=kind==='skill'?r.spark*8:0;
    const cloud=kind==='guard'?effect(r,'soft'):kind==='skill'?effect(r,'cushion')+(t.cloud||0):0;
    const m=B.cues[r.e.id]?intent(r):null;
    const stopped=m?.clock&&m.cue===kind?B.backlash[r.e.id]:0;
    const total=power*hits+bonus+chain,move=upperMove(r.e,kind);
    recover+=move.heal||0;
    return {power,hits,bonus,kind,chain,chord,total,energy,syrup,block,recover,reflect,spark,zap,cloud,stopped,move,
      direct:Math.max(0,total-r.e.shield-(move.absorb||0))+zap+stopped+(chord?36:0)+(move.extraHit||0)};
  }
  function use(r,i){
    const t=T[r.items[i]];
    if(!t||r.phase!=='fight'||(t.heal&&!t.size&&r.hp>=r.max)||(t.charge&&r.energy>=5))return false;
    r.boost+=t.buff||0;r.cover+=t.cover||0;if(r.chapter===3)ex.grow(r,t.size);else r.max+=t.size||0;
    if(t.heal&&r.chapter===3)tactics.wrap(r,r.hp+t.heal-r.max);
    if(t.heal)heal(r,t.heal);if(t.syrup)coat(r,t.syrup);if(t.charge)charge(r,t.charge);
    r.items.splice(i,1);r.history.push(t.name+'を使った。');return true;
  }
  function strike(e,n){
    const stopped=Math.min(e.shield,n);e.shield-=stopped;e.hp=Math.max(0,e.hp-n+stopped);
    return n-stopped;
  }
  function forecast(r,id){
    const q=estimate(r,id);
    if(r.chapter===3){
      const simulated={...r,e:{...r.e},x:{...r.x},history:[]};
      if(r.e.chimes)simulated.e.chimes=[...r.e.chimes];
      const out=resolve({run:simulated},id,q,true);
      q.outcome={...out,hp:simulated.hp,enemy:simulated.e.hp,energy:simulated.energy,
        shield:simulated.e.shield,syrup:simulated.e.syrup,next:simulated.x,rescued:simulated.rescued};
    }
    return q;
  }
  function act(s,id){
    const r=s.run,e=r.e;
    if(r.phase!=='fight'||(!['hit','guard'].includes(id)&&(!r.skills.includes(id)||r.energy<tactics.cost(r,id))))return;
    return resolve(s,id,estimate(r,id),false);
  }
  function resolve(s,id,q,preview){
    const r=s.run,e=r.e,m=intent(r),old=e.hp;
    const exNotes=r.chapter===3?tactics.prepare(r,id,q,m):[];
    const move=q.move,cancel=m.eruption&&q.bonus>0||q.chord||q.stopped||move.cancel;
    const incoming=move.damage??m.damage;
    charge(r,q.energy);
    const before=r.hp;
    if(q.fromParcel)heal(r,q.fromParcel);
    if(r.chapter===3)tactics.wrap(r,r.hp+q.recover-r.max);
    heal(r,q.recover);
    r.previous=q.kind;
    r.prep=id==='guard'?effect(r,'prep'):q.kind==='skill'?effect(r,'inspire'):0;
    r.cover=0;r.cloud=q.cloud;r.spark=q.kind==='skill'?0:r.spark+q.spark;
    e.shield+=move.absorb||0;
    for(let i=0;i<q.hits;i++){strike(e,q.power);coat(r,q.syrup)}
    strike(e,q.bonus+q.chain);e.shield=0;
    if(q.zap||q.stopped)strike(e,q.zap+q.stopped);
    if(move.extraHit)strike(e,move.extraHit);
    if(m.festival&&!e.lights)strike(e,30);
    if(e.chimes){
      e.chimes.push(q.kind);
      if(q.chord)strike(e,36);
      if(m.peal)e.chimes=[];
    }
    if(e.syrup&&r.chapter===3)tactics.wrap(r,r.hp+effect(r,'sip')-r.max);
    if(e.syrup)heal(r,effect(r,'sip'));
    const recovered=r.hp-before;
    const tick=Math.min(e.hp,e.syrup);e.hp-=tick;e.syrup=Math.max(0,e.syrup-1);
    const hit=old-e.hp;let taken=0,perfect=false,counter=0;
    const note=[({hit:'たたく',guard:'まもる'})[id]||T[id].name];
    note.push(...exNotes);
    if(q.bonus)note.push('のびきり！');if(hit)note.push(hit+'ダメージ'+(tick?'（みつ'+tick+'）':''));
    if(q.spark)note.push('ぱちぱち＋'+q.spark);
    if(q.zap)note.push('うち ぱちぱち'+q.zap);
    if(q.cloud)note.push('次にわたあめ'+q.cloud);
    if(q.stopped)note.unshift('ぴったり三時！ 大技を止めて反動'+q.stopped);
    else if(q.chord)note.unshift('三つの鐘！ 大合唱を止めて反動36');
    else if(cancel&&!move.cancel)note.push('大噴火を止めた！');
    if(e.id==='tree'){
      if(move.used)note.unshift('りんご'+move.used+'個！ 回復＋'+move.heal+'・追撃'+move.extraHit);
      if(move.apples>e.apples)note.push('りんごを拾った！');
      e.apples=move.apples;
    }
    if(e.id==='silverKing'){
      if(move.cancel)note.unshift('銀紙がはがれた！ 相手はお休み');
      else if(move.extraHit)note.unshift('銀紙なし！ 追撃'+move.extraHit);
      if(e.exposed===1)note.push('銀紙を巻き直した');
      e.foil=move.foil;e.exposed=move.exposed;
    }
    if(e.id==='archToge'){
      e.share=move.share;
      if(move.serving){
        note.unshift(move.cancel?'半分こ成功！ 反動'+move.extraHit:'「そっちのと、取りかえっこ！」');
        const tilt=e.hp*2<=e.max?2:1;
        e.share=3+(e.turn%8?tilt:-tilt);
      }
    }
    if(q.chain)note.push('交互ボーナス＋'+q.chain);
    if(m.festival&&!e.lights)note.push('九灯消灯！ 反動30');
    if(e.hp>0&&!cancel){
      taken=Math.max(0,incoming-q.block);r.hp=Math.max(0,r.hp-taken);
      if(incoming&&!taken){perfect=true;charge(r,1);counter=q.reflect;if(r.chapter===3)r.x.gust=0;strike(e,counter);note.push('ぴたり防御！ のび＋1'+(counter?'・反射'+counter:''))}
      if(perfect)r.prep+=effect(r,'luck');
      if(!r.hp&&effect(r,'life')&&!r.rescued){r.rescued=true;r.hp=1;note.push('中からもう一人！')}
      if(taken){charge(r,effect(r,'pain'));note.push(taken+'受けた')}
      if(e.hp>0&&m.extra){
        if(m.extra==='guard')e.shield=m.amount;
        if(m.extra==='power')e.bonus+=m.amount;
        if(m.extra==='heal')e.hp=cap(e.hp+m.amount,e.max);
        if(m.extra==='drain'&&taken)charge(r,-1);
        if(m.extra!=='drain'||taken)note.push('相手の'+m.name+'・'+m.info);
      }
    }
    if(move.steam&&e.hp>0)e.shield=move.steam;
    e.turn++;e.step++;
    if(e.id==='toge'&&e.turn===7&&e.hp>0)note.unshift('「いちごは渡さない！」ここから毎手攻撃');
    if(e.chimes&&e.turn===7&&e.hp>0)note.unshift('下の階から足音が！ 鐘は二番へ');
    if(e.id==='fox'){
      const out=q.bonus?4:q.kind==='skill'?3:perfect?2:1;
      e.lights=m.festival?9:Math.max(0,e.lights-out);
      if(m.festival&&e.turn===6)note.push('朝の鐘が鳴った！ 後半の舞へ');
    }
    if(e.id==='king'&&!e.rage&&e.hp>0&&e.hp<=e.max/2){e.rage=true;e.step=0;note.push('本気の火加減だ！')}
    r.history.push(note.join('　'));
    if(r.chapter===3&&r.history.length>60)r.history.shift();
    if(!preview){
      if(e.hp<=0)victory(s);
      else if(r.hp<=0)r.phase='lost';
    }
    return {...r.chapter===3?{recovered,tick}:null,hit,taken,perfect,counter,chord:q.chord,bonus:q.bonus,special:!!(move.cancel||move.used),note:note.join('　')};
  }
  function roll(r,focus){
    const pool=Object.values(D.drops).flat().concat(r.floor>10?D.extras:[],r.floor>20?D.finalDrops:[],r.chapter===2?B.drops:[],r.floor>30?B.upperDrops:[]).filter(id=>![r.armor,r.weapon,...r.skills,...r.traits].includes(id));
    const choices=[],prior=r.loot||[];
    for(let i=0;i<3;i++){
      const featured=pool.filter(id=>i===0?T[id].kind===focus:!choices.some(x=>T[x].kind===T[id].kind));
      const fresh=featured.filter(id=>!prior.includes(id));
      const id=pick(fresh.length?fresh:featured.length?featured:pool); choices.push(id);pool.splice(pool.indexOf(id),1);
    }
    r.loot=choices;
  }
  function victory(s){
    const r=s.run;if(r.chapter===3)return ex.reward(s);
    const id=r.e.id;r.kills++;s.beats[id]=(s.beats[id]||0)+1;
    if(!s.open.includes(id)&&(id==='archToge'||Math.random()<(r.room.boss?0.6:0.35)||s.beats[id]>=3)){
      s.open.push(id);r.joins.push(id);r.join=id;
    }
    r.money=(r.room.boss?5:r.room.elite?4:2)+effect(r,'cash');
    earn(r,r.money);
    if(r.room.elite)r.atk++;
    award(s,r);
    if(r.chapter===2&&r.floor===30)s.second.wins++;
    if(r.floor===D.chapter(r.chapter).last){
      if(r.chapter===2){
        s.second.clears++;r.phase='won';r.dessert='ふたりのいちごプリン';
        return;
      }
      s.wins++;if(r.hard)s.hardWins=(s.hardWins||0)+1;
      if(!s.heroes.includes(r.hero))s.heroes.push(r.hero);
      s.lastHero=r.hero;
      if(!s.open.includes('origin')){s.open.push('origin');r.joins.push('origin')}
      r.phase='won';
      r.dessert=pick(['雲のわたあめ','惑星サイズの白玉','てっぺんだけのメロンパン','星くず入りの牛乳寒天']);
      // Keep one souvenir per hero. Use this run's new friends when available.
      s.photos??={};
      const guests=[...new Set(['king','origin','seraph','fox',...r.joins.slice().reverse(),'angel','dragon','ten'])].filter(x=>x!==r.hero).slice(0,6);
      s.photos[r.hero]={guests,dessert:r.dessert,hard:r.hard};
      return;
    }
    if(r.room.boss){
      rest(r);
      return;
    }
    r.store={daily:pick(D.drops.道具),sold:false};
    const was=r.hp;heal(r,5+effect(r,'after'));r.regen=r.hp-was;
    r.phase='reward';roll(r,r.room.focus);
  }
  function equip(r,id){
    switch(T[id].kind){
      case '武器':r.weapon=id;break;
      case '防具':r.armor=id;break;
      case '特性':r.traits.push(id);break;
      case '技':r.skills.push(id);break;
      case '道具':r.items.push(id);break;
    }
  }
  function stop(f){
    return B.stops[f]||(f===20?{name:'お守り',size:20,choices:D.charms}:{name:'お弁当',size:18,choices:D.lunch});
  }
  function rest(r){
    r.phase='lunch';r.max+=stop(r.floor).size;r.hp=r.max;r.atk+=2;
  }
  function lunch(s,id,remove){
    if(s.run.chapter===3)return ex.checkpoint(s,id,remove);
    const r=s.run;
    if(r.phase!=='lunch'||!stop(r.floor).choices.includes(id))return;
    r.traits.push(id);next(s);
  }
  function take(s,id,remove){
    if(s.run.chapter===3)return ex.take(s,id,remove);
    let r=s.run;if(r.phase!=='reward')return;
    if(id==='snack')heal(r,7);
    else if(r.loot.includes(id))equip(r,id);else return;
    next(s);
  }
  function earn(r,n){r.coins+=n;r.earned=(r.earned||0)+n}
  function pay(r,n){
    if(r.coins<n)return false;
    r.coins-=n;r.spent=(r.spent||0)+n;return true;
  }
  const price=r=>4+3*r.rerolls;
  function reroll(r){
    if(r.chapter===3)return ex.reroll(r);
    if(r.phase!=='reward'||!pay(r,price(r)))return false;
    r.rerolls++;roll(r);return true;
  }
  function grant(r,q){
    r.max+=q.size||0;r.atk+=q.atk||0;
    heal(r,(q.heal||0)-(q.pay||0));q.goods?.forEach(id=>equip(r,id));earn(r,q.earn||0);
  }
  function buy(r,i,remove){
    if(r.chapter===3)return ex.buy(r,i,remove);
    const q=D.counter[i]?.[2];
    if(!q||r.phase!=='reward'||r.store.sold||(i===0&&r.hp===r.max)||!pay(r,q.cost))return false;
    if(i===1)equip(r,r.store.daily);else grant(r,q);
    r.store.sold=true;return true;
  }
  function visit(s,i,remove){
    if(s.run.chapter===3)return ex.visit(s,i,remove);
    const r=s.run;if(r.phase!=='event')return;
    const q=D.events[r.room.event].options[i]?.[2];
    if(!q||r.coins<(q.cost||0)||r.hp<=(q.pay||0))return;
    pay(r,q.cost||0);grant(r,q);next(s);
  }
  const ex=(typeof module==='undefined'?climbRules:require('./climb.js'))(D,{roster,initial,enter,heal,effect,earn,pay,equip,price});
  return {ex,tactics,profile,unlocked,playable,roster,bossAt,start,enter,act,use,next,intent,forecast,effect,strength,take,reroll,visit,price,buy,lunch,stop,rest,initial,feed,balance,points};
})(typeof module==='undefined'?TowerData:require('./data.js'));
if(typeof module!=='undefined')module.exports=Tower;
