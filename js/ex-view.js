'use strict';
// Presentation state only. Reloads always start at the last confirmed choice.
let exMode='normal',kit=0,tasting='special',retryKit=null,swap=null;
const exName=mode=>mode==='encore'?'EXおかわり':'EX章';
const friendBook=id=>D.regular.includes(id)?s:s.ex;
function exRecords(state){
  return ['normal','encore'].map(name=>{
    const m=state.ex[name];
    return m.runs?'<small class="exrecord">'+exName(name)+'　最高 '+m.high+'階・全'+(m.checkpoint?.trip.last||D.ex.last)+'階・制覇 '+m.clears+'回'+
      (m.checkpoint?'・再出発 '+(m.checkpoint.floor+1)+'階':'')+'</small>':'';
  }).join('');
}
function exGuide(){
  return '<h3>EX章　おわらない三時</h3><p>第二章60階を制覇したら、全'+D.ex.last+'階に挑戦。10階ごとに全快し、旅の品を選ぶと再出発地点が更新されます。100階ごとに主人公とおともを選び直し、装備・成長・こづかいは仕切り直し。</p>'+
    '<p>中断中の冒険は全章で1件。再出発地点は通常・EXおかわりで各1件残ります。敗北したら同じボスに再挑戦。標準装備に替えることもできます。</p>'+
    '<p>技5・特性8・道具6・こづかい60枚まで。体力とちからの成長は区間ごとに＋60と＋10まで。購入済みのおやつは編成時に反映。EXではポイントは増えません。</p>'+
    '<p>新顔30種はEXの両モードに連れていけます。ゆめのもちめ・じゃしんもちめは、通常EX制覇後の「EXおかわり」でそれぞれ初めて勝つと仲間に。むげんもちめと、もちめのようななにかもおかわりだけに登場します。</p>';
}
function exTips(){
  return '<p>「与」はみつを含む攻撃、「受」は守ったあとの被害。反射は別に表示。回復は相手の攻撃より先です。下の履歴で内訳を読めます。</p>'+
    '<p><b>昼寝どき</b>　技で仕込んで2手後に追撃48。完成の手までにたたくと、代わりに追撃16と回復12。</p>'+
    '<p><b>包みの日</b>　余った回復を12まで包みます。まもると包みで回復、技なら防御、たたくと持ち越し。</p>'+
    '<p><b>追い風</b>　順風にたたくと次の技の必要のび−1（最低1、のび5は全消費）。向かい風にまもると次の完全防御で反射＋12。</p>'+
    '<p>百階のボス戦はこの3つの区間ルールがお休み。特性や技の効果は残ります。道具では手番が進みません。</p>';
}
function exDetails(r){
  const m=G.intent(r),x=r.x;
  let tip=m.challenge?'合図どおりに動くと相手の手を止めて追撃55。'+m.info+'。':'';
  if(r.e.id==='dream')tip='枕を置いた2手後に攻撃＋36。置く手でまもると＋12に。置いた次の手で技を使えば、枕の攻撃だけを今に移せます。';
  if(r.e.id==='tea')tip='たたくと角砂糖が1個増え、3個で次に苦いお茶（攻撃＋45）。まもるで1個溶かすか、技で全部溶かして止めよう。技で溶かすと1個につき追撃36。次の敵の盾＋20。';
  if(r.e.id==='king')tip='体力が半分になると本気の大噴火。のび5で技を放てば止められます。';
  const choices=['hit','guard',...r.skills.filter(id=>G.tactics.cost(r,id)<=r.energy)].map(id=>{
    const q=G.forecast(r,id),o=q.outcome;
    return '<p><b>'+(commands[id]||T[id].name)+'</b>　'+exPrediction(q)+'<br>残り体力 '+o.hp+'／相手 '+o.enemy+
      (o.next.pillow?'・枕＋'+o.next.pillow:'')+(o.next.sugar?'・角砂糖'+o.next.sugar+'個':'')+(o.shield?'・次の敵盾'+o.shield:'')+'</p>';
  }).join('');
  openBox('この手の予測','<div class="guide">'+(tip?'<p>'+tip+'</p>':'')+choices+exTips()+'</div>'+btn('勝負に戻る','close','gold'));
}
function exStrip(r,fight){
  const floor=D.course(r.trip).position(r.floor).nextBoss,id=G.bossAt(3,floor,r.trip);
  const point=s.ex[r.trip.mode].checkpoint;
  const text=fight?G.tactics.status(r):'';
  return btn('<span>'+exName(r.trip.mode)+'　再出発 '+(point.floor+1)+'階</span><span>'+I('crown')+floor+'階　'+C[id].name+'</span>'+
    (text?'<b>'+text+'</b>':'')+'<i>？</i>',fight?'exDetails':'exHelp','exstrip');
}
function exMark(r,m){
  const id=r.e.id;
  if(!m.challenge&&!D.guests.special.includes(id))return '';
  const label=m.challenge?m.info:id==='dream'?(r.x.pillow?'枕 ＋'+r.x.pillow:'あと五分'):'角砂糖 '+r.x.sugar+' / 3';
  const cue=m.challenge?'合図で追撃55':id==='dream'?(r.e.turn%4===1?'まもると軽くなる':'枕の時間を見る'):'技で溶かそう';
  return btn('<b>'+label+'</b><span>'+I(id==='dream'?'pillow':id==='tea'?'spoon':'star')+'</span><small>'+cue+'　？</small>','exDetails','bells mechanic exmark '+(m.due===0||r.x.sugar===3?'now':''));
}
function exKits(retry,first,trip){
  const extras=selected=>trip?.rules===1?[]:G.ex.provisions(first,selected,D.course(trip));
  const selected=retry?retryKit:kit;
  return '<section class="picker"><h3>旅の支度</h3><div class="three">'+G.ex.kits.map((k,i)=>
    btn(I(T[D.weapons[i]].icon)+'<b>'+k.name+'</b>',(retry?'retryKit ':'kit ')+i,selected===i?'chosen':'',false,'aria-pressed="'+(selected===i)+'"')).join('')+'</div>'+
    (selected===null?'':'<p class="kitinfo">'+[D.weapons[selected],G.ex.kits[selected].armor,...G.ex.kits[selected].skills,...G.ex.kits[selected].items,...extras(selected)].map(id=>T[id].name).join('・')+'</p>')+'</section>';
}
function exPrep(regroup=false){
  const rec=s.ex[exMode],p=regroup?null:rec.checkpoint,first=regroup?s.run.floor+1:p?p.floor+1:1;
  const guest=D.guests.ids.includes(hero),dish=D.guests.recipes[hero]||B.recipes[hero];
  const mode=regroup?'':'<div class="actions exmode">'+['normal','encore'].map(name=>btn(exName(name)+(name==='encore'&&!s.ex.normal.clears?'（制覇後）':''),'mode '+name,name===exMode?'gold':'pearl',!G.ex.available(s,name))).join('')+'</div>';
  const heading=btn(pic('dream')+'<span>おわらない三時<small>'+first+'階から・次の再編成は'+(Math.ceil(first/100)*100===(regroup?s.run.trip.last:p?.trip.last||D.ex.last)?'なし':Math.ceil(first/100)*100+'階')+'</small></span>'+I('help'),'exHelp','backstory');
  if(p)return '<div class="prepgrid"><section class="sheet hero">'+profile(C[p.hero],false,p)+'<p class="flavortext">おとも　'+(p.buddy?C[p.buddy].name:'なし')+'</p></section>'+
    '<div class="sheet loadout">'+mode+heading+btn('保存した持ち物を使う','retryKit keep',retryKit===null?'gold':'pearl')+
    '<p>標準装備を選ぶと、今までの装備・技・特性・道具を入れ替えます。成長とこづかいは残ります。</p>'+exKits(true,first,p.trip)+
    btn(first+'階から再出発','exStart','gold big')+'</div></div>';
  return '<div class="prepgrid"><section class="sheet hero">'+profile(C[hero],true)+
    btn(I('book')+'もちめを選ぶ　'+G.roster(s,3).length+'/'+Object.keys(C).length,'roster','pearl choose')+
    (guest?btn('試食　'+(tasting==='special'?dish.name:'力もち')+' ⇄','taste','pearl choose treatbtn'):
      btn('おやつ育成　'+G.balance(s)+' pt','snacks '+hero,'pearl choose treatbtn'))+
    '<small class="flavortext">'+({null:'購入済みのおやつは編成時に反映',special:dish.name+'　'+dish.text,power:'力もち　ちから＋1'})[G.initial(s,hero,3,tasting).flavor]+'</small></section>'+
    '<div class="sheet loadout">'+mode+heading+
    btn((buddy?pic(buddy):I('leaf'))+'<span>おとも　'+(buddy?C[buddy].name:'選んでみよう')+'<small>'+(buddy?T[C[buddy].skill].text:'仲間の技をひとつ借りる')+'</small></span>'+I('next'),'partners','option partner')+
    exKits(false,first,regroup?s.run.trip:null)+(regroup?'<p>装備・成長・こづかいを新しくして、次の区間へ。</p>':'')+
    btn(I('play')+first+'階へ出発',regroup?'regroup':'exStart','gold big')+'</div></div>';
}
function exStop(r){
  const intro='<h1 class="caption">'+r.floor+'階突破！</h1><div class="prizes">'+pic(r.e.id)+'体力全回復'+(r.join?'・'+C[r.join].name+'が仲間に！':'')+'</div>';
  if(r.phase==='regroup')return '<div class="stage prep">'+header(r)+intro+exPrep(true)+'</div>';
  return '<section class="reward bento">'+intro+'<h2>旅の品をひとつ選ぼう</h2><div class="offers">'+G.ex.gifts(r).map(id=>
    btn(note('特性')+I(T[id].icon)+'<div><h3>'+T[id].name+'</h3><p>'+T[id].text+'</p></div>','lunch '+id,'sheet offer')).join('')+
    '</div>'+btn('今のまま '+(r.floor+1)+'階へ','lunch keep','pearl')+'</section>';
}
function exResult(r){
  const win=r.phase==='won',mode=r.trip.mode,p=s.ex[mode].checkpoint;
  const title=win?exName(mode)+'　'+r.floor+'階制覇！':r.floor+'階で、ひとやすみ';
  const line=r.e.id==='dream'?'「あと五分……起きたら、また三時？」':'「お茶だけなら、もう一杯」';
  const end='<div class="portrait teatime"><b>おわらない三時</b><div>'+[r.hero,'toge',r.e.id].map(id=>pic(id)).join('')+'</div><strong>'+line+'</strong></div>'+
    '<p>とげめが、いちごプリンを半分こ。<br>「じゃあ、あしたのぶんも、いま？」</p><p class="souvenir">左の葉が、ちりん。<br>「またあした」</p>'+
    (mode==='normal'?'<p class="unlocked">EXおかわり'+(s.ex.normal.clears===1?'開放！':'へ！')+'<br>ゆめのもちめ・じゃしんもちめは<br>おかわりで勝つと必ず仲間に。</p>':'<p>三時のお茶は、またあした。</p>');
  const lost='<div class="endcast">'+figure(r.hero)+'</div><p>「もう少しだけ、お茶にしよう。」<br>仲間はそのまま。'+(p?.floor+1)+'階から、同じボスに再挑戦できます。</p>';
  return '<div class="stage result finale">'+motes()+'<section class="sheet"><h1 class="caption">'+title+'</h1>'+(win?end:lost)+
    (r.join?'<p>'+C[r.join].name+'が仲間に！</p>':'')+
    '<div class="actions">'+btn('タイトルへ','finish','pearl')+btn(win?'EXのしたくへ':'再出発のしたく','exRetry','gold')+'</div></section></div>';
}
function exScene(r){
  return ' second ex '+(r.floor%100===0?(r.e.id==='dream'?'moon':'caramel'):
    ['orchard','frost','bakery','clockroom','caramel','dawn','moon','orchard','frost','clockroom'][D.course(r.trip).position(r.floor).tier]);
}
function exMusic(r){
  if(r.floor%100===0)return r.e.id==='dream'?'dream':'midnight';
  return r.floor%10===0?'chase':['three','garden','bakery','tick','three','tea','garden','tick','three','bakery'][D.course(r.trip).position(r.floor).tier];
}
function swapBox(r){
  const {plan,goods,remove}=swap,full=remove.length===plan.count;
  openBox('どれと入れ替える？','<p>'+goods.map(id=>T[id].name).join('・')+'を受け取ります。外すものを'+plan.count+'つ選んでね。</p><div class="stack">'+
    r[plan.key].map((id,i)=>i<plan.first?'':btn((remove.includes(i)?'✓ ':'')+row(id),'remove '+i,'option '+(remove.includes(i)?'chosen':''),full&&!remove.includes(i))).join('')+
    '</div><div class="actions">'+btn('やめる','close','pearl')+btn('交換する','exchange','gold',!full)+'</div>');
}
function swapNeeded(r,cmd,x){
  const goods=cmd==='lunch'&&x!=='keep'||cmd==='take'&&x!=='snack'?[x]:
    cmd==='buy'&&x==='1'?[r.store.daily]:cmd==='visit'?D.events[r.room.event].options[+x][2].goods||[]:[];
  const plan=G.ex.exchange(r,goods);
  if(!plan)return false;
  swap={plan,goods,cmd,x,remove:[]};swapBox(r);return true;
}
