'use strict';
// IDs are stable save keys. Effects are resolved by engine.js.
const TowerData = (() => {
  const things = {}, cast = {};
  function add(kind, map) {
    for (const [id, [name, icon, text, effect, flavor]] of Object.entries(map))
      things[id] = { id, kind, name, icon, text, ...effect, flavor };
  }
  add('武器', {
    toast:['角のたった食パン','toast','たたく威力＋4。',{power:4},'今朝はやけに強気だ。'],
    fork:['ふたごのフォーク','fork','たたくが半分のちからで2連打。各打＋1。',{hits:2,power:1},'片方はたぶんお兄ちゃん。'],
    spoon:['みつぬりスプーン','spoon','たたくたび、みつ＋2。',{syrup:2},'拭いても拭いても、あまい。'],
    pan:['給食のふた','pan','たたく威力＋5。まもる力＋4。',{power:5,block:4},'返却期限はきのう。']
  });
  add('防具', {
    pillow:['抱かれるまくら','pillow','毎ターン、ダメージを2防ぐ。',{ward:2},'なぜか向こうから抱いてくる。'],
    scarf:['長すぎマフラー','scarf','戦闘開始時、のび＋2。',{start:2},'巻き終わるころには春。']
  });
  add('道具', {
    milk:['お昼寝ミルク','milk','体力を22回復。',{heal:22},'よく振ると目が覚める。'],
    soda:['しゅわしゅわ水','soda','のびを満タンにする。',{charge:5},'気が大きくなる泡入り。'],
    jam:['家出ジャム','jam','相手にみつ＋8。',{syrup:8},'瓶から飛び出す準備はできている。']
  });
  add('特性', {
    gum:['二度づき','star','たたくの1打ごとに威力＋2。',{perHit:2}],
    rebound:['はね返るほっぺ','shield','攻撃を防ぎきると追加で8反射。',{counter:8}],
    honey:['あまい誘惑','honey','みつをつけるたび、さらに＋2。',{sticky:2}],
    vigor:['早起きの芽','leaf','戦闘開始時、のび＋1。',{start:1}],
    heal:['つまみぐい','milk','戦闘に勝つたび、追加で体力を5回復。',{after:5}],
    sugar:['角砂糖のかど','shield','まもる力＋3。防ぎきると4反射。',{block:3,counter:4}],
    caramel:['カラメルの海','honey','戦闘開始時、相手にみつ＋3。',{coat:3}],
    fluff:['もこもこ日和','pillow','毎ターン1防ぐ。',{ward:1}],
    tip:['えびのしっぽ','star','技の威力＋5。',{skill:5}],
    moss:['こっそり増殖','leaf','たたくの1打ごとにみつ＋1。',{syrup:1}],
    crown:['おやつの支配者','crown','戦闘開始時、のび＋2。技の威力＋3。',{start:2,skill:3}]
  });
  add('技', {
    puff:['もちのびプレス','star','ちからの3倍でぽよん。',{cost:3,mul:3}],
    wall:['角からごっつん','shield','ちからの2倍で攻撃。さらに14防ぐ。',{cost:3,mul:2,guard:14}],
    pour:['ぷるぷる洪水','honey','ちからで攻撃。みつ＋7。',{cost:3,mul:1,syrup:7}],
    nap:['寝返りごろん','pillow','ちからの2倍で攻撃。体力を7回復。',{cost:4,mul:2,heal:7}],
    fry:['二度揚げの舞','toast','ちからの4倍で攻撃。',{cost:4,mul:4}],
    sprout:['にょきにょき','leaf','ちからで攻撃。ついているみつの2倍を加算。',{cost:2,mul:1,burst:2}],
    decree:['おやつ没収','crown','ちからの3倍で攻撃。体力を6回復。',{cost:4,mul:3,heal:6}]
  });
  add('武器',{
    whisk:['泡の立つ泡立て器','fork','ちからの1/3（切上げ）で3連打。',{hits:3},'空気も一緒に混ぜこもう。'],
    pen:['早退のえんぴつ','pen','たたく威力＋2。のびをさらに1ためる。',{power:2,gain:1},'書いたらすぐに帰れる。'],
    ladle:['底なしおたま','spoon','たたくとみつ＋3。技の威力＋4。',{syrup:3,skill:4},'スープがすべて行方不明。'],
    baguette:['百年寝かせたパン','toast','たたく威力＋9。',{power:9},'発酵の向こう側を知っている。']
  });
  add('防具',{
    towel:['旅館のタオル','scarf','技を使うたび体力を4回復。',{nurse:4},'返さなくていいほう。'],
    lid:['小さなお弁当箱','pan','防ぎきると10反射。',{counter:10},'母の愛が飛び出す。'],
    shell:['二枚重ねの皮','shield','まもる力＋5。技でも5防ぐ。',{block:5,skillGuard:5},'包まれている安心感。'],
    apron:['こぼす前掛け','honey','まもるたび、相手にみつ＋4。',{glaze:4},'ポケットが裏向きだ。']
  });
  add('道具',{
    plum:['すっぱい顔のもと','leaf','この戦闘中、ちから＋4。',{buff:4},'口が元に戻らない。'],
    blanket:['非常用こたつ','pillow','次の1手で25防ぐ。',{cover:25},'出られなくなる前に投げよう。'],
    cake:['お誕生日のはしっこ','toast','最大体力＋5。体力も15回復。',{size:5,heal:15},'今日はだれかの誕生日。']
  });
  add('特性',{
    stub:['残業ゼロ宣言','pen','最初の3手はちから＋3。',{rush:3}],
    spiral:['のんびり上手','shield','まもると次の一手のちから＋4。',{prep:4}],
    jelly:['ゆれる本体','soda','攻撃を受けて体力が減るとのび＋1。',{pain:1}],
    frost:['ひんやり肌','shield','技を使うたび6防ぐ。',{skillGuard:6}],
    sun:['日なたぼっこ','leaf','技を使うたび体力を3回復。',{nurse:3}],
    sauce:['追いソース','honey','まもるたび、相手にみつ＋3。',{glaze:3}],
    pixel:['荒ぶる画素','star','たたくの1打ごとに威力＋3。',{perHit:3}],
    orbit:['星くず集め','star','のびきりの追加ダメージ＋15。',{nova:15}],
    loot:['貯めこみぐせ','coin','戦闘に勝つたびこづかい＋1。',{cash:1}],
    steel:['なぜか強気','star','ちから＋2。',{strength:2}],
    breathe:['やたらと深呼吸','soda','のびきりの後、のびを2残す。',{return:2}],
    double:['二の足踏み','fork','たたくの回数＋1（元の1打の威力を保つ）。',{repeat:1}],
    sip:['おすそわけ','milk','みつが残る間、毎ターン体力を2回復。',{sip:2}],
    sweet:['べつばら','toast','受けるダメージを毎ターン1防ぎ、戦闘後体力を3回復。',{ward:1,after:3}]
  });
  add('技',{
    leave:['定時ダッシュ','pen','ちからの2倍で攻撃。',{cost:2,mul:2}],
    shellRoll:['殻ごところん','shield','ちからで攻撃。22防ぐ。',{cost:3,mul:1,guard:22}],
    wobble:['ふるえる分身','soda','ちからの2倍で攻撃。みつ＋3。',{cost:3,mul:2,syrup:3}],
    ice:['かき氷の季節','shield','ちからの3倍で攻撃。10防ぐ。',{cost:4,mul:3,guard:10}],
    bloom:['満開の昼休み','leaf','ちからで攻撃。体力を10回復。',{cost:3,mul:1,heal:10}],
    sauceBall:['ソースの雨','honey','ちからの2倍で攻撃。みつ＋8。',{cost:4,mul:2,syrup:8}],
    noise:['解像度の逆襲','star','ちからの5倍で攻撃。',{cost:5,mul:5}],
    galaxy:['ぐるぐる銀河','star','ちからの3倍で攻撃。みつ＋4。',{cost:4,mul:3,syrup:4}],
    bite:['がぶっと開封','toast','ちからの2倍と所持金の半分で攻撃。お金は減らない。',{cost:3,mul:2,wealth:1}]
  });
  // enemy pattern = [intent label, relative damage, optional effect]
  function friend(id, image, name, hp, atk, trait, skill, quote, pattern, bulk=0) {
    cast[id]={id,image,name,hp,atk,trait,skill,quote,pattern,bulk};
  }
  friend('plain','16','もちめ',60,7,'vigor','puff','枝豆ではありません。',[['ぽよん',1],['深呼吸',0,'power'],['おおぽよん',1.45]]);
  friend('box','37','しかくもちめ',68,6,'sugar','wall','曲がったことも少し好き。',[['四隅を磨く',0,'guard'],['角アタック',1.45],['こつん',0.85]],4);
  friend('pudding','48','プリンもちめ',55,6,'caramel','pour','お皿から、ついに独立。',[['ぷるぷる',0.8],['おかわり',0,'heal'],['皿ごと突進',1.4]]);
  friend('sheep','14','ひつじもちめ',64,6,'fluff','nap','数えられると眠くなる。',[['まくら投げ',1.2],['うとうと',0,'heal'],['寝返り',1]]);
  friend('shrimp','19','エビフライもちめ',52,8,'tip','fry','衣だけ、ちょっと反抗期。',[['衣をつける',0,'power'],['サクッ',1.6],['しっぽぺち',0.8]],-3);
  friend('shroom','36','きのこもちめ',58,6,'moss','sprout','かさは雨漏りする。',[['胞子ぽん',0.8,'drain'],['にょき',1],['かさを開く',0,'guard']]);
  friend('king','11','だいまおうもちめ',66,8,'crown','decree','エプロンの結び目は、かた結び。',[['おたま一振り',1],['味見',0,'guard'],['大盛り一丁',1.5],['つまみ食い',0.8,'drain']]);
  friend('office','23','サラリーマンもちめ',56,7,'stub','leave','本日は直行直帰です。',[['出勤',1.15],['会議が長引く',0,'power'],['駆け込み退勤',1.55]]);
  friend('snail','06','かたつむりもちめ',64,6,'spiral','shellRoll','近所の散歩に二泊三日。',[['留守にします',0,'guard'],['ただいま',1.65],['居留守',0,'power']],6);
  friend('slime','24','スライムもちめ',62,7,'jelly','wobble','コップでの移動を希望。',[['ぷるん',0.8,'drain'],['はずむ',1.1],['水分補給',0,'heal']]);
  friend('snow','45','ゆきだるまもちめ',55,7,'frost','ice','夏休みの予定は冷蔵庫。',[['吹雪',1.15,'drain'],['雪を集める',0,'guard'],['雪玉どん',1.3]]);
  friend('flower','13','はなもちめ',54,7,'sun','bloom','頭の上は今日も快晴。',[['花粉をとばす',0.7,'drain'],['水やり',0,'heal'],['花びらの嵐',1.45]]);
  friend('tako','38','たこやきもちめ',56,7,'sauce','sauceBall','中はまだちょっと熱い。',[['ソース多め',0,'power'],['青のり吹雪',0.95,'drain'],['熱々ころり',1.35]]);
  friend('pixel','35','画質の悪いもちめ',49,7,'pixel','noise','近くによると余計に見えない。',[['読み込み中',0,'power'],['圧縮失敗',1.75],['モザイク',0,'guard']],-3);
  friend('space','09','ぎんがもちめ',60,7,'orbit','galaxy','おなかの中で星が生まれた。',[['流星群',1.25],['公転',0,'power'],['星の引力',1,'drain']]);
  friend('chest','32','ミミックもちめ',62,7,'loot','bite','箱のほうが本体かもしれない。',[['ぱかっ',1.4],['ぱたん',0,'guard'],['かじる',0.9]]);
  add('特性',{
    char:['焦げ目は勲章','toast','体力が半分以下だとちから＋4。',{low:4}],
    fold:['ひだの数だけ','shield','たたくの1打ごとに2防ぐ。',{wrap:2}],
    picnicRice:['海苔の包容力','leaf','技の後、次の一手のちから＋4。',{inspire:4}],
    arms:['手が余る','fork','たたくの1打ごとに威力＋1。のびきりの追撃＋8。',{perHit:1,nova:8}],
    nesting:['中にもいます','bag','戦闘ごとに1度、致命傷を体力1で耐える。',{life:1}],
    shine:['小銭のきらめき','coin','こづかいを5枚以上持つとちから＋2。戦闘開始時のび＋1。',{purse:2,start:1}],
    ash:['焼き直し','star','のびきりで体力を10回復。',{rekindle:10}],
    shade:['夜ふかし上手','star','戦闘の4手目から毎手3防ぐ。',{late:3}],
    fortune:['四枚ぶんの幸運','leaf','防ぎきると次の一手のちから＋5。',{luck:5}],
    tails:['しっぽの予備','crown','戦闘開始時のび＋2。のびきりの後、のびを1残す。',{start:2,return:1}],
    layers:['しましまサンド','toast','たたくの直後に技、技の直後にたたくと追加で16ダメージ。',{chain:16}],
    rice:['鉄壁のおにぎり','shield','まもる力＋5。防ぎきると10反射。',{block:5,counter:10}],
    parfait:['底まであんみつ','honey','たたくの1打ごとにみつ＋1。技のたびにみつ＋4。',{syrup:1,drizzle:4}]
  });
  add('技',{
    scorch:['おこげ返し','toast','ちからの3倍で攻撃。体力が半分以下ならさらに＋12。',{cost:3,mul:3,lowHit:12}],
    steam:['むし焼き包囲網','pan','ちからの2倍で攻撃。16防ぐ。',{cost:3,mul:2,guard:16}],
    riceball:['おにぎりころころ','leaf','ちからで攻撃。体力を6回復。',{cost:2,mul:1,heal:6}],
    ink:['まっ黒おしるこ','honey','ちからで攻撃。みつ＋5、12防ぐ。',{cost:3,mul:1,syrup:5,guard:12}],
    dolls:['ぞろぞろ行進','bag','ちからの3倍で攻撃。持っている道具1個につき＋4。',{cost:3,mul:3,stock:4}],
    glint:['金ぴか小判焼き','coin','ちからの3倍で攻撃。こづかいの枚数を加算。消費なし。',{cost:4,mul:3,wealth:2}],
    embers:['灰からホカホカ','star','ちからの3倍で攻撃。体力を10回復。',{cost:4,mul:3,heal:10}],
    eclipse:['消灯の合図','star','ちからの4倍で攻撃。8防ぐ。',{cost:4,mul:4,guard:8}],
    leaves:['葉っぱの雨','leaf','ちからで攻撃。10防ぐ。',{cost:2,mul:1,guard:10}],
    dawn:['九色あられ','crown','ちからの4倍で攻撃。みつ＋9。',{cost:5,mul:4,syrup:9}]
  });
  add('武器',{
    skewer:['団子のない串','fork','ちからの半分（切上げ）で2連打。1打ごとに2防ぐ。',{hits:2,wrap:2}],
    kettle:['おしゃべり急須','spoon','たたく威力＋4。技でみつ＋5。',{power:4,drizzle:5}]
  });
  add('防具',{
    mitt:['片手の鍋つかみ','shield','技の後、次の一手のちから＋5。',{inspire:5}],
    band:['二度寝のはちまき','scarf','毎手2防ぐ。のびきりで体力を6回復。',{ward:2,rekindle:6}]
  });
  friend('baked','44','やきもちめ',64,7,'char','scorch','焼き加減は気分次第。',[['炭火でじわり',.9],['裏返す',0,'power'],['ぷくっと破裂',1.55]]);
  friend('gyoza','21','ギョウザもちめ',61,6,'fold','steam','左右で焼き方を変えている。',[['羽根を広げる',0,'guard'],['鉄板の舞',1.3],['水を差す',.8,'drain']],6);
  friend('ten','39','てんむすもちめ',57,7,'picnicRice','riceball','飛び出た分だけ、えらい。',[['海苔巻き',1],['ひとつまみ',.7,'drain'],['衣がえ',0,'guard']]);
  friend('octo','26','タコもちめ',59,7,'arms','ink','拍手に時間がかかる。',[['墨まみれ',.75,'drain'],['八拍子',1.35],['足を数える',0,'heal']]);
  friend('doll','49','マトリョーシカもちめ',50,8,'nesting','dolls','一人前は何人分？',[['中からもう一人',0,'power'],['全員でごろん',1.4],['しまいこむ',0,'guard'],['ころり',1.1]],10);
  friend('gold','22','ゴールデンもちめ',56,7,'shine','glint','磨きすぎてまぶしい。',[['おつりです',1.1],['磨きます',0,'power'],['小判の雨',1.35]],-6);
  friend('phoenix','30','フェニックスもちめ',55,7,'ash','embers','一日の始まりはトースター。',[['焼き戻し',0,'heal'],['熱風',1.4],['火の粉',.8,'drain']]);
  friend('black','10','くろもちめ',65,7,'shade','eclipse','夜中にこっそり黒ごまを足す。',[['消灯',1,'drain'],['二度寝',0,'guard'],['寝ぼけ突進',1.4]]);
  friend('clover','18','よつばもちめ',58,7,'fortune','leaves','たまに五枚目が迷いこむ。',[['葉っぱ隠れ',0,'guard'],['朝露',.8],['四つ角パンチ',1.3]]);
  friend('fox','08','きゅうびのもちめ',63,8,'tails','dawn','朝ごはんは、九回に分けて。',[['しっぽでぱたぱた',.82],['お茶をつぐ',0,'guard'],['朝焼けの舞',.96],['ふっと息を吸う',0,'power'],['九灯の大宴会',0,'festival']]);
  // 21〜30階　星のパン工房
  add('特性',{
    dare:['深夜の背徳感','star','体力半分以下でちから＋5。技で体力を2回復。',{low:5,nurse:2}],
    feathers:['ふわっと着地','leaf','技を使うたび5防ぎ、体力を3回復。',{skillGuard:5,nurse:3}],
    flour:['まほうの白い粉','soda','技でみつ＋3。のびきりの追加ダメージ＋8。',{drizzle:3,nova:8}],
    vow:['負けそうな予感','shield','まもると次の一手のちから＋3。防ぎきると6反射。',{prep:3,counter:6}],
    kiln:['歩く石窯','toast','最初の3手はちから＋3。4手目からは毎手2防ぐ。',{rush:3,late:2}],
    flex:['見せたがり','star','たたくの1打ごとに威力＋2。技の威力＋4。',{perHit:2,skill:4}],
    goo:['足もと注意','honey','戦闘開始時、相手にみつ＋4。みつが残る間、毎手体力を1回復。',{coat:4,sip:1}],
    stretch:['長い目で見る','scarf','のびきりの後、のびを2残し体力を5回復。',{return:2,rekindle:5}],
    ripple:['湖のうわさ','soda','まもるとみつ＋4。技の後、次の一手のちから＋3。',{glaze:4,inspire:3}],
    halo:['輪っかの予備','crown','戦闘開始時のび＋2。攻撃を防ぎきると次のちから＋5。',{start:2,luck:5}],
    first:['はじまりのひと粒','leaf','戦闘開始時のび＋1。たたくと技を交互に使うと追加で8ダメージ。',{start:1,chain:8}],
    crust:['パン耳の指輪','toast','たたくの1打ごとに威力＋5、3防ぐ。',{perHit:5,wrap:3}],
    cloud:['綿雲のおまもり','shield','まもる力＋8。まもると次の一手のちから＋7。',{block:8,prep:7}],
    comet:['流れ星のかけら','star','技を使うたび体力を7回復。のびきりの追加ダメージ＋24。',{nurse:7,nova:24}]
  });
  add('技',{
    midnight:['夜中のつまみ食い','toast','ちからの2倍で攻撃。体力半分以下ならさらに＋16。',{cost:3,mul:2,lowHit:16}],
    wing:['羽毛ぶとん到来','pillow','ちからで攻撃。12防ぎ、体力を5回復。',{cost:3,mul:1,guard:12,heal:5}],
    whisking:['星までかき混ぜ','star','ちからの2倍で攻撃。ついているみつの2倍を加算。',{cost:4,mul:2,burst:2}],
    march:['いざ、おつかい','shield','ちからの3倍で攻撃。12防ぐ。',{cost:4,mul:3,guard:12}],
    fire:['こんがり吐息','toast','ちからの3倍で攻撃。みつ＋3。',{cost:3,mul:3,syrup:3}],
    pose:['仕上げのポーズ','star','ちからの4倍で攻撃。体力を4回復。',{cost:4,mul:4,heal:4}],
    puddle:['溶けても平気','honey','ちからで攻撃。みつ＋4、体力を3回復。',{cost:2,mul:1,syrup:4,heal:3}],
    noodle:['ながーい一日','scarf','ちからの4倍で攻撃。20防ぐ。',{cost:5,mul:4,guard:20}],
    splash:['水面から失礼','soda','ちからの2倍で攻撃。みつ＋4、10防ぐ。',{cost:3,mul:2,syrup:4,guard:10}],
    chorus:['天までおかわり','crown','ちからの3倍で攻撃。体力を9回復。9防ぐ。',{cost:4,mul:3,guard:9,heal:9}],
    seed:['ひと粒ころり','leaf','ちからの2倍で攻撃。体力を3回復。',{cost:2,mul:2,heal:3}]
  });
  add('武器',{rolling:['逃げるめん棒','pen','たたく威力＋6。のびをさらに1ためる。',{power:6,gain:1},'ときどき先に帰ってしまう。']});
  add('防具',{oven:['焼きたてミトン','pan','毎手3防ぐ。防ぎきると7反射。',{ward:3,counter:7},'右手用がふたつ届いた。']});
  friend('devil','01','あくまもちめ',58,8,'dare','midnight','歯をみがいたあとに、もうひとくち。',[['ひとくちだけ',.85,'drain'],['悪い相談',0,'power'],['もうひとくち',1.48]]);
  friend('angel','12','てんしもちめ',61,7,'feathers','wing','輪っかは両面きつね色。',[['粉雪シュガー',.78],['天使のわけまえ',.7,'heal'],['羽をたたむ',0,'guard'],['輪投げ',1.3]]);
  friend('mage','15','まほうつかいもちめ',54,8,'flour','whisking','ちちんぷいぷい、あとは中火。',[['予熱',0,'power'],['小麦粉の嵐',1.2],['味見の呪文',.8,'drain']]);
  friend('brave','17','ゆうしゃもちめ',68,7,'vow','march','毛布から出た。それだけで勇者。',[['出発の一歩',1],['いったん帰宅',0,'guard'],['忘れ物だ！',1.4]],6);
  friend('dragon','27','ドラゴンもちめ',64,8,'kiln','fire','くしゃみでパンが焼けました。',[['鼻がむずむず',0,'power'],['へっくしゅん',1.56],['余熱',.68]],8);
  friend('muscle','33','ムキムキもちめ',65,8,'flex','pose','きょうは右ほっぺの日。',[['右ほっぺ',1.1],['左ほっぺ',1.1],['鏡を見る',0,'guard']],10);
  friend('melt','40','どろどろもちめ',55,7,'goo','puddle','床がわたしで、わたしが床で。',[['じわじわ',.6,'drain'],['べったり',.92],['ひとまとめ',0,'heal'],['床ごと',1.35]]);
  friend('long','41','ながもちめ',59,8,'stretch','noodle','先頭のほうは、もう頂上です。',[['ながい前置き',0,'guard'],['まだ前置き',.65],['本題',1.55]]);
  friend('nessie','42','もちめっしー',63,7,'ripple','splash','正体は、もちめらしい。',[['水しぶき',.76],['未確認',0,'heal'],['大発見',1.48]]);
  friend('seraph','25','セラフもちめ',64,8,'halo','chorus','みっつの音で、みんなを呼んで。',[['ひとひらの羽',1],['鐘を磨く',0,'power'],['おやつの大合唱',1.85,'peal'],['息をすう',0,'guard'],['天の拍手',1.15],['おやつの大合唱',1.85,'peal']]);
  friend('origin','20','オリジナルもちめ',60,7,'first','seed','いちばん最初に並んでたよ。',[['ぽよん',1]]);
  const summit=['devil','angel','mage','brave','dragon','muscle','melt','long','nessie'];
  const charms=['crust','cloud','comet'];
  const upper=['baked','gyoza','ten','octo','doll','gold','phoenix','black','clover'];
  const lunch=['layers','rice','parfait'];
  const counter=[
    ['ほうじ茶休憩','体力を18回復。',{cost:5,heal:18}],
    ['日替わり包み','',{cost:6}],
    ['ちから餅','この冒険中ちから＋1。最大体力と体力も＋5。',{cost:11,atk:1,size:5,heal:5}]
  ];
  const events={
    stars:{name:'星くずの粉ひき場',icon:'star',hint:'体力か、めん棒か、ちからか',line:'「星座の形は、ふるいにかけると消えます」',options:[
      ['雲の上で休む','体力を18回復。',{heal:18}],['めん棒をつかまえる','逃げるめん棒に持ち替える。たたく威力＋6、のび獲得＋1。',{cost:6,goods:['rolling']}],['石臼を回す','体力を14払って、ちから＋2。',{pay:14,atk:2}]]},
    dough:{name:'ふくらみ相談室',icon:'leaf',hint:'発酵のお悩みを解決',line:'「これ以上ふくらむと、家に入れないんです」',options:[
      ['相談にのる','体力を8払って、こづかい＋4。',{pay:8,earn:4}],['一緒にふくらむ','最大体力＋12。体力を32回復。',{cost:8,size:12,heal:32}],['ガス抜きする','体力を14回復。',{heal:14}]]},
    dinner:{name:'さいごの味見',icon:'toast',hint:'30階へ、最後の腹ごしらえ',line:'大きな食卓に、小さな名札がひとつ足りない。',options:[
      ['パンのすみっこ','体力を22回復。',{heal:22}],['月のクロワッサン','体力を45回復。しゅわしゅわ水を入手。',{cost:8,heal:45,goods:['soda']}],['鐘楼のおやつ箱','体力を55回復。非常用こたつとすっぱい顔のもとを入手。',{cost:15,heal:55,goods:['blanket','plum']}]]},
    kettle:{name:'雲上の茶屋',icon:'spoon',hint:'お茶と引き換えにひと休み',line:'「茶柱が立ちすぎて、森になりました」',options:[
      ['薄いお茶','体力を14回復。',{heal:14}],['とびきり濃いお茶','最大体力＋10。体力を30回復。',{cost:7,size:10,heal:30}],['茶柱を一本もらう','体力を10払って、ちから＋2。',{pay:10,atk:2}]]},
    bell:{name:'鈴の無人販売所',icon:'star',hint:'買い物か、お手伝い',line:'鈴を鳴らすと、となりの鈴が返事をした。',options:[
      ['鈴を磨く','体力を8払って、こづかい＋4。',{pay:8,earn:4}],['朝の福袋','お誕生日のはしっこと非常用こたつを入手。',{cost:8,goods:['cake','blanket']}],['ひと休み','体力を10回復。',{heal:10}]]},
    morning:{name:'日の出の仕出し屋',icon:'toast',hint:'20階前の最後の買い物',line:'まだ朝じゃないので、朝食の練習中。',options:[
      ['おかゆの試食','体力を16回復。',{heal:16}],['早起き定食','体力を45回復。しゅわしゅわ水を入手。',{cost:8,heal:45,goods:['soda']}],['全部のせ朝ごはん','体力を40回復。非常用こたつとすっぱい顔のもとを入手。',{cost:15,heal:40,goods:['blanket','plum']}]]},
    bath:{name:'雲の銭湯',icon:'soda',hint:'ゆっくり体力回復',line:'番台には、使い終わった雲が干してある。',options:[
      ['肩までつかる','体力を24回復。',{heal:24}],['牛乳を持ち帰る','お昼寝ミルク1本と、のびが増える長すぎマフラー。',{goods:['milk','scarf']}]]},
    bakery:{name:'あべこべパン屋',icon:'toast',hint:'ちからか体力を強化',line:'しょっぱいクリームパンと、あまい塩パン。',options:[
      ['あまい塩パン','最大体力＋8、体力を16回復。',{size:8,heal:16}],['しょっぱいクリームパン','体力を6払って、ちから＋2。',{pay:6,atk:2}]]},
    shop:{name:'屋台の忘れもの',icon:'coin',hint:'こづかいでお買い物',line:'持ち主が現れないので、売ることにしたらしい。',options:[
      ['大人買い','ちから＋2。体力を20回復。',{cost:9,atk:2,heal:20}],['こたつを買う','非常用こたつとしゅわしゅわ水。',{cost:7,goods:['blanket','soda']}],['試食だけ','体力を8回復。',{heal:8}]]},
    picnic:{name:'夜ふかし食堂',icon:'milk',hint:'10階前の腹ごしらえ',line:'「本日のおすすめは、明日の朝ごはんです」',options:[
      ['大盛り朝ごはん','体力を35回復。',{cost:6,heal:35}],['おやつを包んでもらう','しゅわしゅわ水を1本入手。',{goods:['soda']}],['特製お弁当','体力を15回復。すっぱい顔のもとと非常用こたつを入手。',{cost:12,heal:15,goods:['plum','blanket']}]]}
  };
  const second=(typeof module==='undefined'?secondChapter:require('./second.js'))({cast,add,friend,events});
  // Freeze the v5 roster before any EX registrations. Both old chapters share it.
  const regular=Object.freeze(Object.keys(cast));
  const regularThings=Object.freeze(Object.keys(things)),regularEvents=Object.freeze(Object.keys(events));
  const makeEx=typeof module==='undefined'?exChapter:require('./ex.js'),ex=makeEx();
  const first={bosses:{10:'king',20:'fox',30:'seraph'},last:30};
  const chapter=n=>n===1?first:n===2?second:n===3?ex:null;
  const data={cast,things,events,regular,regularThings,regularEvents,second,ex,chapter, starters:['plain','box','pudding'], weapons:['toast','fork','spoon'], supplies:['milk','soda','jam'],
    drops:{武器:['pan','whisk','pen','ladle','baguette'],防具:['pillow','scarf','towel','lid','shell','apron'],道具:['milk','jam','soda','plum','blanket','cake'],特性:['gum','rebound','honey','heal','steel','breathe','double','sip','sweet','tip','spiral','orbit','jelly','frost','moss'],技:['puff','wall','pour','nap','fry','sprout','ice','bite','noise','bloom','leave','shellRoll']},
    upper,lunch,counter, extras:['skewer','kettle','mitt','band','char','fold','picnicRice','ash','shade','fortune','steam','ink','dolls','glint','embers','eclipse','leaves'],
    summit,charms,finalDrops:['rolling','oven','feathers','flour','vow','kiln','flex','goo','stretch','ripple','wing','whisking','march','fire','pose','puddle','noodle','splash'],
    ...first};
  const bosses=[...Object.values(first.bosses),...Object.values(second.bosses)];
  const lower=second.original.filter(id=>id!=='origin'&&!bosses.includes(id)&&!upper.includes(id)&&!summit.includes(id));
  const groups=[lower,upper,summit,...second.groups,['dragon','metal','starlet','snow','angel','phantom']];
  const guests=(typeof module==='undefined'?exFriends:require('./friends.js'))({add,friend,cast,things});
  // Each new friend appears in its own section and again halfway around the tower.
  groups.forEach((g,i)=>groups[i]=[...g,...guests.regular.filter((_,j)=>Math.floor(j/2)===i||Math.floor(j/2)===(i+5)%10)]);
  data.guests=guests;
  data.exPools={bosses:bosses.concat(guests.bosses),groups,special:guests.special,limited:guests.limited,focus:Object.keys(data.drops)};
  data.exRoute=ex.routes(data.exPools);
  // When shortening a release, finish suspended journeys at their original length.
  const original=makeEx(1000);
  const legacy=original.last===ex.last?null:{...original,route:original.routes(data.exPools)};
  const current={...ex,route:data.exRoute};
  data.course=t=>legacy?.accepts(t)?legacy:current;
  data.maxRecord=Math.max(original.last,ex.last);
  return data;
})();
if(typeof module!=='undefined') module.exports=TowerData;
