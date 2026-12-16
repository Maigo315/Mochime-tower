'use strict';
// One forecast is a dry run of the very same turn, ending before any rewards.
function exTactics(D,effect){
  const T=D.things;
  const skies=['nap','parcel','wind'];
  function sky(r){
    if(r.floor%100===0)return null;
    const i=Math.floor((r.floor-1)/10);
    return skies[(i+Math.floor(i/10))%3];
  }
  const start=()=>({rest:0,parcel:0,discount:0,gust:0,lastPower:0,pillow:0,sugar:0});
  const wind=r=>sky(r)==='wind'||effect(r,'wind');
  const tail=r=>r.e.turn%2===1;
  const cost=(r,id)=>Math.max(1,T[id].cost-(r.chapter===3?r.x.discount:0));
  function wrap(r,n){
    if(n>0&&(sky(r)==='parcel'||effect(r,'parcel')))r.x.parcel=Math.min(12,r.x.parcel+n);
  }
  const tests={
    tide:['満ち潮','guard',3],pirate:['宝箱','hit',3],sun:['木陰','guard',2],
    sage:['答え合わせ','skill',3],slimeKing:['分裂','hit',3],crown:['席替え','skill',2]
  };
  const labels={hit:'たたく',guard:'まもる',skill:'わざ'};
  function intent(r,m){
    const {id,turn}=r.e,x=r.x,rule=tests[id];
    if(rule){
      const [event,action,when]=rule,due=(when-turn%3+3)%3;
      const cue=id==='crown'&&Math.floor((turn-1)/3)%2?'hit':action;
      return {...m,challenge:cue,due,info:event+'・'+(due?due+'手後':'今')+'に'+labels[cue]};
    }
    if(id==='dream'){
      if(turn%4===1)m.info='枕を予約・2手後に＋36';
      if(turn%4===2&&x.pillow)m.info='次に枕＋'+x.pillow;
      if(turn%4===3&&x.pillow){m.damage+=x.pillow;m.info='枕'+x.pillow+'込み'}
    }
    if(id==='tea'){
      if(x.sugar===3)return {name:'苦いお茶',damage:m.damage+45,info:'角砂糖3個・溶かして阻止'};
      m.info='角砂糖 '+x.sugar+'/3'+(m.info?'・'+m.info:'');
    }
    return m;
  }
  function prepare(r,id,q,m){
    const t=T[id],x=r.x,skill=q.kind==='skill',guard=id==='guard',hit=id==='hit';
    const notes=[];
    let extra=0;
    if(m.challenge&&m.due===0&&q.kind===m.challenge){
      q.move.cancel=true;extra+=55;notes.push('合図ぴったり！');
    }
    if(r.e.id==='dream'){
      if(r.e.turn%4===1){x.pillow=guard?12:36;notes.push('2手後に枕＋'+x.pillow)}
      if(r.e.turn%4===2&&skill){
        q.move.damage=m.damage+x.pillow;x.pillow=0;notes.push('枕を今にずらした');
      }
      if(r.e.turn%4===3)x.pillow=0;
    }
    if(r.e.id==='tea'){
      if(x.sugar===3&&!hit){q.move.cancel=true;notes.push('苦いお茶を止めた')}
      if(skill&&x.sugar){
        extra+=x.sugar*36;x.sugar=0;q.move.steam=20;notes.push('湯気で次の盾20');
      }else if(guard)x.sugar=Math.max(0,x.sugar-1);
      else if(hit)x.sugar=x.sugar===3?0:x.sugar+1;
    }
    if(skill&&t.repeatLast){extra+=x.lastPower;x.lastPower=0}
    else if(skill)x.lastPower=Math.min(500,q.power);
    if(skill&&t.imitate){const n=Math.floor(m.damage/2);extra+=n;q.block+=n}
    if(skill){
      if(r.energy!==5)q.energy=-cost(r,id);
      x.discount=0;
    }
    if(wind(r)){
      if(hit&&tail(r)){x.discount=1;notes.push('次の技はのび−1')}
      if(guard&&!tail(r)){x.gust=12;notes.push('反射＋12')}
    }
    q.reflect+=x.gust;
    if(x.rest){
      if(hit){extra+=16;q.recover+=12;x.rest=0;notes.push('早取り！ 回復12')}
      else if(!--x.rest){extra+=48;notes.push('できあがり！')}
    }else if(skill&&(sky(r)==='nap'||t.rest||effect(r,'rest'))){
      x.rest=2;notes.push('ねかせ中 2手');
    }
    if(x.parcel&&!hit){
      if(guard)q.fromParcel=x.parcel;
      else q.block+=x.parcel;
      notes.push('包みで'+(guard?'回復':'防御')+x.parcel);
      x.parcel=0;
    }
    if(skill&&t.spendHoney){
      const n=Math.min(r.e.syrup,t.spendHoney);
      r.e.syrup-=n;extra+=n*4;
      if(n)notes.push('みつを'+n+'使った');
    }
    if(skill&&t.echo){q.reflect+=t.echo;notes.push('この手だけ反射＋'+t.echo)}
    if(extra){q.move.extraHit=(q.move.extraHit||0)+extra;notes.push('追撃'+extra)}
    return notes;
  }
  function status(r){
    const x=r.x;
    return [sky(r)==='nap'?'昼寝どき':sky(r)==='parcel'?'包みの日':'',
      wind(r)?(tail(r)?'順風→向かい風':'向かい風→順風'):'',
      x.rest?'完成まで'+x.rest+'手':'',x.parcel?'包み'+x.parcel:'',
      x.discount?'技−1':'',x.gust?'反射＋12':''].filter(Boolean).join('・');
  }
  return {start,cost,wrap,prepare,sky,status,intent};
}
if(typeof module!=='undefined')module.exports=exTactics;
