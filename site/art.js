// A bundle of projected strands. Motion is decorative and never changes the reading.
function makeRibbon(canvas, control) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, time = 0, frame, previous = 0;
  let energy = 0, colour = 0;
  const palettes = [
    ['#6daaff','#c292ff','#ff9ee1','#ff8571'],
    ['#ff906b','#ffc191','#fface0','#bb9cff'],
    ['#7bdeee','#9b9dff','#ca9fff','#ffc4ed'],
    ['#939cff','#89ebe8','#b3c4ff','#f9cbfb']
  ];
  function paint(){
    if (!ctx || !canvas.clientWidth) return;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const gradient=ctx.createLinearGradient(0,0,w,0);
    palettes[colour].forEach((c,i)=>gradient.addColorStop(i/3,c));
    ctx.strokeStyle=gradient;
    ctx.globalCompositeOperation='lighter';
    const t=time*.00056;
    for(let k=0;k<68;k++){
      const q=k/67-.5;
      ctx.lineWidth=(k%9===0?1.5:.81)*(w/canvas.clientWidth);
      ctx.globalAlpha=.19+.37*Math.pow(Math.cos(q*6.28),4);
      ctx.beginPath();
      for(let i=0;i<=152;i++){
        const x=i/152;
        const depth=Math.cos(9*x+q*3.4+t);
        const height=Math.sin(x*8.9-1.3+t*.74+q*2.5)*(.067+.023*energy)
          +Math.cos(x*13.4+t+q*5.1)*.053+q*.113*Math.sin(8*x+t*.8);
        const y=.394+height*(1+.17*depth);
        ctx.lineTo((x*1.1-.05+depth*.026)*w,y*h);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }
  function tick(now){
    if(now-previous>42){
      time+=Math.min(70,now-previous);previous=now;paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    control.textContent=paused?'▶':'Ⅱ';
    control.title=paused?'Play motion':'Pause motion';
    control.setAttribute('aria-label',control.title);
    if(!paused && !document.hidden && canvas.clientWidth) frame=requestAnimationFrame(tick);
    paint();
  }
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;sync();
  }).observe(canvas);
  control.onclick=()=>{paused=!paused;sync();};
  reduced.onchange=()=>{paused=reduced.matches;sync();};
  document.addEventListener('visibilitychange',sync);
  return result=>{
    const [stretch,bang,ask,caps,emoji]=result.features;
    energy=stretch+bang+ask+caps+emoji*.55;
    colour=({Warm:1,Excited:1,Formal:3,Direct:3,Hesitant:2,Concerned:2,Neutral:2})[result.label]??0;
    paint();
  };
}
