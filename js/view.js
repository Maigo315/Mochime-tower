'use strict';
const G=Tower,D=TowerData,{cast:C,things:T}=D,I=icon;
const app=document.querySelector('#app'),modal=document.querySelector('#modal'),toast=document.querySelector('#toast');
const key=Saves.key,undoKey=key+'-previous';
const backups={
  preEx:[key+'-before-ex','EX章への更新前の記録を見る'],
  early:[key+'-before-finale','第二章完結前の記録を見る'],
  prior:[key+'-before-second','第二章への更新前の記録を見る'],
  before:[key+'-before-30','30階版への更新前の記録を見る']
};
const backupFor={1:'before',2:'before',3:'prior',4:'early',5:'preEx'};
const B=D.second;
let chapter=1,buddy=null;
let s=G.profile(),page='home',hero='plain',weapon='toast',item='milk',hard=false,saved=true,toastTimer;
let protectedSave=false,pending=null,saveWarning='';
// A local file can reopen with an empty storage area. Keep a copy on this
// history entry only, without changing the URL or creating more Back steps.
const fileMode=location.protocol==='file:';
let tabTimer,lastTabWrite=-Infinity,tabOption=null;
function rememberTab(now=false){
  if(!fileMode||protectedSave)return;
  clearTimeout(tabTimer);
  const remaining=500-(performance.now()-lastTabWrite);
  if(!now&&remaining>0){
    tabTimer=setTimeout(()=>rememberTab(true),remaining);
    return;
  }
  try{
    history.replaceState({[key]:JSON.stringify(s),beforeReload:tabOption},'');
    lastTabWrite=performance.now();
  }catch{} // Best effort. The ordinary save and portable exports are independent.
}
function syncPicks(){
  exMode=s.run?.trip?.mode||'normal';retryKit=null;tasting='special';
  hero=s.run?.hero||'plain';weapon=s.run?.pickWeapon||'toast';item=s.run?.pickItem||'milk';hard=!!s.run?.hard;
  chapter=s.run?.chapter||1;buddy=s.run?.buddy||null;
}
try{
  let raw=localStorage.getItem(key);
  const tab=fileMode&&performance.getEntriesByType('navigation')[0]?.type==='reload'?history.state:null;
  const fromTab=raw===null&&typeof tab?.[key]==='string';
  if(fromTab)raw=tab[key];
  // A different valid local value always wins. Keep one independent tab copy
  // for explicit comparison, including after another reload. Never merge saves.
  if(raw!==null&&tab){
    const alternate=raw!==tab[key]?tab[key]:tab.beforeReload;
    if(typeof alternate==='string'&&alternate!==raw){
      try{tabOption=JSON.stringify(Saves.local(alternate))}catch{}
    }
  }
  if(raw!==null){
    s=Saves.local(raw);syncPicks();
    const version=JSON.parse(raw).version;
    if(version<s.version){
      const [prior]=backups[backupFor[version]];
      saveWarning='更新前の記録を保護しています。自動保存を停止中です。「セーブ」から書き出してください。';
      if(localStorage.getItem(prior)===null)localStorage.setItem(prior,raw);
      localStorage.setItem(key,JSON.stringify(s));
      saveWarning='';
    }else if(fromTab)save(true);
    if(tabOption===JSON.stringify(s))tabOption=null;
    if(fromTab)notice('このタブの記録から再開しました');
    else if(tabOption)notice('再読込前と違う記録です。「セーブ」で比較できます');
    rememberTab(true);
  }
}catch{
  saved=false;protectedSave=true;
  saveWarning||='既存の記録を確認できないため、自動保存を停止中です。';
}
function save(immediate=false){
  if(protectedSave)return;
  try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
  rememberTab(immediate||!s.run||['lunch','regroup','won','lost'].includes(s.run.phase));
}
const sound=k=>s.sound&&Sound(k);
const pic=(id,cls='')=>`<img class="mochi ${cls}" src="art/${C[id].image}.webp" alt="${C[id].name}" draggable="false">`;
const btn=(label,cmd,cls='',off=false,attr='')=>`<button class="${cls}" data-do="${cmd}" ${off?'disabled':''} ${attr}>${label}</button>`;
const round=(name,cmd,label,cls='')=>btn(I(name),cmd,'round '+cls,false,`aria-label="${label}" title="${label}"`);
const volume=()=>round(s.sound?'sound':'mute','sound',s.sound?'音を消す':'音を出す');
const note=(v)=>`<span class="tag">${v}</span>`;
const number=(ico,n)=>`<span class="stat">${I(ico)}${n}</span>`;
const cost=id=>T[id].cost?`<i class="cost">のび ${T[id].cost}</i>`:'';
function notice(text){
  clearTimeout(toastTimer);toast.textContent=text;toast.classList.add('visible');
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2000);
}
function openBox(title,body,cls=''){
  modal.className='sheet '+cls;
  modal.innerHTML=`<header class="modalhead"><h2>${title}</h2>${round('close','close','閉じる')}</header><div class="modalbody">${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.querySelector('.modalbody').scrollTop=0;
}
function saveSummary(state){
  const r=state.run;
  const line=!r?'タイトル':(r.chapter===3?exName(r.trip.mode):r.chapter===2?'第二章':'第一章')+'・'+C[r.hero].name+'・'+r.floor+'階　'+({fight:'勝負中',regroup:'再編成',lunch:r.chapter===3?'旅の品':G.stop(r.floor).name,reward:'おみやげ',route:'分岐',event:'寄り道',lost:'冒険終了',won:r.chapter===2?'完全制覇':'登頂'})[r.phase];
  return `<div class="savecard"><b>${line}</b><div class="summary">${number('leaf','仲間 '+(state.open.length+state.ex.open.length)+'種')}${number('crown','最高 '+state.high+'階')}${number('star','挑戦 '+state.runs+'回')}</div>${state.wins?'<small>第二章　最高 '+state.second.high+'階・制覇 '+state.second.clears+'回・おやつ '+G.balance(state)+' pt</small>':''}${exRecords(state)}</div>`;
}
function saveMenu(){
  pending=null;
  let undo=false,previous='';
  try{
    undo=!!localStorage.getItem(undoKey);
    for(const [cmd,[slot,label]] of Object.entries(backups)){
      if(localStorage.getItem(slot))previous+=btn(label,cmd,'pearl');
    }
  }catch{}
  openBox('セーブデータ',`${saveSummary(s)}
    <p>仲間・記録・冒険の途中経過を、別の端末やブラウザへ持ち運べます。</p>
    <div class="stack">
      ${btn(I('save')+'ファイルに書き出す','export','gold')}
      ${btn(I('bag')+'ファイルを読み込む','import','pearl')}
      <input id="savefile" type="file" accept=".json,application/json" hidden>
      ${btn('文字列で受け渡す','transfer','pearl')}
      ${tabOption?btn('再読込前のタブの記録を確認','compareTab','pearl'):''}
      ${previous}
      ${undo?btn('読み込み前の記録に戻す','restore','pearl'):''}
    </div><p class="savehint" role="status">${saved?'同じブラウザには自動保存されます。':saveWarning||'自動保存できません。終了前に書き出してください。'}</p>`);
  modal.querySelector('#savefile').onchange=async ev=>{
    const field=ev.target,file=field.files[0];if(!file)return;
    field.value='';
    try{
      if(file.size>Saves.limit)throw Error();
      const raw=await file.text();
      if(modal.open&&field.isConnected)previewImport(raw);
    }catch{if(field.isConnected)saveError()}
  };
}
function saveError(){
  const label=modal.querySelector('.savehint');
  if(label){label.classList.add('error');label.textContent='読み込めませんでした。もちめの塔の書き出しデータを確認してください。今の記録は変わりません。'}
}
function exportFile(){
  try{
    const url=URL.createObjectURL(new Blob([Saves.encodeFile(s)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;a.download='mochime-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    modal.querySelector('.savehint').textContent='保存先を確認してください。ダウンロードできない場合は文字列でも受け渡せます。';
  }catch{modal.querySelector('.savehint').textContent='書き出せませんでした。「文字列で受け渡す」をお試しください。今の記録は変わりません。'}
}
function transfer(){
  openBox('文字列で受け渡す',`<p>送り元では「コピー」。受け取り側では下の欄に貼り付け、「内容を確認」を押してください。</p>
    <textarea class="savecode" id="outcode" aria-label="書き出し用の文字列" readonly></textarea>
    ${btn('コピー','copy','pearl')}
    <textarea class="savecode" id="incode" aria-label="読み込み用の文字列" placeholder="ここに貼り付け" maxlength="${Saves.limit}" spellcheck="false"></textarea>
    <div class="actions">${btn('戻る','saves','pearl')+btn('内容を確認','paste','gold')}</div>
    <p class="savehint" role="status"></p>`);
  try{modal.querySelector('#outcode').value=Saves.encode(s)}
  catch{modal.querySelector('.savehint').textContent='文字列を書き出せませんでした。今の記録は変わりません。'}
}
async function copySave(){
  const field=modal.querySelector('#outcode'),label=modal.querySelector('.savehint');
  field.select();field.setSelectionRange(0,field.value.length);
  try{await navigator.clipboard.writeText(field.value);label.textContent='コピーしました。'}
  catch{label.textContent='上の欄の文字をすべて選択してコピーしてください。'}
}
function previewImport(raw){
  try{
    pending=Saves.decode(raw);
    openBox('読み込みの確認',`<h3>今の記録</h3>${saveSummary(s)}
      <h3>読み込む記録</h3>${saveSummary(pending)}
      <p>仲間・記録・冒険の続きをすべて置き換えます。合算はされません。今のデータは1回分だけこのブラウザに残ります。</p>
      <div class="actions">${btn('やめる','saves','pearl')+btn('置き換えて読み込む','applySave','gold')}</div>
      <p class="savehint" role="status"></p>`);
  }catch{pending=null;saveError()}
}
function applySave(){
  if(!pending)return;
  try{
    const previous=localStorage.getItem(undoKey);
    localStorage.setItem(undoKey,Saves.encode(s));
    try{localStorage.setItem(key,JSON.stringify(pending))}
    catch(error){
      if(previous===null)localStorage.removeItem(undoKey);
      else localStorage.setItem(undoKey,previous);
      throw error;
    }
  }catch{
    modal.querySelector('.savehint').textContent='ブラウザに保存できないため、読み込みを中止しました。';return;
  }
  s=pending;pending=null;tabOption=null;protectedSave=false;saveWarning='';saved=true;rememberTab(true);syncPicks();modal.close();page='home';draw();notice('セーブを読み込みました');
}
function row(id,kind=T[id].kind){
  const t=T[id];return `<div class="row">${I(t.icon)}<div>${note(kind)}<b>${t.name}</b>${cost(id)}<small>${t.text}</small></div></div>`;
}
function figure(id,cls=''){
  return `<div class="figure ${cls}"><div class="bounce">${pic(id)}</div></div>`;
}
const motes=()=>`<div class="motes" aria-hidden="true">${Array.from({length:19},(_,i)=>`<i style="left:${(i*43+5)%100}%;top:${(i*23+9)%100}%;--d:-${i*1.37}s"></i>`).join('')}</div>`;
function home(){
  const resume=s.run&&!['won','lost'].includes(s.run.phase);
  const label=resume?'つづきから':s.second.clears?'冒険へ　EX章も開放！':s.wins?'冒険へ　第一章・第二章':'冒険をはじめる';
  return `${motes()}<div class="homehead">${btn(I('save')+(tabOption?'セーブ！':'セーブ'),'saves','pearl savebtn')+volume()}</div>
    <section class="titlemenu">
      <h1><img class="logo" src="art/logo.webp" alt="もちめの塔 ～果てなきもちめの冒険～"></h1>
      <div class="mainmenu">
        ${btn(I('play')+'<span>'+label+'</span>'+(resume?note((s.run.chapter===3?'EX ':s.run.chapter===2?'第二章 ':'')+s.run.floor+'階'):''),resume?'resume':'setup','gold big')}
        <div class="twos">${btn(I('book')+'もちめ図鑑','book','pearl')+btn(I('help')+'あそびかた','help','pearl')}</div>
        ${resume?btn('新しくはじめる','confirm','textbtn'):s.run?.chapter===3&&s.run.phase==='won'?btn('EXの結末をもう一度','resume','textbtn'):''}
      </div>
    </section>
    <div class="trio">${(s.wins?['strawberry','plain',s.second.clears?'archToge':'toge']:['dragon','plain','angel']).map((id,i)=>btn(figure(id),'pet '+id,'pet pet'+i,false,'aria-label="'+C[id].name+'をなでる"')).join('')}</div>
    <div class="record">${number('crown',s.ex.normal.clears?'EX制覇 × '+s.ex.normal.clears:s.second.clears?'第二章制覇 × '+s.second.clears:s.wins?'30階制覇 × '+s.wins:s.runs?'最高 '+s.high+'階 / 30階':'全30階')}${number('leaf',(s.open.length+s.ex.open.length)+' / '+Object.keys(C).length)}</div>
    ${!saved?'<p class="nosave">'+(saveWarning||'このブラウザでは保存できません')+'</p>':''}`;
}
function stats(c){return `<div class="stats">${number('heart','体力 '+c.hp)}${number('star','ちから '+c.atk)}</div>`}
function profile(c,arrows=false,base=null){
  return `<div class="friend">
    <h2>${c.name}</h2><p>${c.quote}</p>
    <div class="stand">${arrows?round('back','step -1','前のもちめ'):''}${figure(c.id)}${arrows?round('next','step 1','次のもちめ'):''}</div>
    ${stats(base?{hp:base.max,atk:base.atk}:arrows?G.initial(s,c.id,chapter,tasting):c)}${row(c.trait)}${row(c.skill)}
  </div>`;
}
function selectGroup(name,ids,selected,cmd){
  return `<section class="picker"><h3>${I(cmd==='weapon'?'spoon':'bag')}${name}<span>ひとつ選択</span></h3>
    <div class="three">${ids.map(id=>btn(I(T[id].icon)+'<b>'+T[id].name+'</b>',cmd+' '+id,selected===id?'chosen':'',false,'aria-pressed="'+(selected===id)+'"')).join('')}</div>
    <div class="picktext"><b>${T[selected].text}</b> <em>${T[selected].flavor}</em></div></section>`;
}
function setup(){
  const back=chapter===2,plate=s.second.pantry[hero],dish=plate?.active;
  return `<div class="stage prep">
    <header class="bar">${round('back','home','タイトルへ')}<h1>冒険のしたく</h1><div>${round('help','help','あそびかた')}${volume()}</div></header>
    ${G.playable(s,2)?`<nav class="chapters" aria-label="章を選ぶ">
      ${[1,2].map(n=>btn(pic(n===1?'seraph':'toge')+'<span><small>'+(n===1?'第一章':'第二章')+'　全'+D.chapter(n).last+'階</small>'+(n===1?'おやつの鐘':'三時がこない')+'</span>','chapter '+n,'chapterpick',false,'aria-pressed="'+(chapter===n)+'"')).join('')}
      ${G.playable(s,3)?btn(pic('dream')+'<span><small>EX章　全'+D.ex.last+'階</small>おわらない三時</span>','chapter 3','chapterpick expick',false,'aria-pressed="'+(chapter===3)+'"'):''}
    </nav>`:''}
    ${chapter===3?exPrep():`<div class="prepgrid">
      <section class="sheet hero">${profile(C[hero],true)}
        ${btn(I('book')+'もちめを選ぶ　'+G.roster(s,chapter).length+'/'+D.regular.length,'roster','pearl choose')}
        ${s.wins?btn(I('honey')+'おやつ育成　'+G.balance(s)+' pt','snacks '+hero,'pearl choose treatbtn'):''}
        ${back&&dish?`<small class="flavortext">${dish==='special'?B.recipes[hero].name+'　'+B.recipes[hero].text:'力もち　ちから＋1'}</small>`:''}
      </section>
      <div class="sheet loadout">
        ${back?btn(pic('toge')+'<span>とげめが「おやつの時間」を盗んだ！<small>高難度の裏階段へ。全60階</small></span>'+I('help'),'secondHelp','backstory'):''}
        ${back?btn((buddy?pic(buddy):I('leaf'))+'<span>おとも　'+(buddy?C[buddy].name:'選んでみよう')+'<small>'+(buddy?T[C[buddy].skill].name+'　'+T[C[buddy].skill].text:'仲間1匹のわざを借りられるよ')+'</small></span>'+I('next'),'partners','option partner'):''}
        ${selectGroup('武器',D.weapons,weapon,'weapon')+selectGroup('道具',D.supplies,item,'item')}
        ${!back&&(s.wins||s.legacy||s.legacy20||s.beats.fox)?btn(I('crown')+'おかわりモード　'+(hard?'ON':'OFF')+'　'+(s.hardWins||0)+'勝','hard','switch '+(hard?'on':''),false,'aria-pressed="'+hard+'"'):''}
        ${btn(I('play')+(back?'裏階段をのぼる':hard?'おかわり！':'塔にのぼる'),'start','gold big')}
      </div>
    </div>`}
  </div>`;
}
function album(selecting){
  const ids=selecting&&chapter!==3?D.regular:Object.keys(C),list=selecting?G.roster(s,chapter):ids;
  openBox(selecting?'もちめを選ぶ':'もちめ図鑑',`<div class="summary">${number('leaf','仲間 '+(selecting?list.length:s.open.length+s.ex.open.length)+' / '+ids.length)}
  ${number('crown','第一章制覇 '+s.wins+' 回')}${s.legacy20?number('star','旧20階登頂 '+s.legacy20+' 回'):''}${s.legacy?number('star','初版登頂 '+s.legacy+' 回'):''}${number('star','挑戦 '+s.runs+' 回')}</div>
  ${s.wins?'<p>第二章　最高 '+s.second.high+'階・30階突破 '+s.second.wins+' 回・制覇 '+s.second.clears+' 回<br>おやつポイント　'+G.balance(s)+' pt</p>':''}
  ${!selecting?exRecords(s):''}
  ${!selecting&&s.lastHero?btn(I('crown')+'記念写真　'+s.heroes.length+'種で制覇','photo '+s.lastHero,'pearl albumphoto'):''}
  <div class="album">${list.map(id=>{
    const book=friendBook(id),ok=book.open.includes(id),seen=ok||book.seen.includes(id);
    return btn(pic(id)+`<b>${seen?C[id].name:'？？？'}</b><small>${s.heroes.includes(id)?'★ 第一章制覇':ok?(book===s?'仲間':'EXの仲間'):D.guests.special.includes(id)&&seen?'EXおかわりで加入':seen?'勝利 '+(book.beats[id]||0)+' / 3':'未発見'}</small>${s.second.marks[id]?'<small>'+(s.second.marks[id]===B.last?'★ 第二章制覇':'第二章 '+s.second.marks[id]+'階突破')+'</small>':''}`,
      (selecting?'hero ':'inspect ')+id,(ok?(selecting&&hero===id?'chosen':''):(seen?'locked':'unknown')),!seen);
  }).join('')}</div>
  <p>勝負に勝つと、ときどき仲間に。通算3勝で加入。ゆめ・じゃしんはEXおかわりでの勝利が必要です。</p>`,'wide');
}
function inspect(id){
  const book=friendBook(id),ok=book.open.includes(id);
  openBox(ok?'仲間のもちめ':'出会ったもちめ',profile(C[id])+`<p>勝った回数　${book.beats[id]||0}回</p>`+
    (book===s.ex?'<p>EX専用　'+D.guests.recipes[id].name+'・'+D.guests.recipes[id].text+(D.guests.special.includes(id)?'<br>EXおかわりで初勝利すると仲間に！':'')+'</p>':'')+
    (ok&&book===s&&s.wins?btn(I('honey')+'おやつ育成と実績','snacks '+id,'pearl albumphoto treatbtn'):'')+
    (s.heroes.includes(id)?btn(I('crown')+'記念写真を見る','photo '+id,'gold albumphoto'):'')+btn('図鑑へ戻る','book','pearl'));
}
function partners(){
  openBox('おともを選ぶ',`<p>主人公と同じ「のび」で、この子の技も何度でも使えるよ。<br>おやつの効果と突破実績は主人公だけ。</p>
    ${btn('ひとりで行く','buddy none','pearl')}
    <div class="partnerlist">${G.roster(s,chapter).filter(id=>id!==hero).map(id=>{
      const t=T[C[id].skill];
      return btn(pic(id)+`<span>${C[id].name}<small>${t.name}${cost(t.id)}</small><small>${t.text}</small></span>`,'buddy '+id,'partner option '+(buddy===id?'chosen':''));
    }).join('')}</div>`,'wide');
}
function snacks(id,message=''){
  const friends=G.roster(s,2);
  if(!friends.includes(id))return;
  const b=s.second,plate=b.pantry[id],recipe=B.recipes[id],points=G.balance(s);
  const treats={
    bun:{name:'ふっくらまんじゅう',text:'初期体力と上限＋8。いつも有効。'},
    power:{name:'力もち',text:'初期ちから＋1。'},special:recipe
  };
  const option=k=>{
    const owned=plate?.owned.includes(k),active=owned&&(k==='bun'||plate.active===k);
    const label=active?'有効':owned?'切替':B.prices[k]+' pt';
    return btn(I(k==='bun'?'heart':k==='power'?'star':'honey')+`<span><b>${treats[k].name}</b><small>${treats[k].text}</small></span><strong>${label}</strong>`,
      'feed '+id+'-'+k,'option recipe '+(active?'eating':''),active||!owned&&points<B.prices[k]);
  };
  const index=friends.indexOf(id),next=step=>friends[(index+step+friends.length)%friends.length];
  openBox('おやつ育成',`<div class="treathead">${round('back','snacks '+next(-1),'前のもちめ')}
    <div>${pic(id)}<div><h3>${C[id].name}</h3>${number('honey','おやつ '+points+' pt')}</div></div>
    ${round('next','snacks '+next(1),'次のもちめ')}</div>
    <small class="feedback" role="status">${message||'第二章の次の出発、EXの次の編成から有効。'}</small>
    <div class="stack recipes">${option('bun')}<small>下の2品はどちらか1つ。購入後は無料で切替</small>${option('power')+option('special')}</div>
    <div class="speaking">${plate?.owned.includes('special')?'「'+recipe.line+'」':'専用の「'+recipe.name+'」で、ひとことが聞けるよ。'}</div>
    <h3>この子が主人公の初突破</h3>
    <div class="stamps">${['first',...Object.keys(B.bosses)].map(f=>{
      const first=f==='first',done=first?s.heroes.includes(id):b.marks[id]>=f;
      return `<div class="${done?'stamped':''}">${first?'第一章':'第二章'}<br>${first?'制覇':f+'階'}<small>${done?'✓ 獲得済':'＋'+B.awards[f]+' pt'}</small></div>`;
    }).join('')}</div>
    <small>両章で敵を倒すと獲得。上の階、強敵、ボスほどたっぷり！</small>
    ${btn(page!=='home'?'したくに戻る':'図鑑に戻る',page!=='home'?'close':'book','pearl')}`,'snackbox');
}
const backGuide=`<h3>${I('star')}第二章　三時がこない</h3>
  <p>「三時をぬすめば、おやつはぜんぶ、ぼくのもの！」ところが、いつまでたってもプリンが出てきません。とげめを追って、同じ塔の裏階段へ。60階で三時を取り戻そう！</p>
  <p>第一章を制覇すると開放。第二章は初めから高難度です。おともは技をひとつ貸してくれます。特性と育成は主人公のものを使います。10・20・30階では、時計の合図が出た手に指定の行動を選ぼう。</p>
  <h3>${I('crown')}30階から、さらに上へ</h3>
  <p>30・40・50階の勝負のあとに、全回復しておみやげを選びます。40階はりんごを集め、50階は銀紙をはがそう。60階ではプリンを半分こ。勝負中に真ん中の目印を押すと、くわしい遊び方が読めます。</p>
  <h3>${I('honey')}おやつポイントと実績</h3>
  <p>開放後は第一章も対象。第一章は10階ごとに1・2・3 pt、第二章は2・4・6・8・10・12 pt。強敵は2倍、ボスは5倍。主人公ごとに第一章制覇で35、第二章で10階突破ごとに50・80・120・150・180・240 ptを初回だけ追加。以前の制覇分も受け取り済みです。</p>
  <p>負けても残るポイントで仲間を育成。図鑑かしたくの「おやつ育成」で選べます。育成は次に第二章を始めるときから有効です。</p>
  <h3>${I('soda')}ぱちぱち・わたあめ</h3>
  <p>対応する特性や装備があると「ぱちぱち」が最大3個たまります。たたくでためるときは連打でも1手ぶん。次の技で全部使い、1個につき盾を通り抜けて8ダメージ。</p>
  <p>「わたあめ」は次の1手だけ、数のぶん自動で防御。たたいても技を使っても有効です。どちらも次の勝負には持ち越せません。</p>`;
function help(){
  openBox('あそびかた',`<div class="guide">
    <h3>${I('leaf')}おやつの時間だよ。</h3>
    <p>雲の上の塔から放送が聞こえた。もちめと武器と道具を選んで、10階でお弁当、20階でお守りを受け取って、30階の鐘楼へ！</p>
    <h3>${I('shield')}次の手を読む</h3>
    <p>相手の吹き出しはこの手の予告。先に動くのはあなた。倒せば反撃を受けません。大きな攻撃には「まもる」を合わせよう。防御と相手の盾は1手限りです。</p>
    <h3>${I('star')}のびきりを狙う</h3>
    <p>たたくと のび＋1、まもると＋2。攻撃を防ぎきると、さらに＋1。技を使うと「のび」を消費。5までためると全消費して <b>ちから＋5</b> の追撃がつきます。</p>
    <p>道具は使い切りで、手番を使いません。長い勝負では8手目から相手のちからが毎手2ずつ上がります。</p>
    <h3>${I('honey')}みつと特性</h3>
    <p>「みつ」は自分の行動直後に残量分のダメージを与え、1ずつ減ります。盾も素通り。特性は持つだけで有効です。連打に「みつ」や「二度づき」を重ねてみよう。</p>
    <h3>${I('bag')}おみやげと道選び</h3>
    <p>武器と防具は各1つ。新しいものに交換できます。技・特性・道具は持てるだけ。勝ったら、おみやげか回復を選びます。こづかいで引き直しや買い物も。強敵に勝てば、ちから＋1！</p>
    <h3>${I('book')}友だちを増やす</h3>
    <p>百階ごとの特別戦を除き、勝った相手は35％、ボスは60％の確率で仲間になります。同じ種類に通算3勝で必ず加入。敗北しても仲間と記録は残り、装備や成長は挑戦ごとにリセットされます。</p>
    <h3>${I('crown')}10階の大噴火</h3>
    <p>ボスの体力を半分まで削ると、次は「大噴火グラタン」。予告が出た手にのびきりを放てば、噴火を止められます。20階をクリアすると準備画面に、相手の体力が2割増しでちからも2高い「おかわりモード」が登場！</p>
    <h3>${I('coin')}こづかいの使いどころ</h3>
    <p>勝つと2枚、強敵なら4枚、ボスは5枚。売店でおみやげとは別に1品だけ買えます。引き直しは同じ階で4枚、7枚、10枚と値上がり。各ボスのひとつ前の階では食事ができます。冒険を終えると残金はリセット。</p>
    <h3>${I('star')}20階の九つの灯</h3>
    <p>4手で9つの灯を消そう。たたく・まもるで1つ、攻撃を防ぎきると計2つ。技なら3つ、のびきりなら4つ。5手目の宴会は残った灯1つにつき6ダメージ。全部消すと相手に30ダメージ！ 宴会の後はまた9つ点灯します。</p>
    <h3>${I('crown')}30階の三つの鐘</h3>${bellGuide}
    ${s.wins?backGuide:'<p>30階を制覇すると、第二章とおやつ育成が開放されます。</p>'}
    ${s.second.clears?exGuide()+exTips():''}
    <p>行動ごとにこのブラウザに自動保存。右上の一時停止からタイトルに戻れます。</p>
  </div>`+btn('わかった！','close','gold'));
}

function bag(r){
  openBox('いまの持ち物',`<div class="summary">${number('heart',r.hp+' / '+r.max)}${number('star','ちから '+G.strength(r))}${number('coin',r.coins)}</div>
    ${r.chapter>=2?'<p>'+(r.chapter===3?exName(r.trip.mode):'第二章')+'　'+(r.buddy?'おともは'+C[r.buddy].name:'ひとりで冒険')+'</p>':''}
    ${r.flavor?'<p>'+(r.flavor==='special'?(B.recipes[r.hero]||D.guests.recipes[r.hero]).name+'　'+(B.recipes[r.hero]||D.guests.recipes[r.hero]).text:'力もち　ちから＋1')+'</p>':''}
    ${r.chapter===3?'<p>技 '+r.skills.length+'/5・特性 '+r.traits.length+'/8・道具 '+r.items.length+'/6<br>成長　体力＋'+(r.max-r.baseHP)+'/60　ちから＋'+(r.atk-r.baseAtk)+'/10</p>':s.wins?'<small>今回のおやつ ＋'+r.snackTotal+' pt　所持 '+G.balance(s)+' pt</small>':''}
    ${[r.weapon,r.armor,...r.traits,...r.skills,...r.items].filter(Boolean).map(id=>row(id)).join('')}
    <p>武器・防具はそれぞれ1つ。技と特性は重ねて持てます。</p>`);
}
function exPrediction(a){
  const o=a.outcome;
  return '与'+o.hit+(o.counter?'＋反射'+o.counter:'')+' 受'+o.taken+(o.recovered?' 回復'+o.recovered:'');
}
function skillList(r){
  openBox('わざを選ぶ',gauge(r)+`<p>${r.energy===5?'のびきり！ 追加の一撃つき':'のびを5までためると追加の一撃！'}</p>
    <div class="stack">${r.skills.map(id=>{
      const a=G.forecast(r,id);
      const borrowed=r.buddy&&C[r.buddy].skill===id;
      if(a.outcome){
        const n=G.tactics.cost(r,id),o=a.outcome;
        return btn((borrowed?note(C[r.buddy].name+'のわざ'):'')+row(id)+
          '<div class="details">'+(r.energy<n?'あと'+(n-r.energy)+'のび':exPrediction(a)+'　残り体力 '+o.hp+'／相手 '+o.enemy)+
          (n!==T[id].cost?'　追い風で必要のび '+n:'')+'</div>','act '+id,'option',r.energy<n);
      }
      return btn((borrowed?'<span class="borrowed">'+pic(r.buddy)+C[r.buddy].name+'のわざ</span>':'')+row(id)+`<div class="details">${a.direct}ダメージ${a.zap?'（ぱちぱち'+a.zap+'込み）':''}${a.stopped?'・合図成功':''}${a.move.serving?'・'+moveLabel(a,''):a.move.cancel?'・銀紙をはがす！':''}${a.block?'　防御 '+a.block:''}${a.cloud?'　次の防御＋'+a.cloud:''}${a.recover?'　回復 '+a.recover:''}${r.energy<T[id].cost?'　あと'+(T[id].cost-r.energy)+'のび':''}</div>`,'act '+id,'option',r.energy<T[id].cost);
    }).join('')}</div>`);
}
function items(r){
  openBox('どうぐを使う',`<p>道具は手番を使いません。ひとつにつき1回限り。</p>
    <div class="stack">${r.items.map((id,i)=>{
      const t=T[id],full=t.heal&&!t.size&&r.hp>=r.max||t.charge&&r.energy===5;
      return btn(row(id)+`<em>${full?'すでに満タン':t.flavor}</em>`,'use '+i,'option',full);
    }).join('')}</div>`);
}
function gauge(r){
  return `<div class="gauge ${r.energy===5?'full':''}"><b>のび</b>${Array.from({length:5},(_,i)=>`<i class="${i<r.energy?'lit':''}"></i>`).join('')}<b>${r.energy}/5</b></div>`;
}
function hpbar(x){
  return `<div class="health ${x.hp/x.max<=.28?'low':''}">${I('heart')}<div class="track"><i style="width:${100*x.hp/x.max}%"></i></div><b>${x.hp}<span> / ${x.max}</span></b></div>`;
}
function header(r,fight=false){
  const pos=(r.floor-1)%10+1;
  const right=round('bag','bag','持ち物')+round('pause','pause','一時停止');
  return `<header class="hud"><div class="level ${r.hard?'hot':''}">${r.chapter===3?'<small>EX</small>':r.chapter===2?'<small>第二章</small>':I(r.hard||r.room?.boss&&fight?'crown':'leaf')}${r.floor}階</div>
  <div class="steps">${Array.from({length:10},(_,i)=>`<i class="${i+1===pos?'current':i<pos?'passed':''}">${i===9?I('crown'):''}</i>`).join('')}</div>
  <div class="tools">${number('coin',r.coins)}${right}</div></header>
  ${r.chapter===3?exStrip(r,fight):''}
  ${fight?'':`<div class="quick">${pic(r.hero)}${hpbar(r)}${number('star','ちから '+G.strength(r))}</div>`}`;
}
const commands={hit:'たたく',guard:'まもる',skill:'わざ'};
function alarm(m){
  return btn(`<b>${m.clock?'いま！':(m.due-1)+'手後に'}「${commands[m.cue]}」</b>
    <span>${[3,2,1].map(n=>'<i class="'+(m.due<=n?'rung':'')+'">'+['','三','二','一'][n]+'時</i>').join('')}</span>
    <small>大技を止めよう　？</small>`,'clock','bells alarm '+(m.clock?'now':''));
}
const bossNotes={
  tree:['りんご狩り','「たたく」でりんごを1個拾います。連打でも1個。かごは3個まで。','「わざ」でかごのりんごを全部食べます。1個につき体力が12回復し、盾を通り抜けて36ダメージ！'],
  silverKing:['王様の銀紙','銀紙が残っていると、たたく・わざのダメージが35減ります。たたくと2枚、まもる・わざで1枚はがれます。','最後の1枚がはがれる手は軽減なし。相手の行動を止めて、続く2手はたたく・わざに追撃65！ そのあと銀紙が4枚に戻ります。'],
  archToge:['プリンを半分こ','6口のうち、とげめの分を3口にしよう。たたくと1口わたす。まもると1口もらう。わざならそのまま。','4手ごとに、その手の行動を終えてから食べます。3口ずつなら大技を止めて反動140！ ずれた数×40の攻撃は防御で減らせます。','食べたら盛り直し。とげめの体力が半分以下だと、次は1口か5口から始まります。']
};
function bossMark(e){
  if(!bossNotes[e.id])return '';
  const meter=(n,count,shape)=>Array.from({length:n},(_,i)=>I(shape,i<count?'filled':'empty')).join('');
  let title,icons,tip,now=false;
  if(e.id==='tree'){
    title='りんご狩り　'+e.apples+' / 3';
    icons=meter(3,e.apples,'apple');
    tip=e.apples?'技で回復'+12*e.apples+'・追撃'+36*e.apples:'たたいて集めよう';
  }else if(e.id==='silverKing'){
    now=!!e.exposed;
    title=now?'いまがチャンス！':'銀紙　残り'+e.foil+'枚';
    icons=now?meter(2,e.exposed,'star'):meter(4,e.foil,'foil');
    tip=now?'あと'+e.exposed+'手・追撃65':'たたくと2枚はがす';
  }else{
    const turns=4-e.step%4;
    now=turns===1;
    title=now?'この手で半分こ！':'あと'+turns+'手で半分こ';
    icons=meter(6,e.share,'custard');
    tip='とげめの分　'+e.share+'口 / 目標3口';
  }
  return btn('<b>'+title+'</b><span>'+icons+'</span><small>'+tip+'　？</small>','mechanic','bells mechanic '+e.id+(now?' now':''));
}
function moveLabel(q,label){
  const v=q.move;
  if(v.serving)return v.cancel?'半分こ！ 反動140':'受ける量 '+Math.max(0,v.damage-q.block);
  if(v.share!==undefined)return label+'・'+v.share+'口へ';
  if(v.cancel)return '銀紙をはがす！';
  return label;
}
function hitLabel(e,h){
  if(bossNotes[e.id])return moveLabel(h,h.direct+'ダメージ');
  if(h.stopped)return h.direct+'・合図成功';
  if(h.spark)return h.direct+'・ぱちぱち＋'+h.spark;
  if(h.chain)return h.direct+' 連携';
  if(e.shield||h.chord)return h.direct+' ダメージ';
  return h.power+(h.hits>1?'×'+h.hits:' ダメージ')+(h.syrup?'・みつ':'');
}
function guardLabel(e,b){
  if(bossNotes[e.id])return moveLabel(b,'防御 '+b.block);
  if(b.stopped)return '合図成功・反動'+b.stopped;
  return '防御 '+b.block+(b.cloud?'・次＋'+b.cloud:'・のび＋2');
}
function skillLabel(r,m,ready){
  if(!ready)return 'のび '+Math.min(...r.skills.map(id=>G.tactics.cost(r,id)))+' から';
  if(m.clock&&m.cue==='skill')return '合図成功！';
  if(r.e.id==='archToge')return m.share&&r.e.share===3?'半分こ！ 反動140':r.e.share+'口のまま';
  return r.energy===5?'のびきり！':'発動できる';
}
function fight(r){
  const e=r.e,m=G.intent(r),h=G.forecast(r,'hit'),b=G.forecast(r,'guard');
  const extra=(r.room.boss?'ボス':r.room.elite?'強敵':'');
  const ready=r.skills.some(id=>G.tactics.cost(r,id)<=r.energy);
  const active=(name,label,info,cmd,cls='',disable=false)=>btn(I(name)+`<span><b>${label}</b><small>${info}</small></span>`,cmd,'command '+cls,disable);
  return `<div class="arena">${header(r,true)}
    <div class="duo">
      <div class="meter"><h3>${C[r.hero].name}${number('star',G.strength(r))}</h3>${hpbar(r)}${gauge(r)}
        <div class="badges buffs">${r.spark?note('ぱちぱち'+r.spark):''}${r.cloud?note('わたあめ'+r.cloud):''}${r.cover?note('防御＋'+r.cover):''}${r.boost?note('ちから＋'+r.boost):''}</div></div>
      <div class="meter enemy"><h3>${extra?note(extra):''}${C[e.id].name}</h3>${hpbar(e)}
        <div class="forecast ${m.damage>b.block?'danger':''}"><b>${m.name}</b>
          <span>${m.damage?'攻撃 '+m.damage:''}${m.info?' '+m.info:''}</span></div>
        <div class="badges">${e.shield?number('shield',e.shield):''}${e.syrup?number('honey',e.syrup):''}${e.rage?note('本気'):''}</div></div>
    </div>
    <div class="ring">
      ${m.cue?alarm(m):e.id==='fox'?lanterns(e,m):e.chimes?bells(r):bossMark(e)||(r.chapter===3?exMark(r,m):'')}
      ${e.id==='king'&&(!e.rage||m.eruption)?`<div class="warning">${m.eruption?'のびきりで大噴火を止めよう！':'残り半分で大噴火！ のびをためよう'}</div>`:''}
      ${figure(r.hero,'ally')+figure(e.id,'foe '+(r.room.boss?'giant':''))}
    </div>
    <div class="console">
      ${btn(note(e.turn+'手目')+'<span>'+r.history.at(-1)+'</span><strong>›</strong>','log','log')}
      <div class="commands">
        ${active(T[r.weapon].icon,'たたく',h.outcome?exPrediction(h):hitLabel(e,h),'act hit','attack')}
        ${active('shield','まもる',b.outcome?exPrediction(b):guardLabel(e,b),'act guard','guard')}
        ${active('star','わざ',skillLabel(r,m,ready),'skills','skill '+(ready?'ready':''))}
        ${active('bag','どうぐ',r.items.length+' 個','items','goods',!r.items.length)}
      </div>
    </div>
  </div>`;
}
function routes(r){
  return `<h1 class="caption">どっちに進む？</h1><div class="routes">
    ${r.options.map((o,i)=>btn(o.event?
    `${note('寄り道')}<div class="spot">${I(D.events[o.event].icon)}</div><h2>${D.events[o.event].name}</h2><p>${D.events[o.event].hint}</p><b>勝負なし</b>`:
    `${note((o.elite?'強敵':'勝負')+(s.wins&&r.chapter!==3?'　おやつ＋'+G.points(r,o)+' pt':''))}${figure(o.id)}<h2>${C[o.id].name}</h2><p>${friendBook(o.id).open.includes(o.id)?'仲間になったもちめ':'仲間になるかも！'}</p><b>おみやげ・${o.focus}</b>${o.elite?'<small>さらに ちから＋1・こづかい＋2</small>':''}`,'enter '+i,'sheet path '+(o.elite?'elite':o.event?'rest':''))).join('')}
  </div>`;
}
function eventView(r){
  const ev=D.events[r.room.event];
  return `<section class="sheet event"><div class="spot">${I(ev.icon)}</div><h2>${ev.name}</h2><p>${ev.line}</p><div class="stack">${ev.options.map(([name,details,q],i)=>btn(`<div><b>${name}</b><small>${details}</small></div>${q.cost?number('coin',q.cost):I('next')}`,'visit '+i,'option',r.coins<(q.cost||0)||r.hp<=(q.pay||0))).join('')}</div></section>`;
}
function lanterns(e,m){
  return btn(`<b>${m.festival?'九灯の大宴会':(4-e.step%5)+'手で灯を消そう'}</b>
    <div>${Array.from({length:9},(_,i)=>`<i class="${i<e.lights?'lit':''}"></i>`).join('')}</div>
    <small>${e.lights?'残り '+e.lights+' 灯 ・ 攻撃 '+e.lights*6:'消灯成功 ・ 相手に30'}　？</small>`,'lights','lanterns');
}
const bellGuide='<p>3手の間に「たたく」「まもる」「わざ」を1回ずつ使おう。順番は自由。3つそろえば、大合唱を止めて相手に36ダメージ！</p><p>3手ごとに鐘は元に戻ります。7手目からの二番では、相手は毎手攻撃してきます。どうぐは手番を使いません。わざの「のび」が足りないときは、先にまもってみよう。</p>';
function bells(r){
  const e=r.e,keys={hit:'たたく',guard:'まもる',skill:'わざ'};
  const missing=Object.keys(keys).filter(x=>!e.chimes.includes(x));
  const low=missing.includes('skill')&&!r.skills.some(x=>G.tactics.cost(r,x)<=r.energy);
  const tip=missing.length>3-e.chimes.length?'大合唱に備えよう':missing.length===1?(low?'のびが足りない！':'次は「'+keys[missing[0]]+'」'):'3種を1回ずつ';
  return btn(`<b>${e.turn>6?'鐘の二番':'三つの鐘'}　あと${3-e.chimes.length}手</b>
    <span>${Object.entries(keys).map(([id,label])=>`<i class="${missing.includes(id)?'':'rung'}">${label}</i>`).join('')}</span>
    <small>${tip}　？</small>`,'bells','bells');
}
function payday(r){
  return (r.prize?number('honey','おやつ＋'+r.prize+' pt'):'')+
    (r.badge?'<b class="milestone">'+C[r.hero].name+'で初突破！ ＋'+r.badge+' pt</b>':'');
}
function lunch(r){
  if(r.chapter===3)return exStop(r);
  const high=r.floor===20,stop=G.stop(r.floor);
  return `<section class="reward bento">
    <h1 class="caption">${r.floor}階突破！</h1>
    <div class="prizes">${pic(r.e.id)}${stop.line||(r.chapter===2?(high?'「針は直したよ。三時だけ、まだないけど」':'「プリンを追って、時計の裏へ行ったよ」'):high?'「鐘の音をたどって。あと10階だよ」':'「朝ごはんは、もう10階上だよ」')}</div>
    <div class="prizes">${number('heart','最大＋'+stop.size+'・全回復')}${number('star','＋2')}${number('coin','＋'+r.money)}${r.join?'<b>'+C[r.join].name+'が仲間に！</b>':''}</div>
    ${r.prize?'<div class="prizes">'+payday(r)+'</div>':''}
    ${r.chapter===1&&high&&s.beats.fox===1&&!s.legacy?note('おかわりモードが開放された！'):''}
    <h2>${stop.name}をひとつ選んで${r.floor+1}階へ</h2>
    <div class="offers">${stop.choices.map(id=>btn(`${note('特性')}${I(T[id].icon)}<div><h3>${T[id].name}</h3><p>${T[id].text}</p></div>`,'lunch '+id,'sheet offer')).join('')}</div>
  </section>`;
}
function storeMenu(r){
  const daily=T[r.store.daily];
  openBox('ひとくち売店',`<div class="summary">${number('coin',r.coins+'枚')}${number('heart',r.hp+' / '+r.max)}</div>
    <p>この階で買えるのは1品。おみやげは別に選べます。</p>
    <div class="stack">${D.counter.map(([name,txt,q],i)=>{
      const unavailable=i===0&&r.hp===r.max||r.chapter===3&&i===2&&r.atk>=r.baseAtk+10&&r.max>=r.baseHP+60&&r.hp===r.max;
      return btn(`${I(['spoon',daily.icon,'star'][i])}<div><b>${i===1?daily.name:name}</b><small>${unavailable?(i===0?'体力は満タンです':'成長・体力とも上限です'):txt||daily.text}</small></div>${number('coin',q.cost)}`,'buy '+i,'option shopitem',r.coins<q.cost||unavailable);
    }).join('')}</div><p>${r.chapter===3?'100階ごとにこづかいはリセット。成長には上限があります。':r.floor%10===9?'次は'+(r.floor+1)+'階のボス。'+(r.floor+1===(r.chapter===2?B:D).last?'残ったこづかいは今回限りです。':'こづかいは上の階へ持ち越せます。'):(Math.ceil(r.floor/10)*10-1)+'階の食事は'+(r.floor<9?'6枚・12枚':'8枚・15枚')+'の定食あり。'}</p>
    ${btn('おみやげに戻る','close','pearl')}`);
}
function reward(r){
  const current=id=>T[id].kind==='武器'?r.weapon:T[id].kind==='防具'?r.armor:null;
  return `<div class="reward">
    <h1 class="caption">勝った！</h1>
    <div class="prizes">${number('coin','＋'+r.money)}${number('heart','＋'+r.regen)}${r.room.elite?number('star',r.chapter===3&&!r.gained?'ちから上限':'ちから＋1'):''}${payday(r)}
    ${r.join?`<b>${pic(r.join)}${C[r.join].name}が仲間に！</b>`:''}</div>
    <h2>おみやげをひとつ選ぼう</h2>
    <div class="offers">${r.loot.map(id=>{
      const t=T[id],cur=current(id);
      return btn(`${note(t.kind)}${I(t.icon)}<div><h3>${t.name}${cost(id)}</h3><p>${t.text}</p>
      ${cur?'<small>交換元　'+T[cur].name+'</small>':t.flavor?'<em>'+t.flavor+'</em>':''}</div>`,'take '+id,'sheet offer');
    }).join('')}</div>
    <div class="actions shopping">${btn('引き直す '+number('coin',G.price(r)),'reroll','pearl',r.coins<G.price(r))}
      ${btn(I('bag')+(r.store.sold?'購入済み':'売店'),'store','gold',r.store.sold)}
      ${btn(r.chapter===3?(r.hp===r.max?'見送る':'代わりに 回復18'):'代わりに '+number('heart','＋7'),'take snack','pearl',r.chapter!==3&&r.hp===r.max)}</div>
  </div>`;
}
function portrait(id){
  const photo=s.photos?.[id];
  const g=photo?.guests||['king','origin','seraph','fox','angel','dragon','ten'].filter(x=>x!==id);
  const guests=[g[0],g[4],g[1],id,g[2],g[5],g[3]];
  return `<div class="portrait"><b>${I('crown')} ${photo?.hard?'おかわり':'もちめの塔'}　30階制覇</b>
    <div>${guests.map(x=>pic(x)).join('')}</div>
    <strong>${C[id].name}と なかまたち</strong></div>`;
}
function result(r){
  const win=r.phase==='won',back=r.chapter===2;
  const ending=!win?'':back?`<div class="portrait teatime"><b>第二章　60階制覇</b><div>${[...new Set([r.hero,...(r.buddy?[r.buddy]:[]),'strawberry','toge'])].map(x=>pic(x)).join('')}</div>
    <strong>ふたりのいちごプリン</strong></div>
    <p>とげめが時計の針を、ちょん。<br>ぽーん、ぽーん、ぽーん。<br>「ぼくはもちめじゃないけど……」<br><b>「あしたの三時も、ここでいい？」</b></p>
    <p class="souvenir">ふたつの葉が、いっぺんに鳴った。<br>第二章「三時がこない」 おしまい</p>`:
    portrait(r.hero)+`<p>鐘を鳴らすと、下の階から足音がした。<br>「お待たせ。きょうは${r.dessert}だよ」<br>いちばん小さな席は、きみのぶん。<br><b>みんなで、いただきます。</b></p>
    <p class="souvenir">記念写真をもちめ図鑑に飾ったよ。</p>
    ${s.wins===1?'<p class="unlocked">第二章とおやつ育成が開放！<br>冒険のしたくで「三時がこない」を選ぼう。</p>':''}`;
  return `<div class="stage result ${win?'finale':''}">${motes()}<section class="sheet">
    <h1 class="caption">${win?(back?'とげめと、半分こ！':r.hard?'おかわりも完食！':'おやつの時間だよ！'):'ぺたんこになった…'}</h1>
    ${win?ending:`<div class="endcast">${figure(r.hero)}</div><p>「そろそろ、休憩にしよう。」<br>おやつの放送は、明日もきっと聞こえる。</p>`}
    ${win&&payday(r)?'<div class="prizes">'+payday(r)+'</div>':''}
    ${s.wins?'<p>今回のおやつ　計＋'+r.snackTotal+' pt（所持 '+G.balance(s)+' pt）</p>':''}
    <div class="summary">${number('crown',r.floor+'階')+number('star',r.kills+'勝')+number('coin',r.coins)}</div>
    <p>こづかい　もらった ${r.earned}枚　使った ${r.spent}枚</p>
    ${r.joins.length?`<h3>新しい仲間</h3><div class="joins">${r.joins.map(id=>`<span>${pic(id)}${C[id].name}</span>`).join('')}</div>`:'<p>集めた仲間と記録はそのまま残るよ。</p>'}
    <div class="actions">${btn('タイトルへ','finish','pearl')+btn('もう一度挑戦','retry','gold')}</div>
  </section></div>`;
}
function run(r){
  if(r.phase==='fight')return fight(r);
  if(r.phase==='regroup')return exStop(r);
  if(['won','lost'].includes(r.phase))return r.chapter===3?exResult(r):result(r);
  return `<div class="stage mid">${header(r)}<div class="centered">${({route:routes,event:eventView,reward,lunch})[r.phase](r)}</div></div>`;
}

function syncMusic(){
  const active=page==='run'&&s.sound&&s.music!==false&&!document.hidden&&!['won','lost'].includes(s.run.phase);
  Music(active?(s.run.chapter===3?exMusic(s.run):s.run.chapter===2?(s.run.floor===60?'midnight':s.run.floor%10===0?'chase':s.run.floor>30?'garden':'tick'):s.run.floor===30?'belfry':s.run.floor>20?'bakery':s.run.floor===20?'dawn':s.run.floor>10?'tea':s.run.floor===10?'roof':'hall'):'');
}
document.addEventListener('visibilitychange',syncMusic);
function draw(reset=true){
  syncMusic();
  const r=s.run;
  const scene=r?.chapter===3?exScene(r):r?.chapter===2?' second '+(r.floor>=31?(r.floor>50?'caramel':r.floor>40?'frost':'orchard')+(r.floor%10===0?' banquet':''):r.floor%10===0?'clockroom':r.floor>20?'moon':r.floor>10?'dawn':'bakery'):'';
  app.className=page+(page==='run'?' '+r.phase+(scene||(r.floor===30?' belfry':r.floor>20?' bakery':r.floor===20?' dawn':r.floor>10?' tea':r.floor===10?' moon':r.floor>=6?' sunset':'')):page==='setup'&&chapter===3?' moon ex':page==='setup'&&chapter===2?' clockroom':'');
  app.innerHTML=page==='home'?home():page==='setup'?setup():run(r);
  if(reset)window.scrollTo(0,0);
}
function pause(){
  rememberTab(true);
  openBox('ひとやすみ',`<p>${saved?'ここまでの冒険は保存されています。':'このブラウザでは保存できません。'}</p>
  <div class="stack">${btn('冒険に戻る','close','gold')+btn(I('save')+'セーブデータ','saves','pearl')+btn(I('help')+'あそびかた','help','pearl')+btn(I(s.sound?'sound':'mute')+(s.sound?'音を消す':'音を出す'),'sound','pearl')+btn('音楽　'+(s.music!==false?'ON':'OFF'),'music','pearl',!s.sound)+btn('タイトルへ','home','pearl')}</div>`);
}
let busy=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function floatText(target,text,cls=''){
  const n=document.createElement('b');n.className='float '+cls;n.textContent=text;target.append(n);setTimeout(()=>n.remove(),830);
}
function action(id){
  const r=s.run, info=G.act(s,id);if(!info)return;
  const end=r.phase!=='fight';save(end&&r.chapter===3);busy=true;
  if(!end)draw(false);
  const a=app.querySelector('.ally'),b=app.querySelector('.foe');
  a.classList.add(id==='guard'?'bracing':'lunge');if(info.hit)b.classList.add('ouch');
  if(info.hit)floatText(b,'−'+info.hit,info.bonus?'burst':'');
  if(info.chord)floatText(a,'三つの鐘！','blue');
  if(info.perfect)floatText(a,'ぴたり！','blue');
  if(info.taken)floatText(a,'−'+info.taken,'red');
  if(info.counter)floatText(b,'反射 '+info.counter,'blue');
  if(!end&&info.taken)b.classList.add('strike');
  sound(info.chord||info.special?'chord':id==='hit'?'hit':id==='guard'?'guard':'magic');
  setTimeout(()=>{
    busy=false;
    if(end){draw();sound(r.phase==='won'?'win':r.phase==='lost'?'lost':r.join?'join':'up')}
  },reduced.matches?70:end?650:365);
}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-do]');if(!el||el.disabled||busy)return;
  let [cmd,x]=el.dataset.do.split(' '),remove=[];
  const r=s.run;
  if(cmd==='exHelp')return openBox('三時のしおり','<div class="guide">'+exGuide()+exTips()+'</div>');
  if(cmd==='exDetails')return exDetails(r);
  if(cmd==='remove'){
    if(swap.remove.includes(+x))swap.remove=swap.remove.filter(i=>i!==+x);
    else swap.remove.push(+x);
    return swapBox(r);
  }
  if(cmd==='exchange'){
    ({cmd,x,remove}=swap);swap=null;
  }else if(r?.chapter===3&&['buy','visit','take','lunch'].includes(cmd)&&swapNeeded(r,cmd,x))return;
  if(cmd==='pet'){
    sound('tap');el.classList.remove('hopped');void el.offsetWidth;el.classList.add('hopped');
    floatText(el,'♥','red');return;
  }
  if(cmd==='sound'||cmd==='music'){
    if(cmd==='sound')s.sound=!s.sound;else s.music=s.music===false;
    save();sound('click');syncMusic();
    if(modal.open)pause();else draw(false);return;
  }
  if(cmd!=='act')sound(['start','take','visit'].includes(cmd)?'up':'click');
  if(cmd==='saves')return saveMenu();
  if(cmd==='compareTab'&&tabOption)return previewImport(Saves.encode(Saves.local(tabOption)));
  if(cmd==='export')return exportFile();
  if(cmd==='import')return modal.querySelector('#savefile').click();
  if(cmd==='transfer')return transfer();
  if(cmd==='copy')return copySave();
  if(cmd==='paste')return previewImport(modal.querySelector('#incode').value.trim());
  if(Object.hasOwn(backups,cmd)){
    try{return previewImport(Saves.encode(Saves.local(localStorage.getItem(backups[cmd][0]))))}catch{return saveError()}
  }
  if(cmd==='restore'){
    try{return previewImport(localStorage.getItem(undoKey))}catch{return saveError()}
  }
  if(cmd==='applySave')return applySave();
  if(cmd==='help')return help();
  if(cmd==='secondHelp')return openBox('裏階段のしおり','<div class="guide">'+backGuide+'</div>'+btn('わかった！','close','gold'));
  if(cmd==='partners')return partners();
  if(cmd==='snacks')return snacks(x);
  if(cmd==='feed'){
    const [id,k]=x.split('-'),owned=s.second.pantry[id]?.owned.includes(k);
    if(G.feed(s,id,k)){
      save();draw(false);sound('join');
      snacks(id,!saved?'自動保存できません。セーブを書き出してください。':owned?'おやつを切り替えたよ！':'いただきます！　−'+B.prices[k]+' pt');
    }
    return;
  }
  if(cmd==='mechanic'){
    const [title,...tips]=bossNotes[r.e.id];
    return openBox(title,'<div class="guide">'+tips.map(t=>'<p>'+t+'</p>').join('')+'<p>どうぐでは手番が進みません。</p></div>'+btn('勝負に戻る','close','gold'));
  }
  if(cmd==='clock'){
    const m=G.intent(r);
    return openBox('三時の合図',`<div class="guide"><h3>${m.clock?'この手':(m.due-1)+'手後'}に「${commands[m.cue]}」</h3>
      <p>時計が三時になる手に、合図と同じ行動を選ぶと大技を止めて相手に${B.backlash[r.e.id]}ダメージ！</p>
      <p>手前の2手は自由。「わざ」の合図なら、先にまもって、のびをためておこう。どうぐは時計を進めません。</p>
      ${r.e.id==='toge'?'<p>とげめは7手目から毎手攻撃してくるよ。</p>':''}</div>`+btn('勝負に戻る','close','gold'));
  }
  if(cmd==='pause')return pause();
  if(cmd==='bells')return openBox('三つの鐘','<div class="guide">'+bellGuide+'</div>'+btn('勝負に戻る','close','gold'));
  if(cmd==='lights')return openBox('九つの灯',`<div class="guide"><p>宴会までの4手で、できるだけ灯を消そう。</p><p>たたく・まもる　1灯<br>攻撃を防ぎきる　2灯<br>技　3灯<br>のびきり　4灯</p><p>5手目は残った灯1つにつき6ダメージ。まもることもできます。全部消すと相手に30ダメージ！</p></div>`+btn('勝負に戻る','close','gold'));
  if(cmd==='store')return storeMenu(r);
  if(cmd==='bag')return bag(r);
  if(cmd==='skills')return skillList(r);
  if(cmd==='items')return items(r);
  if(cmd==='book'||cmd==='roster')return album(cmd==='roster');
  if(cmd==='photo'&&s.heroes.includes(x))return openBox('てっぺんの記念写真',portrait(x)+(s.photos?.[x]?'<p>この日のおやつは、'+s.photos[x].dessert+'。</p>':'')+btn('図鑑へ戻る','book','pearl'),'wide');
  if(cmd==='inspect')return inspect(x);
  if(cmd==='log')return openBox('勝負のきろく','<div class="guide">'+r.history.map((line,i)=>'<p>'+i+'　'+line+'</p>').reverse().join('')+'</div>');
  if(cmd==='confirm')return openBox('新しい冒険',`<p>出発すると、${r.floor}階の途中経過を上書きします。<br>仲間と記録は残ります。${r.chapter===3?exRecords(s):''}</p><div class="actions">${btn('戻る','close','pearl')+btn('したくへ','setup','gold')}</div>`);
  if(modal.open)modal.close();
  switch(cmd){
    case 'close':return;
    case 'home':case 'setup':page=cmd;break;
    case 'chapter':
      if(G.playable(s,+x)){
        chapter=+x;retryKit=null;
        if(!G.roster(s,chapter).includes(hero))hero='plain';
        if(!G.roster(s,chapter).includes(buddy))buddy=null;
      }
      break;
    case 'mode':if(G.ex.available(s,x)){exMode=x;retryKit=null}break;
    case 'taste':tasting=tasting==='special'?'power':'special';break;
    case 'kit':kit=+x;break;
    case 'retryKit':retryKit=x==='keep'?null:+x;break;
    case 'exRetry':
      chapter=3;exMode=r.phase==='won'?'encore':r.trip.mode;
      retryKit=null;page='setup';break;
    case 'exStart':case 'regroup':{
      const choices={hero,buddy,kit,tasting};
      const ok=cmd==='regroup'?G.ex.regroup(s,choices):s.ex[exMode].checkpoint?
        G.ex.retryEx(s,exMode,retryKit):G.ex.depart(s,exMode,choices);
      if(!ok)return notice('編成をもう一度確認してね');
      syncPicks();page='run';break;
    }
    case 'buddy':buddy=x==='none'?null:x;break;
    case 'step':{
      const friends=G.roster(s,chapter);
      hero=friends[(friends.indexOf(hero)+Number(x)+friends.length)%friends.length];break;
    }
    case 'hero':hero=x;break;
    case 'weapon':weapon=x;break;
    case 'item':item=x;break;
    case 'hard':hard=!hard;notice(hard?'手ごわさ増量！ 敵の体力＋20％・ちから＋2':'ふつうの冒険');draw(false);return;
    case 'start':
      if(!G.start(s,hero,weapon,item,hard,chapter,buddy))return;
      s.run.pickWeapon=weapon;s.run.pickItem=item;page='run';break;
    case 'resume':syncPicks();page='run';break;
    case 'finish':case 'retry':s.run=null;page=cmd==='finish'?'home':'setup';break;
    case 'act':return action(x);
    case 'use':G.use(r,+x);break;
    case 'enter':G.enter(s,r.options[+x]);break;
    case 'visit':G.visit(s,+x,remove);break;
    case 'take':G.take(s,x,remove);break;
    case 'lunch':G.lunch(s,x,remove);break;
    case 'buy':G.buy(r,+x,remove);break;
    case 'reroll':G.reroll(r);break;
  }
  if(buddy===hero)buddy=null;
  save(['start','chapter','lunch','exStart','regroup','home'].includes(cmd));draw(!['hero','weapon','item','step','reroll','buy','buddy','chapter','mode','kit','retryKit','taste'].includes(cmd));
  if(!saved)notice('このブラウザでは保存できません');
});
modal.addEventListener('click',ev=>{
  if(ev.target===modal){const box=modal.getBoundingClientRect();if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)modal.close()}
});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&!modal.open&&!busy&&page==='run'&&s.run.phase==='fight'){ev.preventDefault();pause()}
});
draw();
