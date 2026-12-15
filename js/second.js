'use strict';
// The back stairs have their own routes and loot. Keep chapter one's tables in their original order.
function secondChapter({cast,add,friend,events}){
  const original=Object.keys(cast);
  add('特性',{
    salt:['塩むすびの芯','shield','まもると次の手にわたあめ6。',{soft:6}],
    stack:['もう一段','toast','たたくたびにぱちぱち＋1。1打ごとに威力＋1。',{spark:1,perHit:1}],
    ketchup:['お絵かき上手','honey','技でみつ＋3、次の手にわたあめ4。',{drizzle:3,cushion:4}],
    berry:['いちごは最後','milk','のびきりで体力を8回復。開始時にみつ＋2。',{rekindle:8,coat:2}],
    cook:['下ごしらえ','pan','開始時にぱちぱち2、のび＋1。',{fizz:2,start:1}],
    static:['パジャマの静電気','star','たたくたびにぱちぱち＋2。',{spark:2}],
    float:['波まかせ','soda','技で次の手にわたあめ9。',{cushion:9}],
    crescent:['満ち欠け','star','のびきりの追撃＋12。のびを1残す。',{nova:12,return:1}],
    hop:['二段跳び','leaf','技の直後にたたくか、その逆で追加9ダメージ。',{chain:9}],
    tick:['秒針の先回り','star','最初の3手はちから＋2。開始時にのび＋1。',{rush:2,start:1}],
    ghost:['すり抜け上手','scarf','技で7防ぎ、次の手にわたあめ4。',{skillGuard:7,cushion:4}],
    gust:['通り雨','honey','たたくたびにぱちぱち＋1。まもるとみつ＋3。',{spark:1,glaze:3}],
    prism:['七色の光','leaf','技の威力＋7。技で次の手にわたあめ5。',{skill:7,cushion:5}],
    robot:['充電中','shield','開始時にぱちぱち3。まもる力＋4。',{fizz:3,block:4}],
    thorn:['とんがりほっぺ','shield','防ぎきると9反射。まもると次の手にわたあめ4。',{counter:9,soft:4}]
  });
  add('技',{
    seaweed:['のりを巻く','shield','ちからの2倍で攻撃。次の手にわたあめ12。',{cost:3,mul:2,cloud:12}],
    tower:['特盛りぽん','toast','ちからの4倍で攻撃。次の手にわたあめ6。',{cost:4,mul:4,cloud:6}],
    omelet:['ふわとろ返し','pan','ちからで攻撃。体力を4回復し、次の手にわたあめ5。',{cost:2,mul:1,heal:4,cloud:5}],
    tart:['いちごの帽子','honey','ちからの2倍で攻撃。みつ＋5、体力を5回復。',{cost:3,mul:2,syrup:5,heal:5}],
    dinnerBell:['お鍋の合図','pan','ちからの3倍で攻撃。15防ぐ。',{cost:4,mul:3,guard:15}],
    flash:['ぱちんと稲妻','star','ちからの2倍で攻撃。6防ぐ。',{cost:2,mul:2,guard:6}],
    drift:['波乗りゼリー','soda','ちからの2倍で攻撃。みつ＋4、体力を3回復。',{cost:3,mul:2,syrup:4,heal:3}],
    mooncake:['半月のおせんべい','star','ちからの5倍で攻撃。体力を6回復。',{cost:5,mul:5,heal:6}],
    bounce:['耳から着地','leaf','ちからで攻撃。8防ぎ、次の手にわたあめ7。',{cost:2,mul:1,guard:8,cloud:7}],
    rewind:['五分前にもどる','star','ちからの3倍で攻撃。体力を12回復。',{cost:4,mul:3,heal:12}],
    boo:['うらめしごはん','scarf','ちからの2倍で攻撃。体力半分以下ならさらに＋18。',{cost:2,mul:2,lowHit:18}],
    squall:['夕立ちソーダ','soda','ちからの3倍で攻撃。みつ＋6。',{cost:4,mul:3,syrup:6}],
    spectrum:['虹のすべり台','leaf','ちからの3倍で攻撃。次の手にわたあめ15。',{cost:4,mul:3,cloud:15}],
    motor:['ぜんまい全開','star','ちからの5倍で攻撃。18防ぐ。',{cost:5,mul:5,guard:18}],
    poke:['とげとげ三時','crown','ちからの3倍で攻撃。9防ぐ。',{cost:3,mul:3,guard:9}]
  });
  add('武器',{pop:['はじけるストロー','soda','たたく威力＋3。たたくたびにぱちぱち＋1。',{power:3,spark:1},'飲む前に吹く派。']});
  add('防具',{sugarcoat:['わたあめの襟巻き','scarf','まもると次の手にわたあめ10。',{soft:10},'雨の日はお休み。']});
  friend('riceball','51','おにぎりもちめ',69,6,'salt','seaweed','具のことは聞かないで。',[['海苔でぎゅっ',.88],['角をつくる',0,'guard'],['ころり三角',1.48]],4);
  friend('burger','52','もちめバーガー',62,7,'stack','tower','上のパンが天井についた。',[['はさみうち',1.14],['追いチーズ',0,'power'],['段々ぽよん',1.43]]);
  friend('omurice','53','オムライスもちめ',58,7,'ketchup','omelet','ケチャップで書いたのは地図です。',[['赤い点線',.7,'drain'],['たまご返し',1.24],['湯気でひと息',0,'heal']]);
  friend('strawberry','54','いちごプリンもちめ',55,7,'berry','tart','とげめがずっとこっちを見ている。',[['つるん',.84],['お皿の陰',0,'guard'],['さくらんぼ疑惑',1.34]],-3);
  friend('chef','55','コックもちめ',65,8,'cook','dinnerBell','三時のおやつ、二時から煮てます。',[['あつあつ注意',1.08],['味見係を探す',0,'guard'],['お鍋の大行進',1.85,'clock'],['湯気がもくもく',.84,'drain'],['お皿くるり',1.15],['お鍋の大行進',1.85,'clock']]);
  friend('thunder','56','かみなりもちめ',54,8,'static','flash','近づくと前髪が立つ。',[['静電気',.82,'drain'],['充電',0,'power'],['ごろごろ',1.5]]);
  friend('jellyfish','57','くらげもちめ',60,7,'float','drift','流されるのにもこつがいる。',[['ゆらり',.75],['波のてっぺん',1.26],['ひとやすみ',0,'heal']]);
  friend('moon','58','おつきさまもちめ',56,8,'crescent','mooncake','きょうは右からかじられました。',[['雲に隠れる',0,'guard'],['月の引力',.88,'drain'],['満月落とし',1.41]]);
  friend('rabbit','59','うさぎもちめ',59,7,'hop','bounce','耳の先だけ先に到着。',[['ぴょん',1],['もうひと跳び',1.21],['耳で受ける',0,'guard']]);
  friend('chrono','60','クロノスもちめ',61,8,'tick','rewind','時計を直すのに、あと五分だけ。',[['短針つん',1],['長針ぐるり',1.16],['時計の逆回り',1.9,'clock'],['ねじを巻く',0,'power'],['五分のずれ',.97],['時計の逆回り',1.9,'clock']]);
  friend('phantom','61','おばけもちめ',57,7,'ghost','boo','うらめしや。めしやはどこですか。',[['ひゅう',.86,'drain'],['消えたふり',0,'guard'],['ばあっ',1.54]]);
  friend('storm','62','あらしもちめ',58,8,'gust','squall','洗濯物を取りこもう。',[['向かい風',1.14],['横なぐり',.92,'drain'],['台風の目',0,'power'],['追い風',1.35]]);
  friend('rainbow','63','にじいろもちめ',60,7,'prism','spectrum','好きな色は八色あります。',[['光のつぶ',.85],['雨あがり',0,'heal'],['虹の橋',1.34]]);
  friend('bot','64','ロボもちめ',70,6,'robot','motor','ぜんまいは毎朝自分で巻きます。',[['起動音',0,'power'],['全速前進',1.51],['ぴぴっ',.82,'drain']],8);
  friend('toge','65','とげめ',64,8,'thorn','poke','おやつの時間は、ぼくがもらった！',[['つんつん',.91],['よそ見のふり',1.1],['三時をぬすむ',2,'clock'],['プリンを隠す',0,'guard'],['お皿で突進',1.25],['三時をぬすむ',2,'clock']]);
  events.cart={name:'止まった屋台',icon:'soda',hint:'ぱちぱちとわたあめ',line:'「三時になったら閉めます」ずっと開いている。',options:[
    ['試飲する','体力を15回復。',{heal:15}],['はじけるストロー','武器を交換。たたく威力＋3、ぱちぱち＋1。',{cost:4,goods:['pop']}],['わたあめの襟巻き','防具を交換。まもると次の手にわたあめ10。',{cost:4,goods:['sugarcoat']}]]};
  events.clock={name:'柱時計の裏側',icon:'star',hint:'ぜんまいを巻こう',line:'一周巻いたら、きのうのいい匂い。',options:[
    ['ひと巻き','こづかい＋3、体力を8回復。',{earn:3,heal:8}],['ぐるぐる巻き','体力を12払って、ちから＋2。',{pay:12,atk:2}],['振り子で昼寝','最大体力＋8、体力を30回復。',{cost:7,size:8,heal:30}]]};
  events.cafe={name:'いちごの待合室',icon:'milk',hint:'とげめの席は窓ぎわ',line:'「プリンはふたつ。ひとつは、あとで来る子のぶん」',options:[
    ['いちごのへた取り','体力を24回復。',{heal:24}],['プリンを半分こ','体力を45回復。しゅわしゅわ水を入手。',{cost:8,heal:45,goods:['soda']}],['ひみつの盛り合わせ','体力を55回復。すっぱい顔のもとと非常用こたつを入手。',{cost:15,heal:55,goods:['plum','blanket']}]]};
  const {dish,recipes}=personalSnacks();
  const upper=(typeof module==='undefined'?finale:require('./finale.js'))({add,friend,events},dish);
  return {
    original, last:60, bosses:{10:'chef',20:'chrono',30:'toge',40:'tree',50:'silverKing',60:'archToge'},
    health:{10:235,20:460,30:790,40:1050,50:1280,60:1800},
    stops:upper.stops,upperDrops:upper.upperDrops,
    groups:[['riceball','burger','omurice','strawberry','gyoza','tako','shrimp'],
            ['thunder','jellyfish','moon','rabbit','snow','octo','space'],
            ['phantom','storm','rainbow','bot','strawberry','mage','dragon'],
            ['bird','kit','bonsai','fairy','clover','rabbit','flower'],
            ['icecube','parfaitCup','metal','golem','snow','jellyfish','bot'],
            ['starlet','vampire','flame','wizard','devil','moon','strawberry']],
    drops:['pop','sugarcoat','salt','stack','ketchup','static','float','hop','seaweed','flash','bounce','tart','tower'],
    cues:{chef:['guard'],chrono:['hit','skill'],toge:['skill','hit','guard','skill']},
    backlash:{chef:20,chrono:32,toge:48},
    prices:{bun:20,power:30,special:35},awards:{first:35,10:50,20:80,30:120,40:150,50:180,60:240},
    recipes:{...recipes,...upper.dishes}
  };
}
if(typeof module!=='undefined')module.exports=secondChapter;

// One signature dish per hero. The same numbers drive the menu and the battle effects.
function personalSnacks(){
  const descriptions={
    start:'開幕のび',fizz:'開幕ぱちぱち',spark:'たたくとぱちぱち',soft:'まもると次の手にわたあめ',
    cushion:'技で次の手にわたあめ',counter:'完全防御で反射',block:'まもる力',skill:'技の威力',
    prep:'まもると次のちから',inspire:'技の次のちから',luck:'完全防御で次のちから',rush:'最初の3手のちから',
    glaze:'まもるとみつ',coat:'開幕のみつ',drizzle:'技でみつ',sip:'みつがある間は毎手回復',
    nurse:'技で回復',after:'通常戦・強敵戦の勝利で回復',nova:'のびきりの追撃',rekindle:'のびきりで回復',
    perHit:'たたくの1打ごとに威力',wrap:'たたくの1打ごとに防御',ward:'毎手防御',late:'4手目から毎手防御',
    low:'体力半分以下でちから',chain:'たたくと技を交互に使うと追加ダメージ',skillGuard:'技で防御',return:'のびきりの後に残すのび'
  };
  function dish(name,effects,line){
    const text=Object.entries(effects).map(([k,n])=>descriptions[k]+'＋'+n).join('。')+'。';
    return {name,effects,line,text};
  }
  const recipes={
    plain:dish('ふた葉だんご',{start:1,skill:3},'右の葉と左の葉、いっぺんに鳴らすね。'),
    box:dish('四角い角砂糖',{counter:5,block:2},'ひとつくらい、丸い角もいいよね。'),
    pudding:dish('追いカラメル',{sip:1,drizzle:3},'底のところ、すくってくれる？'),
    sheep:dish('雲のまくらパン',{cushion:8,nurse:2},'あと五分。五分を、あと五回。'),
    shrimp:dish('衣のラスク',{rush:2,skill:4},'しっぽまでが遠足です。'),
    shroom:dish('木かげの水あめ',{coat:3,glaze:2},'あめのち、あめ。どっちも甘い。'),
    king:dish('おたま一杯のアイス',{nova:11,rekindle:4},'余ったら、わしが片づけよう。'),
    office:dish('三時の名刺せんべい',{fizz:2,chain:4},'本件、たいへんおいしく存じます。'),
    snail:dish('渦巻きパイ',{soft:7,prep:2},'あしたあたりに、もう一口。'),
    slime:dish('ふるふるラムネ',{spark:1,low:2},'コップを揺らすのは反則だよ。'),
    snow:dish('真夏のしろくま',{skillGuard:5,coat:2},'冷凍庫にも窓がほしいな。'),
    flower:dish('花びらジャム',{drizzle:4,nurse:2},'一枚ずつ違う味だよ。'),
    tako:dish('丸いソース飴',{glaze:3,counter:3},'そろそろ、ふうふうしてね。'),
    pixel:dish('つぶつぶチョコ',{perHit:1,fizz:2},'ひと粒が、ひと画素です。'),
    space:dish('小惑星グミ',{nova:16},'小さい星から順番にどうぞ。'),
    chest:dish('鍵穴ビスケット',{start:1,after:3},'中のおやつは自分用でした。'),
    baked:dish('きつね色の耳',{low:3,ward:1},'ここだけ、ちょっと香ばしい。'),
    gyoza:dish('羽根つき最中',{wrap:1,counter:4},'羽根は飛ぶためにあると思ってた。'),
    ten:dish('しっぽの塩あられ',{inspire:3,skill:2},'ひと粒だけ海の味がする。'),
    octo:dish('八本の飴細工',{spark:1,perHit:1},'両手いっぱい。あと六本もいっぱい。'),
    doll:dish('入れ子のシュー',{low:4},'最後のひとりが持っていたの。'),
    gold:dish('小判サブレ',{rush:2,start:1},'おつりは、かけらでいい？'),
    phoenix:dish('焼きたてマシュマロ',{return:1,rekindle:4},'焦げても、また白くなるよ。'),
    black:dish('真夜中の黒ごま',{late:4},'夜ふかしのお供に、どうぞ。'),
    clover:dish('四枚のリーフパイ',{luck:3,counter:4},'当たりの一枚は、きみに。'),
    fox:dish('九粒の金平糖',{fizz:2,nova:6},'ひと粒、しっぽが食べちゃった。'),
    devil:dish('いたずら小豆',{low:2,nurse:3},'歯みがき、もう一回すればいいよ。'),
    angel:dish('輪っかドーナツ',{skillGuard:4,cushion:5},'穴だけは残しておいてね。'),
    mage:dish('粉雪シュガー',{coat:4,skill:3},'甘くなあれ。あ、もう甘い。'),
    brave:dish('旅立ちの乾パン',{prep:2,soft:5},'おやつのあとで、出発しよう。'),
    dragon:dish('火の粉ポップコーン',{rush:2,fizz:1},'くしゃみ一回で一袋。'),
    muscle:dish('もちもち大福',{perHit:2},'左右交互に、よくかむんだ。'),
    melt:dish('とろけるあめ玉',{sip:2},'あれ、どこまでがあめ玉？'),
    long:dish('一丈ようかん',{nova:9,rekindle:6},'切らずに食べたら、来年だ。'),
    nessie:dish('湖畔のゼリー',{glaze:2,soft:6},'見つけたね。半分こしよう。'),
    seraph:dish('鐘のカステラ',{chain:6,nurse:2},'音の鳴るところは、みみです。'),
    origin:dish('はじめの白玉',{chain:8},'ずっと、この味だったよ。'),
    riceball:dish('海苔の小包',{block:3,soft:5},'具はね。もう食べちゃった。'),
    burger:dish('三段ホットケーキ',{perHit:1,wrap:2},'上と下、どっちからいく？'),
    omurice:dish('たまごボーロ',{drizzle:2,cushion:7},'ケチャップで、ありがとう。'),
    strawberry:dish('赤いひとさじ',{coat:3,rekindle:7},'あの子のぶんも、取っとこうね。'),
    chef:dish('味見のスフレ',{start:1,cushion:5},'つまみ食いも、仕事のうち。'),
    thunder:dish('雷おこし',{fizz:3},'鳴る前に、耳をふさいでね。'),
    jellyfish:dish('潮風サイダー',{cushion:10},'波といっしょに、いただきます。'),
    moon:dish('月見のあんこ',{return:1,nova:5},'まんまるに戻るまで、あと半分。'),
    rabbit:dish('耳ながクッキー',{chain:5,spark:1},'片耳ずつ、いっしょに食べよう。'),
    chrono:dish('秒針チュロス',{start:2},'一秒だけ、三時を長くしたよ。'),
    phantom:dish('透けるくず餅',{skillGuard:7},'あっ、おなかの中まで見える。'),
    storm:dish('夕立ちシャーベット',{glaze:3,spark:1},'晴れたら、虹を呼ぼうね。'),
    rainbow:dish('七色の寒天',{skill:8},'八色目はきみの好きな色。'),
    bot:dish('歯車ビスケット',{counter:6,ward:1},'オイシイ。モウイチマイ。'),
    toge:dish('いちごプリン',{counter:5,rekindle:8},'ぼくはもちめじゃないよ。……おかわり。')
  };
  return {dish,recipes};
}
