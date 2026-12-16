'use strict';
// Bell and wooden percussion sounds, synthesized locally on a user gesture.
const Sound=(()=>{
  let ctx;
  const lines={chord:[523,659,784,1046,1568],click:[620],up:[523,659,784,1046],hit:[260,148],guard:[398,502],magic:[660,988,1318],join:[523,659,784,1046,1318],win:[392,523,659,784,659,784,1046,1318],lost:[440,392,330,262],tap:[523,784]};
  return function play(key){
    try{
      ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
      const fast=['hit','guard','click','tap'].includes(key);
      lines[key].forEach((f,i)=>{
        const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.01+i*(fast?.055:.104);
        a.type=fast?'triangle':'sine';a.frequency.setValueAtTime(f,t);
        if(fast)a.frequency.exponentialRampToValueAtTime(f*(key==='hit'?.42:1.12),t+.07);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.009);
        g.gain.exponentialRampToValueAtTime(.0001,t+(fast?.14:.53));
        a.connect(g).connect(ctx.destination);a.start(t);a.stop(t+.65);
      });
    }catch{}
  }
})();

// Quiet 6/8 music box. Each bar is one chord and six eighth notes (0 = rest).
const Music=(()=>{
  let ctx,bus,timer,time,bar,theme='';
  const verse=[
    [[48,55,64],[72,0,76,79,0,76]], [[47,55,62],[74,0,72,71,0,0]],
    [[45,52,60],[69,72,76,81,0,79]], [[40,52,59],[76,0,0,0,0,0]],
    [[41,48,57],[77,0,76,74,0,72]], [[40,48,55],[67,0,72,76,0,79]],
    [[38,45,53],[74,0,71,69,0,67]], [[43,50,59],[71,0,0,0,0,0]],
    [[48,55,64],[76,79,84,83,0,79]], [[47,55,62],[74,0,0,76,0,74]],
    [[45,52,60],[72,0,69,72,76,79]], [[43,48,55],[67,0,0,0,0,0]],
    [[41,48,57],[69,0,72,77,0,76]], [[40,48,55],[76,0,74,72,0,67]],
    [[43,50,59],[71,74,79,74,0,71]], [[48,55,64],[72,0,0,0,0,0]]
  ];
  const bells=[
    [[41,48,57],[72,76,79,81,0,79]],[[43,50,59],[74,0,71,67,0,0]],
    [[45,52,60],[69,72,76,79,76,72]],[[40,47,55],[71,0,0,67,0,0]],
    [[41,48,57],[69,72,77,81,0,84]],[[43,50,59],[83,0,79,74,0,71]],
    [[48,55,64],[72,76,79,84,0,79]],[[48,55,64],[72,0,0,0,0,0]]
  ];
  const clock=[
    [[45,52,60],[76,0,72,71,72,0]],[[41,48,57],[69,0,65,69,72,0]],
    [[38,45,53],[74,0,77,76,74,72]],[[40,47,56],[71,0,68,64,0,0]],
    [[45,52,60],[76,0,81,79,76,0]],[[43,50,59],[74,0,71,67,0,71]],
    [[41,48,57],[72,76,77,76,74,72]],[[40,47,56],[71,0,68,69,0,0]]
  ];
  // A skipping orchard melody returns in a minor key at the caramel castle.
  const orchard=[
    [[41,48,57],[72,69,0,72,76,77]],[[43,50,59],[79,0,74,71,0,74]],
    [[40,47,55],[76,72,0,76,79,83]],[[45,52,60],[81,0,76,72,0,0]],
    [[38,45,53],[69,65,0,69,72,74]],[[43,50,59],[71,74,0,79,77,74]],
    [[48,55,64],[76,79,84,83,0,79]],[[43,50,59],[74,0,71,67,0,0]]
  ];
  const midnight=[
    [[45,52,60],[76,72,69,76,0,81]],[[41,48,57],[77,0,72,69,72,77]],
    [[38,45,53],[74,77,81,86,0,84]],[[40,47,56],[83,0,80,76,0,0]],
    [[45,52,60],[81,76,72,69,72,76]],[[43,50,59],[79,0,74,71,74,79]],
    [[41,48,57],[77,81,84,83,81,77]],[[40,47,56],[76,0,71,68,0,71]]
  ];
  const three=[
    [[50,57,65],[77,0,81,84,81,0]],[[43,50,59],[79,0,74,71,0,74]],
    [[48,55,64],[76,79,0,84,83,79]],[[45,52,60],[81,0,76,72,0,0]],
    [[41,48,57],[72,77,81,84,0,81]],[[40,47,55],[79,76,0,71,0,72]],
    [[38,45,53],[74,77,81,79,77,74]],[[43,50,59],[71,0,74,79,0,0]]
  ];
  function tone(pitch,t,vol,length){
    const osc=ctx.createOscillator(),amp=ctx.createGain();
    osc.frequency.value=440*2**((pitch-69)/12);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(vol,t+.022);
    amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(amp).connect(bus);osc.start(t);osc.stop(t+length+.03);
  }
  function schedule(){
    if(!theme)return;
    if(time<ctx.currentTime)time=ctx.currentTime+.04;
    if(time-ctx.currentTime>.5)return;
    const finale=theme==='belfry', bakery=theme==='bakery';
    const chase=theme==='chase',second=chase||theme==='tick';
    const last=theme==='midnight',garden=theme==='garden',score=theme==='three'||theme==='dream'?three:last?midnight:garden?orchard:null;
    const dawn=theme==='dawn', tea=theme==='tea', boss=theme==='roof'||dawn||finale||chase||last;
    const tick=theme==='three'?.22:theme==='dream'?.255:last?.171:garden?.236:second?(chase?.175:.255):finale?.185:bakery?.27:dawn?.19:tea?.255:boss?.21:.29;
    const [chord,melody]=score?score[bar%score.length]:second?clock[bar%clock.length]:finale||bakery?bells[bar%bells.length]:verse[(bar+(dawn?8:tea?4:0))%verse.length];
    const key=n=>theme==='dream'?n+5:score?n:second?n+(chase?3:0):finale?n+5:bakery?n-2:dawn?n+2:tea?n+5:boss?n-3-([4,9,11].includes(n%12)?1:0):n;
    [0,1,2,1,2,1].forEach((j,i)=>{
      const t=time+i*tick;
      tone(key(chord[j]),t,i===0?.025:.012,1.1);
      if(melody[i])tone(key(melody[i]),t,.022,.98);
      if(boss&&i%3===0)tone(key(chord[0]-12),t,.032,.7);
      if((second||last)&&i%2===0)tone(key(chord[2]+24),t,.009,.12);
      if((tea||dawn||finale)&&melody[i]&&i%2===0)tone(key(melody[i])+12,t+tick*.6,.007,.9);
    });
    time+=6*tick;bar++;
  }
  return (next)=>{
    if(next===theme)return;
    try{
      if(timer)clearInterval(timer);
      if(bus){const old=bus;old.gain.setTargetAtTime(.0001,ctx.currentTime,.04);setTimeout(()=>old.disconnect(),300)}
      theme=next;if(!theme)return;
      ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
      bus=ctx.createGain();bus.connect(ctx.destination);time=ctx.currentTime+.25;bar=0;
      timer=setInterval(schedule,130);schedule();
    }catch{}
  }
})();
