/* Три товарища · Партитура «Пока едет Карл». В каждом эпизоде своя вариация. */
const score=(()=>{
  // Tempo, brightness, accompaniment, harmony
  const parts=[
    [68,.34,'p','Dm Bb F C'],[95,.54,'d','F C Dm Bb'],[66,.36,'p','Gm C F Dm'],[82,.43,'v','Bb C F F'],
    [94,.54,'v','F Am Bb C'],[74,.44,'p','Gm C F Bb'],[102,.57,'d','D A Bm G'],[69,.29,'p','Bm G D A'],
    [77,.39,'v','Em Am D G'],[78,.39,'p','D G Bm A'],[64,.16,'m','Bm G Em F#'],[61,.24,'p','G D Em A'],
    [70,.29,'p','Em Am G D'],[58,.22,'v','C G Am Em'],[66,.28,'m','Am F Dm E'],[49,.15,'s','Dm Bb Gm A'],
    [57,.21,'m','Gm Dm Bb A'],[80,.32,'d','Dm F C Bb'],[62,.27,'p','F C Dm Bb'],[50,.17,'s','Dm Bb F C']
  ];
  const melodies={
    p:[4,7,6,4,2,1,0,2,4,7,6,4,2,1,0,0],
    d:[2,4,7,4,6,4,2,1,4,2,1,2,4,5,4,2],
    v:[4,2,0,1,2,4,5,4,7,6,4,2,1,2,4,0],
    m:[0,1,2,0,4,2,1,0,1,0,4,2,1,0,2,0],
    s:[4,7,6,4,2,1,0,2,4,7,6,4,2,1,0,0]
  };
  const roots={C:0,Db:1,D:2,Eb:3,E:4,F:5,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11};
  let ctx,out,room,hiss,active=null,timer=0,level=.55;
  function init(){
    if(ctx)return;
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const gain=(n,to)=>{let a=ctx.createGain();a.gain.value=n;a.connect(to);return a};
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(ctx.destination);
    out=gain(level,comp);room=ctx.createConvolver();
    let rate=ctx.sampleRate,ir=ctx.createBuffer(2,Math.floor(rate*3.7),rate);
    for(let k=0;k<2;k++){
      let a=ir.getChannelData(k),w=0;
      for(let t=0;t<a.length;t++){w=.62*w+.38*(Math.random()*2-1);a[t]=w*Math.pow(1-t/a.length,3.6)}
    }
    room.buffer=ir;room.connect(gain(.38,out));
    hiss=ctx.createBuffer(1,rate*5,rate);let white=hiss.getChannelData(0);
    for(let i=0;i<white.length;i++)white[i]=2*Math.random()-1;
  }
  function stop(){
    clearInterval(timer);if(!active)return;
    let a=active,t=ctx.currentTime;active=null;a.bus.gain.cancelScheduledValues(t);a.bus.gain.setTargetAtTime(0,t,.2);
    setTimeout(()=>{a.noise.stop();a.bus.disconnect()},1150)
  }
  function levelTo(x){level=x;if(out)out.gain.setTargetAtTime(x,ctx.currentTime,.07)}
  function play(id,scene,volume){
    levelTo(volume);init();ctx.resume().catch(()=>{});
    if(active&&active.id===id&&active.s===scene)return;
    stop();const [bpm,tone,part,harmony]=parts[scene],tune=melodies[part],chords=harmony.split(' '),beat=60/bpm,bar=(part==='v'?3:4)*beat;
    const bus=ctx.createGain(),noise=ctx.createBufferSource();active={bus,id,s:scene,noise};
    bus.connect(out);bus.connect(room);bus.gain.value=.001;bus.gain.linearRampToValueAtTime(.84,ctx.currentTime+.6);
    let flt=ctx.createBiquadFilter(),ng=ctx.createGain();
    noise.buffer=hiss;noise.loop=true;flt.type='bandpass';flt.frequency.value=(scene===9||scene===10)?640:440;flt.Q.value=.65;
    noise.connect(flt);flt.connect(ng);ng.connect(bus);noise.start();
    function note(key,t,d,vol,kind,pan=0,drift=0){
      const v=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
      if(p.pan)p.pan.value=pan;v.connect(p);p.connect(bus);
      const f=440*Math.pow(2,(key-69+drift/100)/12),soft=kind==='veil';
      const parts=soft?[[1,1],[2,.12]]:[[1,1],[2.002,.25],[3.005,.14*tone],[4.012,.13*tone],[6.01,.04*tone]];
      for(const [mul,g] of parts){
        const o=ctx.createOscillator(),mix=ctx.createGain();
        o.frequency.value=f*mul;mix.gain.setValueAtTime(g,t);
        if(mul>1&&!soft)mix.gain.exponentialRampToValueAtTime(.0001,t+d*(mul===2.002?.7:.36));
        o.connect(mix);mix.connect(v);o.start(t);o.stop(t+d+.06)
      }
      let e=v.gain;e.setValueAtTime(.00001,t);e.linearRampToValueAtTime(vol,t+(soft?.64:.016));
      if(soft)e.linearRampToValueAtTime(vol*.72,t+d*.58);
      else e.exponentialRampToValueAtTime(vol*.44,t+.21);
      e.exponentialRampToValueAtTime(.00001,t+d)
    }
    let i=0,next=ctx.currentTime+.045;
    function tick(){
      if(next<ctx.currentTime-.2)next=ctx.currentTime+.03;
      if(next>ctx.currentTime+.33)return;
      const t=next,name=chords[i%4],minor=name.endsWith('m'),root=roots[name.replace('m','')],bass=36+(root>7?root-12:root);
      const third=minor?3:4,ds=minor?[0,2,3,5,7,8,10,12]:[0,2,4,5,7,9,11,12];
      const scale=[0,third,7,14];
      note(bass,t,bar*1.55,.097,'veil',0);
      for(let a=0;a<3;a++)note(bass+12+scale[a],t+.04*a,bar*1.65,.036,'veil',a*.48-.48,(a-1)*4);
      const pat=part==='d'?[0,2,3,1,2,-1,3,2]:part==='v'?[0,-1,2,1,3,-1]:part==='m'?[0,-1,-1,2,1,-1,2,-1]:part==='s'?[0,-1,-1,-1,2,-1,-1,-1]:[0,-1,2,1,3,-1,2,-1];
      pat.forEach((n,k)=>{if(n<0)return;note(bass+12+scale[n],t+bar*k/pat.length+.01*Math.sin(k),2.85,.064*(k===0?1.3:.82),'piano',(k%3-1)*.35)});
      let m=i*2%16;note(bass+24+ds[tune[m]],t+.04,3.65,.104,'lead',.14);
      if(i%4!==3&&part!=='s')note(bass+24+ds[tune[m+1]],t+bar*(i%2?.65:.51),3,.082,'lead',-.21);
      if(scene===9&&i%2===0)note(bass+36+7,t+bar*.75,3.9,.036,'chime',.32);
      let lvl=(scene===9||scene===10) ? .041 : .008;
      ng.gain.setValueAtTime(lvl*.26,t);ng.gain.linearRampToValueAtTime(lvl,t+bar*.43);ng.gain.linearRampToValueAtTime(lvl*.26,t+bar);
      next+=bar;i++
    }
    ng.gain.value=0;tick();timer=setInterval(tick,95);
  }
  return {play,stop,levelTo}
})();