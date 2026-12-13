/* Литера • семь тем. Каждая реплика партитуры привязана к сцене. */
const score=(()=>{
  const themes={
    // tempo, colour, 4 progressions, melody (degrees of the current scale)
    5:[90,.76,['Dm Bb F A','F C Dm Bb','Dm Gm Bb A','F Bb C F'],[4,7,6,4,2,4,1,2,0,2,5,4,3,2,1,0]],
    6:[61,.26,['Em C G D','Am Em C B','Em Am F B','G C Em Em'],[2,4,3,2,0,1,2,4,6,5,4,2,3,1,0,0]],
    7:[79,.43,['D A Bm G','G D Em A','Bm G D A','D G A D'],[2,4,7,6,4,2,1,2,0,2,4,5,6,4,1,0]],
    8:[67,.32,['Bb F Gm Eb','F Dm Bb C','Gm Eb Bb F','Dm Bb C F'],[4,3,2,0,1,2,4,1,5,4,2,1,3,2,1,0]],
    9:[85,.42,['Am F C E','C Em F G','Dm Am F E','Am Dm E Am'],[7,6,5,4,2,3,4,2,1,2,3,1,0,4,2,0]],
    10:[56,.17,['Cm Ab Fm G','Cm Db Ab G','Fm Eb Ab Bb','Eb Ab Bb Eb'],[4,3,1,0,1,0,2,1,5,4,3,2,1,3,1,0]],
    11:[74,.24,['Bm G Em F#','D A G A','Bm Em G F#','D G Bm Bm'],[0,4,2,1,6,4,5,3,2,4,3,1,2,1,0,0]]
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
    room.buffer=ir;room.connect(gain(.46,out));
    hiss=ctx.createBuffer(1,rate*5,rate);let white=hiss.getChannelData(0);
    for(let i=0;i<white.length;i++)white[i]=2*Math.random()-1;
  }
  function stop(){
    clearInterval(timer);if(!active)return;
    let a=active,t=ctx.currentTime;active=null;a.bus.gain.cancelScheduledValues(t);a.bus.gain.setTargetAtTime(0,t,.15);
    setTimeout(()=>{a.noise.stop();a.bus.disconnect()},1150)
  }
  function levelTo(x){level=x;if(out)out.gain.setTargetAtTime(x,ctx.currentTime,.07)}
  function play(id,scene,volume){
    levelTo(volume);init();ctx.resume().catch(()=>{});
    if(active&&active.id===id&&active.s===scene)return;
    stop();const [tempo,tone,prog,tune]=themes[id], chords=prog[scene].split(' '),bpm=tempo*[.96,1,1.08,.88][scene],beat=60/bpm,bar=(id===9||id===11&&scene===1?3:4)*beat;
    const bus=ctx.createGain(),noise=ctx.createBufferSource();active={bus,id,s:scene,noise};
    bus.connect(out);bus.connect(room);bus.gain.value=.001;bus.gain.linearRampToValueAtTime(.84,ctx.currentTime+.6);
    let flt=ctx.createBiquadFilter(),ng=ctx.createGain();
    noise.buffer=hiss;noise.loop=true;flt.type='bandpass';flt.frequency.value=({5:900,6:1700,7:720,8:1340,9:460,10:250,11:510})[id];flt.Q.value=.65;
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
      const pat=(id===9?[0,2,1,2,3,1]:id===10?[0,-1,2,-1,1,-1,-1,-1]:id===7?[0,2,3,1,2,-1,3,2]:id===5?[2,1,2,3,1,2,3,1]:[0,-1,2,1,3,-1,2,-1]);
      pat.forEach((n,k)=>{if(n<0)return;note(bass+12+scale[n],t+bar*k/pat.length+.01*Math.sin(k),2.85,.064*(k===0?1.3:.82),'piano',(k%3-1)*.35)});
      let m=i*2%16;note(bass+24+ds[tune[m]],t+.04,3.65,.104,'lead',.14);
      if(i%4!==3)note(bass+24+ds[tune[m+1]],t+bar*(i%2?.65:.51),3,.082,'lead',-.21);
      if(id===5||id===7&&scene===3)note(bass+36+7,t+bar*.75,3.9,.036,'chime',.32);
      let lvl=(id===7||id===11||id===6?.052:.015);
      ng.gain.setValueAtTime(lvl*.26,t);ng.gain.linearRampToValueAtTime(lvl,t+bar*.43);ng.gain.linearRampToValueAtTime(lvl*.26,t+bar);
      next+=bar;i++
    }
    ng.gain.value=0;tick();timer=setInterval(tick,95);
  }
  return {play,stop,levelTo}
})();