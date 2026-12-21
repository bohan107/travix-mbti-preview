/* A stable stage receives pointer input. The reveal, tilt, reflection and spin
   are independent so no finished animation can hold the moving card flat. */
globalThis.installChristmas = function({musicURL,icon,notify}){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const query=s=>document.querySelector(s);
  const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
  const props=['--gx','--gy','--rx','--ry','--shade-x','--shade-y','--beam','--foil-x','--foil-y','--glint'];
  const light=query('#focusLight'),trail=query('#snowTrail'),canvas=query('#flakes');
  const scene={tx:0,ty:0,x:0,y:0,over:false},targets={};
  const motion=(el,name,n,u='px')=>el?.style.setProperty(name,n.toFixed(2)+u);
  let current, bounds,frame=0,last=0,wind=0, snowTime=0, ice=[],ctx,sw=0,sh=0,drag,entered=0;
  let cursorX=0,cursorY=0,trailTime=0;
  function reset(){
    if(!current)return;
    current.classList.remove('lit');
    props.forEach(p=>current.style.removeProperty(p));
    current=null;entered=0;bounds=null
  }
  function sync(){
    targets.hero=query('.heroArt');targets.copy=query('.titleblock');
    targets.action=query('.actionsStart');targets.track=query('.shelfTrack');
    targets.art=query('.questionart');
    targets.snow=query('#snow');targets.winter=query('#winter');
    targets.magnet=query('.actionsStart .btn');
    targets.modal=query('#dialog');scene.tx=scene.ty=0;
    if(targets.modal.open)clearFocus()
  }
  function clearFocus(){
    scene.over=false;scene.tx=scene.ty=0;light.classList.remove('tracking');reset();drag=null;
    if(targets.magnet){motion(targets.magnet,'--mx',0);motion(targets.magnet,'--my',0)}
  }
  function spin(el,direction=1){
    if(!el||reduce.matches)return;
    const stage=el.closest('.sampleStage,.reveal');
    if(!stage||stage.classList.contains('spinning')||el.querySelector('img[hidden]'))return;
    stage.classList.add('revealed');
    stage.style.setProperty('--turn',direction<0?'-1':'1');
    stage.classList.add('spinning');chime([784,1047]);
    window.setTimeout(()=>stage.classList.remove('spinning'),865)
  }
  function tilt(el,x,y,touch=false){
    if(el!==current){
      reset();current=el;
      const stage=el.closest('.reveal,.sampleStage');
      const hit=stage?.getBoundingClientRect();
      bounds=hit?.width?hit:el.getBoundingClientRect();
      el.addEventListener('pointerleave',e=>{
        if(current===el&&!drag&&(!stage||!e.relatedTarget||!stage.contains(e.relatedTarget)))reset()
      },{once:true});
      if(stage)stage.addEventListener('pointerleave',()=>{if(current===el&&!drag)reset()},{once:true})
    }
    if(!bounds.width||!bounds.height)return;
    const nx=clamp((x-bounds.left)/bounds.width),ny=clamp((y-bounds.top)/bounds.height);
    const dx=nx*2-1,dy=ny*2-1,small=el.classList.contains('mini');
    const amp=small?19:innerWidth<930?15:21;
    const set=(n,v,u)=>motion(el,n,v,u);
    set('--rx',-dy*(small?16:12),'deg');set('--ry',dx*amp,'deg');
    set('--gx',nx*100,'%');set('--gy',ny*100,'%');
    set('--beam',dx*54+dy*15,'%');
    set('--foil-x',-dx*94,'px');set('--foil-y',-dy*47,'px');
    set('--glint',110+12*dx-7*dy,'deg');
    set('--shade-x',-dx*17,'px');set('--shade-y',18-dy*11,'px');
    el.classList.add('lit');
    // A full sweep from one side of the card to the other turns it once.
    if(!touch&&!small){
      if(!entered&&Math.abs(dx)>.68)entered=Math.sign(dx);
      if(entered*dx<-.82){spin(el,Math.sign(dx));entered=0}
    }
  }
  function catchLight(img,delay=0){
    const el=img.closest('.fullCard');
    if(!el||reduce.matches)return;
    setTimeout(()=>{
      if(!el.isConnected)return;
      el.closest('.reveal')?.classList.add('revealed');
      el.classList.add('show-foil');
      setTimeout(()=>el.classList.remove('show-foil'),1050);
      const r=el.getBoundingClientRect();
      if(scene.over&&cursorX>r.left&&cursorX<r.right&&cursorY>r.top&&cursorY<r.bottom)tilt(el,cursorX,cursorY)
    },delay)
  }
  function sparkle(x,y){
    const now=performance.now();
    if(now-trailTime<62||trail.childElementCount>10)return;
    trailTime=now;
    const s=document.createElement('i');
    s.style.left=x+'px';s.style.top=y+'px';
    s.style.setProperty('--dx',(Math.random()*18-9)+'px');
    s.style.setProperty('--sz',(Math.random()*4+2)+'px');
    trail.append(s);setTimeout(()=>s.remove(),535)
  }
  const surface=node=>node?.closest?.('.fullCard,.mini')||node?.closest?.('.reveal,.sampleStage')?.querySelector('.fullCard');
  function move(e){
    if(reduce.matches)return;
    const touch=e.pointerType==='touch';
    const el=drag?.el||surface(e.target);
    if(touch&&!drag)return;
    if(el)tilt(el,e.clientX,e.clientY,touch);else if(current)reset();
    if(touch||targets.modal?.open)return;
    const x=e.clientX,y=e.clientY;
    scene.tx=clamp(x/innerWidth)*2-1;scene.ty=clamp(y/innerHeight)*2-1;
    scene.over=true;
    if(!el&&Math.hypot(x-cursorX,y-cursorY)>3)sparkle(x,y);
    cursorX=x;cursorY=y;
    light.classList.add('tracking');
    const b=targets.magnet;
    if(b){
      const r=b.getBoundingClientRect(),ox=x-(r.left+r.width/2),oy=y-(r.top+r.height/2);
      const f=clamp(1-Math.max(Math.abs(ox)/(r.width*.9),Math.abs(oy)/(r.height*1.45)));
      motion(b,'--mx',ox*f*.14);motion(b,'--my',oy*f*.23)
    }
  }
  document.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerover',move,{passive:true});
  document.addEventListener('pointerdown',e=>{
    const el=surface(e.target);
    if(!el||reduce.matches||el.matches('.mini'))return;
    drag={el,x:e.clientX,y:e.clientY,p:e.pointerId};
    tilt(el,e.clientX,e.clientY,true)
  },{passive:true});
  document.addEventListener('pointerup',e=>{
    if(!drag||drag.p!==e.pointerId)return;
    const d=drag;drag=null;
    if(e.pointerType==='touch')reset();
    if(Math.abs(d.y-e.clientY)<48)spin(d.el,e.clientX<d.x-10?-1:1)
  },{passive:true});
  document.addEventListener('pointercancel',clearFocus);
  document.addEventListener('scroll',reset,true);
  document.documentElement.addEventListener('pointerleave',clearFocus);
  window.addEventListener('blur',clearFocus);
  function sizeSnow(){
    sw=innerWidth;sh=innerHeight;
    const dpr=Math.min(window.devicePixelRatio||1,1.6);
    canvas.width=Math.round(dpr*sw);canvas.height=Math.round(dpr*sh);
    ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ice=Array.from({length:Math.round(clamp(sw*sh/5100,85,350))},(_,i)=>{
      const z=Math.pow(Math.random(),1.6);
      return {x:Math.random()*sw,y:Math.random()*sh,r:.75+z*2.5,z,drift:Math.random()*6.28,flake:i%21===0}
    })
  }
  function snow(now){
    if(!ctx||now-snowTime<30)return;
    const dt=Math.min((now-snowTime)/1000,.06);snowTime=now;
    ctx.clearRect(0,0,sw,sh);ctx.fillStyle='#fffef0';
    wind+=(scene.tx*34-wind)*.08;
    for(const p of ice){
      p.y+=dt*(26+p.z*70);
      p.x+=dt*(Math.sin(now*.001+p.drift)*13+(wind-7)*(.42+p.z));
      let x=p.x,y=p.y;
      if(scene.over){
        const vx=x-cursorX,vy=y-cursorY;
        const d=Math.max(0,1-Math.hypot(vx,vy)/165);
        x+=vx*d*d*1.45;y+=vy*d*d*.94
      }
      if(p.y>sh+15){p.y=-15;p.x=Math.random()*sw}
      if(p.x>sw+15)p.x=-15;else if(p.x<-15)p.x=sw+15;
      ctx.globalAlpha=.26+.57*p.z;
      if(p.flake){
        const a=now*.0006+p.drift, radius=p.r*3+2;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle='#f0ffef';ctx.lineWidth=1.35;
        ctx.beginPath();
        for(let j=0;j<6;j++){ctx.rotate(Math.PI/3);ctx.moveTo(0,0);ctx.lineTo(radius,0);ctx.moveTo(radius*.8,radius*.24);ctx.lineTo(radius*.55,0);ctx.lineTo(radius*.8,-radius*.24)}
        ctx.stroke();ctx.restore()
      }else{ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()}
    }ctx.globalAlpha=1
  }
  function step(now){
    if(document.hidden||reduce.matches){frame=0;return}
    const f=1-Math.exp(-Math.min(64,now-last)/105);last=now;
    const tx=scene.tx,ty=scene.ty;
    if(Math.abs(scene.x-tx)+Math.abs(scene.y-ty)>.0005){
      scene.x+=(tx-scene.x)*f;scene.y+=(ty-scene.y)*f;
      const a=scene.x,b=scene.y,m=innerWidth<760?.48:1;
      motion(light,'--lx',(a+1)*innerWidth*.5);motion(light,'--ly',(b+1)*innerHeight*.5);
      for(const [node,k] of [[targets.hero,20],[targets.copy,-10],[targets.action,-5],[targets.track,15],[targets.art,12],[targets.winter,-14],[targets.snow,-6]]){
        if(!node)continue;
        motion(node,'--px',m*k*a);motion(node,'--py',m*k*b*.65)
      }
      if(targets.hero){motion(targets.hero,'--yaw',a*10,'deg');motion(targets.hero,'--pitch',-b*7,'deg')}
      if(targets.copy)motion(targets.copy,'--yaw',a*-6,'deg')
    }
    snow(now);frame=requestAnimationFrame(step)
  }
  function startFrame(){
    if(frame)cancelAnimationFrame(frame);
    clearFocus();frame=0;
    if(!reduce.matches&&!document.hidden){sizeSnow();frame=requestAnimationFrame(step)}
    else ctx?.clearRect(0,0,sw,sh)
  }
  window.addEventListener('resize',startFrame);document.addEventListener('visibilitychange',startFrame);
  reduce.addEventListener?.('change',startFrame);
  startFrame();

  // Each visit starts with music enabled. Keep an explicit mute for this visit only.
  const music=new Audio(musicURL),toggle=document.getElementById('sound');
  let muted=false,context;
  music.loop=true;music.preload='auto';music.volume=.31;
  function update(){
    // A browser can require a gesture even when the music switch is on.
    const label=muted?'Play music':'Mute music';
    toggle.innerHTML=icon(muted?'mute':'on');
    toggle.setAttribute('aria-label',label);
    toggle.setAttribute('aria-pressed',String(!muted));
    toggle.title=label
  }
  function playbackStatus(){
    toggle.setAttribute('aria-description',muted?'Music is off.':
      music.paused?'Music starts when you interact with the page.':'Music is playing.')
  }
  music.addEventListener('playing',playbackStatus);
  music.addEventListener('pause',playbackStatus);
  async function play(explicit=false){
    if(muted||document.hidden||!music.paused)return;
    try{
      await music.play();
      if(muted||document.hidden)music.pause()
    }catch(error){
      if(explicit&&!muted&&!document.hidden&&error.name!=='AbortError')notify('Tap to retry music.')
    }
  }
  function unlock(e){
    if(e.target?.closest?.('#sound')||muted||document.hidden)return;
    play();
    if(window.AudioContext||window.webkitAudioContext){
      try{context ||= new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{})}catch{}
    }
  }
  // Retry within a real gesture if the initial play request was blocked.
  document.addEventListener('pointerup',unlock,{capture:true,passive:true});
  document.addEventListener('touchend',unlock,{capture:true,passive:true});
  document.addEventListener('click',unlock,true);
  document.addEventListener('keydown',e=>{if(!e.repeat&&['Enter',' ','a','b','A','B'].includes(e.key))unlock(e)},true);
  toggle.addEventListener('click',()=>{
    muted=!muted;
    update();
    if(muted)music.pause();else play(true);
    playbackStatus()
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){music.pause();reset()}
    else play()
  });
  update();
  playbackStatus();
  play();
  function chime(notes=[659,880]){
    if(muted||!context||document.hidden)return;
    notes.forEach((n,i)=>{
      const t=context.currentTime+i*.078, o=context.createOscillator(),g=context.createGain();
      o.frequency.value=n;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.043,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.44);
      o.connect(g).connect(context.destination);o.start(t);o.stop(t+.45)
    })
  }
  return {chime,reset,reduce,spin,catchLight,sync}
};
