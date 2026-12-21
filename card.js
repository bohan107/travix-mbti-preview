/* One composited PNG for the reveal, sharing and export. Tilt and foil are UI-only. */
globalThis.drawCard = function(c,p,shark,logo,url,stats){
  const ink='#0E0E0E',white='#FFFFFF';
  function box(x,y,w,h,r,fill,stroke,width=3){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function flake(x,y,r,color){
    c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=r*.145;c.lineCap='round';
    for(let j=0;j<6;j++){
      c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);
      c.moveTo(-r*.28,-r*.74);c.lineTo(0,-r*.48);c.lineTo(r*.28,-r*.74);c.stroke()
    }c.restore()
  }
  function label(s,x,y,max,font,col,align='center'){
    c.fillStyle=col;c.font=font;c.textAlign=align;c.fillText(s,x,y,max)
  }
  c.save();c.textBaseline='alphabetic';c.lineJoin='round';c.fillStyle=p.color;c.fillRect(0,0,1200,675);
  c.fillStyle='rgba(0,29,36,.18)';
  for(let j=0;j<49;j++)for(let i=0;i<48;i++){
    let x=23+i*13+(j%2)*6.5,y=23+j*13;
    let r=6*Math.max(0,1-Math.hypot((x-308)*.95,y-360)/321);
    if(r>.2){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  }
  box(13,13,1174,649,25,'transparent',ink,5);
  c.drawImage(logo,47,40,170,42);
  label('TRADING MBTI',1143,70,292,'800 22px Archivo, Arial',ink,'right');
  flake(65,174,24,white);flake(538,100,17,ink);flake(78,576,16,ink);
  flake(578,519,27,white);flake(1120,145,19,white);
  // An opaque contour and a hard offset shadow keep the shark readable on every colour.
  const scale=Math.min(510/shark.width,510/shark.height),w=shark.width*scale,h=shark.height*scale;
  c.save();c.translate(315,359);c.rotate(-.045);
  const stamp=()=>c.drawImage(shark,-w/2,-h/2,w,h);
  c.shadowColor=ink;c.shadowOffsetY=14;c.shadowOffsetX=5;stamp();
  c.shadowColor='#fff';
  for(let i=0;i<20;i++){c.shadowOffsetX=Math.cos(i*Math.PI/10)*7;c.shadowOffsetY=Math.sin(i*Math.PI/10)*7;stamp()}
  c.shadowColor='transparent';stamp();c.restore();
  c.save();c.translate(869,stats?286:330);c.rotate(-.045);
  c.font=stats?'190px Anton':'220px Anton';c.textAlign='center';c.lineWidth=14;c.strokeStyle=ink;c.fillStyle=ink;
  c.strokeText(p.code,6,8,523);c.fillText(p.code,6,8,523);
  c.lineWidth=10;c.strokeText(p.code,0,0,523);c.fillStyle=white;c.fillText(p.code,0,0,523);
  const tag=p.name.toUpperCase();c.font='48px Anton';
  const bar=Math.min(552,c.measureText(tag).width+52);
  box(-bar/2,34,bar,79,13,ink);
  label(tag,0,93,bar-44,'48px Anton',white);
  label(p.quip,0,171,542,'800 33px Archivo, Arial',ink);
  c.restore();
  // Three numbers from the wallet. No address and no dollar amounts on the card.
  if(stats)stats.forEach(([n,t],i)=>{
    const w=176,x=869+(i-1)*(w+12);
    box(x-w/2,482,w,74,12,white,ink,4);
    label(n,x,518,w-18,'800 30px Archivo, Arial',ink);
    label(t,x,543,w-18,'700 19px Archivo, Arial',ink)
  });
  // The code opens a clean quiz. Long hostnames appear only in the QR.
  const dest=new URL(url), short=dest.host+dest.pathname.replace(/\/$/,'');
  label(short.length<32?short:'Take the quiz',1050,613,423,'700 23px Archivo, Arial',ink,'right');
  const qr=qrcodegen.QrCode.encodeText(url,qrcodegen.QrCode.Ecc.MEDIUM);
  const m=Math.max(1,Math.floor(102/(qr.size+8))),s=(qr.size+8)*m;
  const x=1118-Math.floor(s/2),y=605-Math.floor(s/2);
  box(x,y,s,s,5,'#fff');c.fillStyle='#000';
  for(let j=0;j<qr.size;j++)for(let i=0;i<qr.size;i++)if(qr.getModule(i,j))c.fillRect(x+(i+4)*m,y+(j+4)*m,m,m);
  c.restore()
};
