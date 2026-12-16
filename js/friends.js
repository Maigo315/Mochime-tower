'use strict';
// Order matches the supplied artwork. Each entry defines a complete playable
// friend, the enemy intent cycle and the tasting available on EX departures.
function exFriends({add,friend,cast,things}){
  const recipes={},ids=[];
  const traitNames={rest:'技で2手ねかせる',parcel:'余った回復を12まで包む',wind:'交互に風が吹く',ward:'毎手の防御',start:'開始のび',counter:'完全防御で反射',nurse:'技の回復',glaze:'まもるでみつ',spark:'たたくとぱちぱち',soft:'まもると次の防御',sip:'みつの手に回復',sticky:'みつ付与量',wrap:'たたく1打ごとに防御',drizzle:'技でみつ',skillGuard:'技の防御',fizz:'開始ぱちぱち',skill:'技の威力',perHit:'たたく1打の威力',prep:'まもった次のちから',inspire:'技の次のちから',nova:'のびきりの追撃',coat:'開始時のみつ',after:'勝利後の回復'};
  const explain=fx=>Object.entries(fx).map(([k,v])=>traitNames[k]+(['rest','parcel','wind'].includes(k)?'':'＋'+v)).join('。')+'。';
  const detail={guard:'防御',syrup:'みつ',heal:'回復',cloud:'次の手の防御',echo:'この手に反射',burst:'みつ1につき威力'};
  function addOne(id,name,hp,atk,traitName,fx,move,cost,mul,bonus,sweet,taste,quote,pattern){
    const trait=id+'Habit',skill=id+'Move',image=String(81+ids.length);
    if(cast[id]||things[trait]||things[skill])throw Error(id);
    const icon=fx.wind?'leaf':fx.parcel?'milk':fx.rest?'pillow':bonus.syrup||bonus.spendHoney?'honey':bonus.echo?'shield':'star';
    const desc='ちからの'+mul+'倍。'+Object.entries(bonus).map(([k,v])=>
      k==='rest'?'2手ねかせる。':k==='spendHoney'?'みつを最大'+v+'使い、1につき追撃4。':
      k==='repeatLast'?'ひとつ前の技の威力をもう一度だけ加える。':
      k==='imitate'?'相手の予告打点の半分を防御と追撃に。':detail[k]+'＋'+v+'。').join('');
    add('特性',{[trait]:[traitName,icon,explain(fx),fx]});
    add('技',{[skill]:[move,icon,desc,{cost,mul,...bonus}]});
    friend(id,image,name,hp,atk,trait,skill,quote,pattern,hp-60);
    recipes[id]={name:sweet,effects:taste,text:explain(taste),line:quote};
    ids.push(id);
  }
  addOne('doze','おやすみもちめ',63,7,'うとうと',{rest:1,start:1},'まくら返し',3,2,{rest:1,guard:14},'枕のマシュマロ',{soft:6},'起きてるよ。夢の中で。',[['目をこする',0,'guard'],['ねがえり',1.35],['二度寝',.65,'heal']]);
  addOne('pot','うえきばちもちめ',68,6,'根っこ時計',{rest:1,ward:2},'ひと晩の芽',2,1,{rest:1,cloud:16},'双葉のクッキー',{prep:4},'ここ、日当たりはどう？',[['芽が出た',.8],['お水をどうぞ',0,'heal'],['植え替え',1.45]]);
  addOne('yeast','はっこうもちめ',58,8,'夜明けの光',{rest:1,drizzle:3},'光の仕込み',4,3,{rest:1,syrup:8},'ふかふか蒸しパン',{sip:3},'電気を消すと、よく見えるよ。',[['ぷくぷく',.6,'drain'],['光をためる',0,'power'],['ぴかっと',1.6]]);
  addOne('chick','ぴよもちめ',56,8,'たまご当番',{rest:1,spark:1},'からを割る',3,2,{rest:1,heal:14},'たまごサンド',{fizz:2},'ひよこじゃなくて、ぴよだよ。',[['つつく',.85],['もう一度',.9],['からに戻る',0,'guard']]);
  addOne('care','いやしもちめ',66,6,'くすり包み',{parcel:1,nurse:6},'ほっぺ手当て',3,2,{heal:20},'はちみつ湯',{ward:2},'痛いの、ちょっと預かるね。',[['ばんそうこう',.7,'heal'],['ぎゅっと結ぶ',1.2],['包帯ころり',.75]]);
  addOne('white','しろもちめ',60,7,'白いふろしき',{parcel:1,soft:7},'雪の小包',4,3,{heal:12,cloud:14},'粉雪だんご',{nurse:5},'中身も、まっしろ。',[['白い息',.85],['かくれんぼ',0,'guard'],['雪のかたまり',1.45]]);
  addOne('round','まるもちめ',70,6,'輪っか結び',{parcel:1,sip:3},'まあるくおさめる',2,1,{heal:12,guard:10},'まんまる最中',{coat:6},'角っこって、どこ？',[['ひと回り',.7,'guard'],['ふた回り',1.05],['横転',1.15]]);
  addOne('meat','にくもちめ',64,8,'お弁当係',{parcel:1,after:6},'山盛り弁当',5,4,{heal:24},'骨つきビスケット',{start:2},'お肉の下にもお肉！',[['じゅうじゅう',1],['裏返す',.6,'power'],['いただきます',1.35]]);
  addOne('breeze','かぜもちめ',58,7,'風見の葉',{wind:1,start:1},'そよ風便',2,2,{cloud:9},'そよ風のゼリー',{perHit:2},'雲が追いつくまで、待とう。',[['そよそよ',.55,'drain'],['追い越す',1.35],['ひとやすみ',0,'heal']]);
  addOne('wolf','ウルフもちめ',59,8,'夜風の耳',{wind:1,prep:4},'遠くの返事',4,4,{echo:18},'満月せんべい',{counter:6},'となりの山も、わおん。',[['耳をすます',0,'power'],['遠ぼえ',1.5],['しっぽ',.8]]);
  addOne('pouch','カンガルーもちめ',68,6,'風のポケット',{wind:1,wrap:3},'袋からぴょん',3,2,{cloud:20,guard:8},'袋入りドロップ',{inspire:4},'ポケットにも、もうひとつ。',[['助走',.75],['ひとっとび',1.45],['袋を探る',0,'guard']]);
  addOne('gecko','とかげもちめ',62,7,'すきま風',{wind:1,glaze:4},'しっぽで着地',3,3,{syrup:5},'しっぽのパイ',{soft:6},'壁も階段のうちだよ。',[['壁のぼり',.6,'guard'],['天井から',1.25],['壁に戻る',.95]]);
  addOne('venom','どくもちめ',59,8,'紫のしずく',{coat:6,sticky:1},'にがい一滴',3,2,{spendHoney:8},'ぶどう飴',{drizzle:4},'これは、ぶどう味。たぶん。',[['味見',.7,'drain'],['紫の雨',1.3],['色を混ぜる',0,'power']]);
  addOne('gel','どくスライムもちめ',66,6,'つぶつぶ蜜',{glaze:5,sip:2},'とろり返し',3,2,{burst:2,guard:14},'ゆれる寒天',{coat:7},'お皿を傾けないでね。',[['こぼれる',1],['ひとつに戻る',0,'heal'],['たっぷり',1.45]]);
  addOne('lamia','ラミアもちめ',60,7,'とぐろの皿',{drizzle:5,ward:1},'ひと巻きごとに',4,3,{spendHoney:10,heal:14},'うずまきロール',{sticky:1},'最後のひと巻きは、きみの。',[['ひと巻き',.75,'drain'],['ふた巻き',.9],['ほどける',1.35]]);
  addOne('rose','ピンクもちめ',61,7,'花みつ',{sticky:2,after:3},'もも色の雲',2,1,{syrup:10,cloud:12},'桃のコンポート',{sip:3},'ほっぺは染めてないよ。',[['ほんのり',.6,'heal'],['まっかっか',1.4],['照れかくし',.7]]);
  addOne('stone','いしもちめ',72,6,'こだま石',{counter:10},'石切り遊び',3,2,{guard:28,echo:16},'小石あられ',{ward:2},'三日くらい、ここにいよう。',[['じっとする',0,'guard'],['坂道ころり',1.55],['小石',.8]]);
  addOne('carving','きぼりもちめ',64,7,'木の鳴る音',{counter:6,soft:6},'年輪のうた',2,1,{echo:24,guard:22},'切り株ケーキ',{prep:5},'春が来るたび、輪がひとつ。',[['年輪',.8,'guard'],['木のこだま',1.25],['木くず',.6]]);
  addOne('knight','せいきしもちめ',68,7,'白銀のふた',{counter:5,skillGuard:6},'お皿の誓い',4,3,{guard:32,echo:12},'銀のドラジェ',{start:2},'この一皿は、ぼくが守る。',[['一礼',0,'power'],['お皿を守る',.75,'guard'],['お皿を運ぶ',1.5]]);
  addOne('mercury','どろどろメタルもちめ',57,8,'流れる鏡',{counter:8,glaze:2},'銀の水たまり',3,2,{syrup:6,guard:24,echo:12},'銀色ラムネ',{drizzle:4},'すくうなら、スプーンで。',[['つるり',.8,'drain'],['ひかり返し',1.35],['鏡になる',0,'guard']]);
  addOne('tide','ポセイドンもちめ',67,7,'潮だまり',{soft:10,glaze:2},'引き潮の道',4,3,{cloud:20,syrup:7},'波の塩大福',{counter:6},'波の数だけ、おかわり。',[['引き潮',.7],['さざ波',.85],['満ち潮',1.9]]);
  addOne('pirate','かいぞくもちめ',61,8,'宝の地図',{start:2,prep:3},'箱いっぱいの星',4,4,{guard:14},'宝島タルト',{skill:8},'鍵はどこだ？ あ、開いてた。',[['地図ひらき',.8],['箱の鍵',1],['宝箱の番',1.7]]);
  addOne('sun','たいようもちめ',59,8,'ぽかぽか',{nurse:5,after:5},'ひなたぼっこ',3,2,{heal:14,cloud:14},'日だまりパイ',{nova:12},'影の子にもわけてね。',[['朝日',.8],['まぶしい昼',1.75],['夕日',.6,'heal']]);
  addOne('sage','けんじゃもちめ',60,7,'本のしおり',{rest:1,skill:5},'次のページ',3,3,{rest:1,guard:8},'文字入りクッキー',{fizz:2},'結末から読むのも、よし。',[['予習',.65],['小テスト',.9],['答え合わせ',1.85]]);
  addOne('slimeKing','キングスライムもちめ',73,6,'半分ずつ',{parcel:1,ward:2},'ぷるんと二段',4,3,{heal:18,guard:16},'二段ゼリー',{nurse:5},'ふたりでひとつの王冠です。',[['ぷるん',1.1],['小分け',.8],['分裂',1.7]]);
  addOne('crown','もちめキング',66,7,'王さまの風',{wind:1,counter:5},'玉座の席替え',3,3,{guard:12,echo:10},'王冠ブリュレ',{start:2},'窓ぎわと替わってくれぬか。',[['名札を配る',1],['席替え',1.8],['着席',.7,'guard']]);
  addOne('dream','ゆめのもちめ',64,7,'夢みごこち',{rest:1,soft:8},'あと五分',4,3,{rest:1,heal:18,cloud:12},'夢色わたあめ',{start:2},'あしたの夢も、見てるよ。',[['枕をふたつ',.9],['お昼寝',.6],['寝返り',1.05],['夢のつづき',1.4]]);
  addOne('tea','じゃしんもちめ',62,8,'苦い湯気',{glaze:5,sticky:1},'お茶だけもう一杯',4,4,{spendHoney:8,guard:12},'無糖の茶寒天',{coat:7},'砂糖は、そこに置いといて。',[['茶葉を量る',1],['お湯を注ぐ',.9,'guard'],['ひとくち',1.3],['おかわり',.75,'drain']]);
  addOne('infinite','むげんもちめ',60,7,'八の字',{inspire:6,fizz:1},'一度だけのおかわり',4,2,{repeatLast:1},'八の字ドーナツ',{skillGuard:6},'これでさいご。これでさいご。',[['ひとまわり',.75],['もうひとまわり',1.25],['ぐるぐる',.8,'drain']]);
  addOne('almost','もちめのようななにか',63,7,'似たもの同士',{wind:1,ward:1},'それっぽい動き',3,2,{imitate:1},'たぶん白玉',{start:2},'……ぽよ？',[['ぽよん？',.9],['ふりをする',.65,'guard'],['ぽよん！',1.45]]);
  return {ids,recipes,regular:ids.slice(0,20),bosses:ids.slice(20,26),special:ids.slice(26,28),limited:ids.slice(28)};
}
if(typeof module!=='undefined')module.exports=exFriends;
