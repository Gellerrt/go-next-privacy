/* Тень над Иннсмутом · Под отливом
   Индексы соответствуют сменам места действия внутри глав. */
const score=(()=>{
  // Первый абзац, пульс, яркость, тоника, линия баса, мотив, прибой
  const parts=[
    [2,48,.17,38,[0,0,-2,-5,0,0,1,-2],[7,14,12,3,2],.024],
    [8,54,.26,38,[0,-5,0,-2,0,3,0,-2],[12,7,14,3,7,2],.009],
    [31,43,.42,37,[0,0,1,0,0,3,1,-2],[15,7,1,12,19],.011],
    [41,59,.25,36,[0,3,0,1,-2,0,1,1],[7,12,14,7,3,1],.028],
    [58,48,.13,35,[0,0,1,0,-2,0,3,1],[12,13,7,0,7],.024],
    [90,46,.16,36,[0,0,-2,-2,-5,0,1,0],[3,12,14,7,2],.038],
    [103,51,.26,36,[0,0,1,-5,0,3,-2,0],[7,15,13,12,3],.049],
    [130,66,.15,35,[0,0,0,1,0,0,-2,1],[12,7,6,3],.037],
    [159,47,.18,34,[0,0,0,-2,0,1,0,-2],[7,2,12,13],.013],
    [169,58,.10,35,[0,0,1,0,0,0,0,-2],[0,1,7,0,6],.011],
    [183,83,.12,36,[0,-2,0,1,0,-2,0,3],[7,6,7,1,3,1],.019],
    [194,72,.21,36,[0,0,0,1,3,0,-2,0],[12,3,1,7,6],.04],
    [215,66,.15,34,[0,1,0,-2,0,1,0,0],[13,12,7,0],.019],
    [224,56,.11,34,[0,0,-1,0,1,0,-1,-1],[1,12,7,1,6],.025],
    [233,42,.29,36,[0,0,6,1,0,0,1,-2],[6,13,7,18,12],.051],
    [237,50,.23,38,[0,-5,0,-2,3,-5,-2,0],[7,14,12,3,2],.012],
    [246,45,.21,37,[0,0,1,0,0,3,1,-2],[15,7,1,12,19],.014],
    [251,41,.28,38,[0,-5,3,-2,0,-5,0,0],[7,14,15,12,19,7],.038],
    [255,44,.31,38,[0,3,-2,0,0,3,-5,0],[19,14,12,7,15,14],.05]
  ];
  const cue=p=>parts.reduce((s,x,j)=>x[0]<=p?j:s,0);
  let ctx,out,room,hiss,active=null,timer=0,level=.55;
  function init(){
    if(ctx)return;
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const gain=(n,to)=>{let a=ctx.createGain();a.gain.value=n;a.connect(to);return a};
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(ctx.destination);
    out=gain(level,comp);room=ctx.createConvolver();
    let rate=ctx.sampleRate,ir=ctx.createBuffer(2,Math.floor(rate*4.3),rate);
    for(let k=0;k<2;k++){
      let a=ir.getChannelData(k),w=0;
      for(let t=0;t<a.length;t++){w=.62*w+.38*(Math.random()*2-1);a[t]=w*Math.pow(1-t/a.length,3.6)}
    }
    room.buffer=ir;room.connect(gain(.52,out));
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
    stop();
    const [,bpm,tone,base,roots,motif,wind]=parts[scene],beat=60/bpm,bar=beat*4;
    const pursuit=[7,9,10,11,12,13].includes(scene);
    const bus=ctx.createGain(),noise=ctx.createBufferSource();active={bus,id,s:scene,noise};
    bus.connect(out);bus.connect(room);bus.gain.value=.001;bus.gain.linearRampToValueAtTime(.84,ctx.currentTime+.6);
    let flt=ctx.createBiquadFilter(),ng=ctx.createGain();
    noise.buffer=hiss;noise.loop=true;flt.type='bandpass';flt.frequency.value=scene>=17?320:540;flt.Q.value=.48;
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
      let e=v.gain;e.setValueAtTime(.00001,t);e.linearRampToValueAtTime(vol,t+(soft?Math.min(.9,d*.32):.028));
      if(soft)e.linearRampToValueAtTime(vol*.72,t+d*.58);
      else e.exponentialRampToValueAtTime(vol*.44,t+.21);
      e.exponentialRampToValueAtTime(.00001,t+d)
    }
    let i=0,next=ctx.currentTime+.045;
    function tick(){
      if(next<ctx.currentTime-.2)next=ctx.currentTime+.03;
      if(next>ctx.currentTime+.33)return;
      const t=next,bass=base+roots[i%roots.length],rise=motif[i%motif.length],grit=(i%3-1)*4;
      // Контрабас и две чуть расстроенные ноты
      note(bass,t,bar*1.77,.113,'veil',0,-3);
      note(bass+12,t+.04,bar*1.41,.059,'veil',-.32,grit);
      note(base+19,t+.22,bar*1.7,.046,'veil',.3,-6);
      if(i%3===1||scene>=17) note(base+24+rise,t+bar*.25,bar*1.31,.022,'veil',-.42,5);
      if(i%7!==3 && (i%2===0||pursuit||scene>=17)){
        note(base+24+rise,t+.10,4.7,.059,'bell',Math.sin(i)*.4,2);
        if(i%4===2)note(base+24+motif[(i+2)%motif.length],t+beat*2.7,4.1,.039,'bell',.42,-2)
      }
      if(pursuit){
        for(let a=0;a<4;a++){
          if(a===3&&scene!==10)continue;
          note(bass+12,t+a*beat,.74,a%2?.033:.069,'felt',-.06);
          if(scene>=10&&scene<=12)note(bass+19,t+(a+.38)*beat,.45,.024,'felt',.08)
        }
      }else if(i%5===3){
        note(base+7,t+beat,bar*1.7,.057,'veil',-.41,-8);
        note(base+7,t+beat+.23,bar*1.74,.041,'veil',.38,8)
      }
      let volume=wind*(.87+.13*Math.sin(i*2.4));
      ng.gain.setValueAtTime(wind*.25,t);
      ng.gain.linearRampToValueAtTime(volume,t+bar*.45);
      ng.gain.linearRampToValueAtTime(wind*.25,t+bar);
      flt.frequency.setTargetAtTime(350+106*Math.cos(i*.7)+120*(scene<17),t,1.1);
      next+=bar;i++
    }
    ng.gain.value=0;tick();timer=setInterval(tick,100);
  }
  return {play,stop,levelTo,cue}
})();
