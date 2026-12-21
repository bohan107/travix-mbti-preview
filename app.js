'use strict';
(() => {
const one=s=>document.querySelector(s),main=one('#main'),modal=one('#dialog');
const path=file=>globalThis.BUNDLED?.[file]||''+file;
const art=k=>path(k+'.webp');
const icons={
deck:'<g transform="rotate(-14 9 12)"><rect x="3" y="3" width="13" height="17" rx="2"/><path d="M7 8h4"/></g><path d="m18 6 2.5.4q1.5.3 1 2.2L19 21q-.2 1.2-1.6 1L9 20.5"/>',
help:'<circle cx="12" cy="12" r="9.4"/><path d="M9.2 9a2.85 2.85 0 0 1 5.6.3c0 2.6-2.8 2.3-2.8 4.4m0 3.3v.12"/>',
on:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18.5 5q7 7 0 14"/>',
mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5"/>',
gift:'<rect x="2" y="8" width="20" height="4" rx="1"/><path d="M4 12v9h16v-9m-8 9V8m0 0C2 8 4 1 8 3c2.1.5 3.6 3.7 4 5Zm0 0c10 0 8-7 4-5-2.1.5-3.6 3.7-4 5Z"/>',
download:'<path d="M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5"/>',
share:'<path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',
x:'<path stroke-width="1.9" d="M3 3h5.4L21 21h-5.4zM3 21l7.6-8.7M13.4 9.7 20 3"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 4V3H3v12h1"/>',
again:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
link:'<path d="m10 14 4-4m-4-2 3-3a4.4 4.4 0 0 1 6 6l-3 3m-2 2-3 3a4.4 4.4 0 0 1-6-6l3-3"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
document.querySelectorAll('[data-ico]').forEach(i=>i.outerHTML=icon(i.dataset.ico));
const holly=`<svg viewBox="0 0 74 42" aria-hidden="true"><g stroke="#071e1b" stroke-width="2.6" stroke-linejoin="round"><path fill="#71DC70" d="M36 34Q33 23 39 14Q47 15 52 6Q58 10 71 3Q68 15 72 20Q62 21 62 29Q54 25 49 35Z"/><path fill="#2bad66" d="M35 33Q37 21 31 13Q22 16 18 6Q13 9 2 2Q6 13 2 19Q11 20 11 29Q21 25 23 33Z"/><path d="M15 15 36 31 58 15" fill="none"/><g fill="#f03838"><circle cx="28" cy="30" r="7"/><circle cx="42" cy="31" r="8"/><circle cx="36" cy="21" r="8"/></g></g></svg>`;
function winter(){
  let seed=78;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const flake='<g stroke="currentColor" stroke-width="2.4" stroke-linecap="round">'+Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i})" d="M0 0V-18m-5 4 5 5 5-5"/>`).join('')+'</g>';
  one('#winter').innerHTML=[[6,24,36],[15,66,18],[50,21,26],[50,70,44],[92,43,43],[87,72,20],[29,83,19],[57,38,13],[8,56,15],[43,38,25],[75,13,16]].map(([x,y,w],i)=>`<svg viewBox="-20 -20 40 40" class="flake" style="left:${x}%;top:${y}%;width:${w}px;transform:rotate(${i*19}deg)">${flake}</svg>`).join('')+
  Array.from({length:52},()=>`<b style="left:${rand()*100}%;top:${rand()*100}%;width:${rand()*3+1}px;opacity:${rand()*.4+.1}"></b>`).join('');
  const tree=(x,y,h,color)=>`<path fill="${color}" transform="translate(${x},${y}) scale(${h/100})" d="M0-100-15-64-8-68-23-43-12-47-30-23-18-27-37-2 37-2 18-27 30-23 12-47 23-43 8-68 15-64Z"/>`;
  one('#snow').innerHTML=`<svg viewBox="0 0 1440 300" width="100%" height="100%" preserveAspectRatio="none">${[0,1].map(d=>Array.from({length:65},(_,i)=>{
    const x=i*23,y=214-60*Math.pow(Math.abs((x-720)/720),4)+d*33;
    return tree(x,y,40+rand()*50+Math.pow(Math.abs((x-720)/720),6)*130,d?'#0E0E0E':'#134746')
  }).join('')).join('')}<path fill="#9FE6E2" d="M0 127 Q236 200 457 192T890 208T1440 118V300H0Z"/><path fill="#FFFFFF" d="M0 138 Q226 225 535 201T962 214T1440 132V300H0Z"/></svg>`
}
winter();
const quizURL=CAMPAIGN.quizURL||new URL('./',location.href).href;
const post = /^https:\/\/(?:www\.)?(?:x|twitter)\.com\/Travix_fi\/status\/\d+/i.exec(CAMPAIGN.campaignPost)?.[0]||'';
let screen='home',answers=[],code='',live=false,trades=null,wallet='',cardBlob,showId=0,timer;
const fx=installChristmas({musicURL:path("holiday.mp3"),icon,notify});
const ding=fx.chime;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function leave(next,back=false){
 if(fx.reduce.matches){next();return}
 const old=showId;
 lock=true;fx.reset();
 main.classList.add(back?'backward':'leaving');
 setTimeout(()=>{lock=false;if(showId===old)next()},175)
}
function notify(message){
  const el=one('#toaster');clearTimeout(timer);el.textContent=message;el.classList.add('up');timer=setTimeout(()=>el.classList.remove('up'),3100)
}
function setPage(id,html){
  fx.reset();main.classList.remove('leaving','backward');showId++;screen=id;document.body.dataset.screen=id;main.innerHTML=html;fx.sync();
  main.focus({preventScroll:true});window.scrollTo(0,0)
}
function popup(title,body,style=''){
  fx.reset();modal.className=style;modal.innerHTML=`<div class="dialogbar"><h2 id="dialogTitle">${title}</h2><button class="bare circle" data-action="close" aria-label="Close">${icon('close')}</button></div>${body}`;
  if(!modal.open)modal.showModal();modal.scrollTop=0;
  modal.querySelector('button').focus({preventScroll:true});fx.sync()

}
const samples=['INFP','ESTP','INFJ','ENTJ','ENFP','ESFP','ISFP','ISTP','ENTP','ISFJ','INTJ','ENFJ','ISTJ','ESTJ','ESFJ','INTP'];
const foil='<i class="foil" aria-hidden="true"><i></i></i>';
function mini(k,i){
 const p=TYPES[k];
 return `<button class="mini" data-card="${k}" aria-label="Preview ${k}, ${p.name}" style="--i:${i};--color:${p.color};--tilt:${[-7,4,-4,6,-5,4,-4,7][i%8]}deg"><span>${k}</span><img src="${art(k)}" alt="" draggable="false">${foil}</button>`
}
function home(){
 answers=[];live=false;code='';cardBlob=null;trades=null;
 setPage('home',`<section class="hero">
   <div class="pitch">
     <div class="titleblock">
       <div class="season">${holly} Christmas edition</div>
       <h1><span>What’s your</span><span>Trading</span><span>MBTI?</span></h1>
     </div>
     <div class="actionsStart">
       <form id="walletForm" novalidate>
         <label for="wallet">Paste your Hyperliquid or Lighter address</label>
         <input id="wallet" name="wallet" type="text" placeholder="0x…" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" aria-describedby="walletNote" value="${wallet}">
         <button class="btn" type="submit">${icon('gift')} Read my trades</button>
         <p id="walletNote" role="status">Public 2026 trades only. Nothing to connect or sign.</p>
       </form>
       <button class="bare quizLink" data-action="start">No trades yet? Answer 4 questions</button>
     </div>
   </div>
   <div class="heroArt"><button aria-label="Type in your address" data-action="focusWallet" class="presentArt"><img draggable="false" fetchpriority="high" src="${art('hero')}" alt="The Travix shark bursts out of a Christmas present in a Santa hat."></button></div>
 </section>
 <section class="shelf" aria-label="Preview the trading cards"><div class="shelfTrack">${samples.map(mini).join('')}</div></section>
 <div class="shelfFoot"><button class="bare" data-action="gallery">${icon('deck')} All 16 cards</button><button class="bare" data-action="rules">${icon('gift')} Beta invite</button></div>`)
}
function clearHash(){if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}}
function quiz(){
 const i=answers.length,q=QUESTIONS[i];
 setPage('quiz',`<section class="quiz">
 <div class="questionart"><img src="${art(q[3])}" alt=""></div>
 <div class="prompt"><div class="qhead"><button class="bare" data-action="back">${icon('again')} Back</button><strong>0${i+1} / 04</strong></div>
 <div class="progress" aria-hidden="true">${QUESTIONS.map((_,j)=>`<b class="${j<=i?'active':''}"></b>`).join('')}</div>
 <h1>${q[0]}</h1>
 ${[1,2].map(n=>`<button class="option" data-answer="${n}"><span>${n===1?'A':'B'}</span>${q[n][0]}</button>`).join('')}
 </div></section>`)
}
function breakdown(p){
 return `<details class="breakdown"><summary>Trader profile</summary>
   <div class="profileContent"><p>${p.roast}</p>
    <div class="pair"><div>Best partner<b>${p.partner} · ${TYPES[p.partner].name}</b></div>
    <div>Nemesis<b>${p.nemesis} · ${TYPES[p.nemesis].name}</b></div></div>
    <p>${icon('gift')} ${p.gift}</p>
   </div></details>`
}
function front(p,id){
 return `<img id="${id}" hidden alt="${p.code} · ${p.name}. ${p.quip}" draggable="false">${foil}`
}
function cardBack(){
 return `<div class="backFace" aria-hidden="true"><div class="seal">${icon('gift')}</div></div>`
}
const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
async function compose(k,stats){
 const [shark,logo]=await Promise.all([load(art(k)),load(path('travix-logo-black.svg')),document.fonts.load('64px Anton'),document.fonts.load('700 22px Archivo'),document.fonts.load('600 26px Archivo'),document.fonts.load('800 20px Archivo')]);
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=675;
 drawCard(canvas.getContext('2d'),TYPES[k],shark,logo,quizURL,stats);
 return new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(new Error('PNG not available')),'image/png'))
}
let urlLast;
function writeImage(blob){
 if(urlLast)URL.revokeObjectURL(urlLast);
 urlLast=URL.createObjectURL(blob);
 one('#fullCard').src=urlLast;one('#fullCard').hidden=false;one('#loading').hidden=true
}
async function result(k,mine){
 const p=TYPES[k];live=mine;code=k;cardBlob=null;
 setPage('result',`<section class="result ${mine?'earned':'linked'}">
 <h1 class="season">${holly} ${mine?(trades?'Your trades say':'Your trading MBTI'):'Trading MBTI'}</h1>
 <div class="reveal"><div class="turner">${cardBack()}
 <div class="fullCard" role="button" tabindex="0" aria-label="Spin ${p.code} card"><span id="loading" role="status">Unwrapping…</span>${front(p,'fullCard')}</div></div></div>
 <div class="resultActions">
 <div class="resultTools">${mine?`<a class="btn" data-action="shareX" href="${xIntent(k)}" target="_blank" rel="noopener noreferrer">${icon('x')} Share to X</a>`:`<button class="btn" data-action="start">${icon('gift')} Take the quiz</button>`}
 <button class="btn white" data-action="save" disabled>${icon('download')} Save card</button>
 <button class="btn square white" data-action="share" disabled aria-label="More sharing options">${icon('share')}</button></div>
 ${mine?'<p class="shareNote">To get a beta invite: save your card, attach it to your post and tag a friend.</p>':''}
 ${mine&&trades?receipts(trades):''}
 ${breakdown(p)}
 <div class="under">${mine?`<button class="bare" data-action="${trades?'home':'retake'}">${icon('again')} ${trades?'Another address':'Retake'}</button>${trades?`<button class="bare" data-action="replay">${icon('clock')} Replay</button>`:''}<button class="bare" data-action="rules">${icon('gift')} Beta invite</button>`:`<button class="bare" data-action="gallery">${icon('deck')} Cards</button>`}</div>
 </div></section>`);
 const id=showId;
 try{
   const [blob]=await Promise.all([compose(k,mine&&trades?cardStats(trades):null),mine&&!fx.reduce.matches?delay(490):null]);
   if(id!==showId)return;cardBlob=blob;writeImage(blob);
   const img=one('#fullCard');if(img.decode)await img.decode();
   if(id!==showId)return;
   one('.result').classList.add('ready');fx.catchLight(img,mine?680:0);
   main.querySelectorAll('[disabled]').forEach(el=>el.disabled=false);
   if(mine)setTimeout(()=>{if(id===showId)ding([523.25,659.26,783.99,1046.5])},fx.reduce.matches?0:290)
 }catch(e){
   if(id!==showId)return;
   one('.result').classList.add('failed');one('#fullCard').hidden=true;one('#loading').hidden=false;
   one('#loading').innerHTML='<button class="bare" data-action="retry">Try again</button>';console.error(e)
 }
}
function rules(){
 popup('How to play',`<p class="inviteCopy">Paste your address to get a card based on your real 2026 trades on Hyperliquid and Lighter, or answer four questions.</p>
 <p class="inviteCopy">For a beta invite, follow <a href="${CAMPAIGN.profile}" target="_blank" rel="noopener noreferrer">@Travix_fi</a> and quote ${post?'<a href="'+post+'" target="_blank" rel="noopener noreferrer">our X post</a>':'our Dec 24 post'} with your card and tag a friend.</p>
 <p class="fine">We’ll check your post and DM your invite within 48 hours, while codes last. Your browser reads your trades straight from the exchanges. We don’t store your address.</p><button class="btn" data-action="close">Got it</button>`)
}
function gallery(){
 popup('Card collection',`<div class="collection">${Object.keys(TYPES).map(mini).join('')}</div>`,'gallery')
}
function preview(k){
 const p=TYPES[k];popup('Trading MBTI',`<div class="sample"><div class="sampleStage"><div class="turner">${cardBack()}<div class="fullCard" role="button" tabindex="0" aria-label="Spin ${p.code} card"><span id="sampleLoad">Unwrapping…</span>${front(p,'sampleCard')}</div></div></div>${breakdown(p)}
 <div class="sampleFoot"><button class="bare" data-action="gallery">${icon('deck')} All cards</button><button class="btn" data-action="close">Back</button></div></div>`,'sampleModal');
 const img=one('#sampleCard'),loading=one('#sampleLoad');
 compose(k).then(blob=>{if(!img.isConnected)return;let url=URL.createObjectURL(blob);img.src=url;img.hidden=false;loading.hidden=true;fx.catchLight(img);modal.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})}).catch(()=>loading.textContent='Please close and try again.')
}
function save(){
 if(!cardBlob)return;
 const a=document.createElement('a');a.href=urlLast;a.download='Travix-'+code+'-Christmas.png';document.body.appendChild(a);a.click();a.remove()
}
function saveOptions(){
  popup('Save your card',`<p class="fine">Hold or right-click the image to save it.</p><img class="saveImage" src="${urlLast}" alt="${code} · ${TYPES[code].name}"><div class="sampleFoot"><a href="${urlLast}" target="_blank" rel="noopener" class="bare">Open original</a><a class="btn" href="${urlLast}" download="Travix-${code}-Christmas.png">${icon("download")} Save PNG</a></div>`,'sampleModal')
}
const resultLink=()=>CAMPAIGN.quizURL ? sharedURL(code) : quizURL+'#type='+code;
const file=()=>new File([cardBlob],'Travix-'+code+'-Christmas.png',{type:'image/png'});
async function copy(str,button){
 try{await navigator.clipboard.writeText(str)}
 catch{let t=document.createElement('textarea');t.className='temp';t.value=str;(modal.open?modal:document.body).appendChild(t);t.select();
 const ok=document.execCommand?.('copy');t.remove();if(!ok){if(modal.open){one('#caption')?.select();one('#hint').textContent='Select the text and copy it manually.'}return}}
 if(button){const old=button.innerHTML;button.textContent='Copied!';setTimeout(()=>button.innerHTML=old,1800)}else notify('Copied!')
}
function sharedURL(k){return new URL('r/'+k+'/',quizURL).href}
function caption(k){
 const p=TYPES[k];
 if(live&&trades)return `My trades say I’m ${p.code}, ${p.name} 🎄\n${cardStats(trades).map(s=>s.join(' ')).join(' · ')}\n\nMy nemesis is ${p.nemesis}. You know who you are. @Travix_fi`;
 return `I got ${p.code} — ${p.name}. 🎄 ${p.quip}\n\nWhat’s your Trading MBTI? @Travix_fi`
}
function xIntent(k){
 const target=new URL('https://x.com/intent/tweet');
 target.searchParams.set('text',caption(k)+(post?'\n'+post:''));
 target.searchParams.set('url',sharedURL(k));
 return target.href.replaceAll('&','&amp;')
}
async function more(){
 if(navigator.share&&navigator.canShare?.({files:[file()]})){
   try{await navigator.share({files:[file()],title:TYPES[code].name,text:caption(code)+"\n"+sharedURL(code)});return}catch(e){if(e.name==='AbortError')return}
 }
 popup('Share card',`<button class="lineBtn" data-action="save">${icon('download')} Save PNG</button>
 ${navigator.clipboard?.write&&window.ClipboardItem?`<button class="lineBtn" data-action="copyImage">${icon('copy')} Copy image</button>`:''}
 <button class="lineBtn" data-action="copyLink">${icon('link')} Copy result link</button>
 <textarea id="caption" readonly aria-label="Result link"></textarea>
 <p class="fine" id="hint">Send this link to a friend.</p>`);
 one('#caption').value=resultLink()
}
// Real-trade reading
const pct=x=>Math.round(x*100)+'%';
const span=h=>h<1/60?'under 1 min':h<1?Math.round(h*60)+' min':h<48?(h<10?+h.toFixed(1):Math.round(h))+'h':Math.round(h/24)+' days';
const safe=s=>String(s).replace(/[^\w.-]/g,'').slice(0,12);
// Never print a flat zero on the card when some trades could not be read.
function cardStats(r){const {m}=r;return [[pct(m.winRate),'win rate'],!m.liquidations&&gaps(r)?[m.fills.toLocaleString('en-US'),'trades']:[m.liquidations.toLocaleString('en-US'),m.liquidations===1?'liquidation':'liquidations'],[safe(m.top),'top market']]}
const num=n=>n.toLocaleString('en-US');
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function gaps({partial,failed}){
 return [...partial.map(p=>p.missing==='newest'?`We couldn’t read all your ${p.venue} trades, so the newest ones may be missing.`:p.venue==='Hyperliquid'?'Hyperliquid only keeps recent trades, so older ones may be missing.':'We read your most recent Lighter trades only.'),
  ...failed.map(v=>v+' didn’t respond, so it’s not included.')].join(' ')
}
// The build-up: three facts from the year, one per page, then the card.
function slides(r){
 const {m}=r,busy=m.months.indexOf(Math.max(...m.months)),peak=m.months[busy],gap=gaps(r);
 const active=m.months.filter(Boolean).length,n=m.liquidations;
 return [
  {title:`Your trades in ${ONCHAIN.YEAR}`,big:m.fills,
   extra:`<div class="months" aria-hidden="true">${m.months.map((v,i)=>`<i class="${i===busy?'top':''}"><b style="height:${v?Math.max(6,v/peak*100):0}%"></b>${MONTHS[i][0]}</i>`).join('')}</div>`,
   line:active>1?`${MONTHS[busy]} was your busiest month: ${num(peak)} trades.`:`All of them in ${MONTHS[busy]}.`,fine:gap},
  {title:'Your favorite market',big:safe(m.top),
   extra:`<ol class="ranks">${m.ranked.map(c=>`<li><span>${safe(c.coin)}</span><i><b style="width:${Math.max(2,c.share*100)}%"></b></i><strong>${c.share<.01?'<1%':pct(c.share)}</strong></li>`).join('')}</ol>`,
   line:m.coins>1?`Share of your volume, across ${m.coins} markets.`:'The only market you traded.'},
  {title:'Positions liquidated',big:n,extra:'',
   line:n>1?'The exchange closed these for you.':n?'The exchange closed that one for you.':gap?'None in the trades we could read.':'Not once this year.',
   fine:'Next: your trading type.'}
 ]
}
let step=0,paused=false;
function story(i=0){
 step=i;
 const all=slides(trades),s=all[i],last=i===all.length-1,count=typeof s.big==='number';
 setPage('story',`<section class="story ${paused?'paused':''}">
 <div class="ticks" aria-hidden="true">${all.map((_,j)=>`<i class="${j<i?'done':j===i?'now':''}"><b></b></i>`).join('')}</div>
 <div class="storyTop"><span>${i+1} / ${all.length}</span><span><button class="bare" data-action="pause">${paused?'Play':'Pause'}</button><button class="bare" data-action="skip">Skip</button></span></div>
 <h1>${s.title}</h1>
 <p class="big ${!count&&s.big.length>5?'long':''}">${count?`<span class="sr">${num(s.big)}</span><span id="count" aria-hidden="true">${num(s.big)}</span>`:s.big}</p>
 ${s.extra}
 <p class="line">${s.line}</p>${s.fine?`<p class="fineLine">${s.fine}</p>`:''}
 <div class="storyNav"><button class="btn white" data-action="${i?'prev':'home'}">Back</button><button class="btn" data-action="next">${last?icon('gift')+' Unwrap my type':'Next'}</button></div>
 </section>`);
 if(count&&!fx.reduce.matches)countUp(one('#count'),s.big);
 // The progress bar is the timer, so pausing it pauses the story.
 one('.ticks .now b').addEventListener('animationend',()=>advance());
 ding([[523.25],[659.26],[783.99]][i])
}
function countUp(el,to){
 const t0=performance.now();
 const go=t=>{if(!el.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/900));el.textContent=num(Math.round(to*(1-(1-k)**3)));if(k<1)requestAnimationFrame(go)};
 requestAnimationFrame(go)
}
function advance(by=1){
 if(screen!=='story'||lock)return;
 const to=step+by;
 if(to<0)leave(home,true);else leave(()=>to>2?result(trades.code,true):story(to),by<0)
}
function receipts(r){
 const {code,m,venues}=r;
 const day=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const loss=m.liquidations&&code[2]==='F'?`${m.liquidations} liquidation${m.liquidations>1?'s':''} in ${m.trips} closed positions.`
   :!m.losses?'No losing positions in this stretch.':!m.wins?'No winning positions in this stretch.'
   :`Your average loss is ${m.lossRatio.toFixed(1)}x your average win.`;
 const rows=[
  [code[0],code[0]==='E'?'You jump in':'You wait for your price',code[0]==='E'?`${pct(m.taker)} of your volume was taker orders.`:`${pct(1-m.taker)} of your volume was maker orders. The typical wallet we tested: ${pct(1-ONCHAIN.CUT.taker)}.`],
  [code[1],code[1]==='S'?'You stick to the majors':'You trade the story',`${pct(m.majors)} BTC, ETH and SOL. ${m.coins} market${m.coins>1?'s':''} in total.`],
  [code[2],code[2]==='T'?'You cut losers':'You get attached',loss],
  [code[3],code[3]==='J'?'You sit with the plan':'You can’t sit still',`You typically hold for ${span(m.holdHours)}.`]];
 return `<section class="receipts" aria-label="Why you got ${code}"><ul>${rows.map(r=>`<li><b>${r[0]}</b><div><strong>${r[1]}</strong>${r[2]}</div></li>`).join('')}</ul>
 <p>${num(m.fills)} trades on ${venues.join(' and ')}, ${day(m.from)} to ${day(m.to)}. Win rate counts closed positions, before fees. ${gaps(r)}</p></section>`
}
async function readWallet(form){
 if(lock)return;
 const input=one('#wallet'),note=one('#walletNote'),btn=form.querySelector('.btn');
 wallet=input.value.trim();
 const say=(t,bad)=>{note.textContent=t;note.classList.toggle('bad',!!bad);input.setAttribute('aria-invalid',bad?'true':'false')};
 if(!/^0x[0-9a-fA-F]{40}$/.test(wallet)){say('That’s not a full address. It starts with 0x and has 42 characters.',true);input.focus();return}
 const id=showId,old=btn.innerHTML;btn.disabled=true;btn.textContent='Reading your trades…';say('Checking your 2026 trades on Hyperliquid and Lighter.');
 try{
  const r=await ONCHAIN.analyze(wallet,n=>{if(id===showId)say(`Read ${num(n)} trades so far…`)});
  if(id!==showId)return;
  clearHash();trades=r;paused=false;leave(()=>story(0))
 }catch(e){
  if(id!==showId)return;
  btn.disabled=false;btn.innerHTML=old;
  say(e.message==='few'?'We need at least 5 closed perp positions in 2026 to judge you. Try another address, or answer the 4 questions.'
   :e.message==='busy'?'The exchange is busy. Wait a few seconds and try again.'
   :'We couldn’t reach the exchanges. Check your connection and try again.',true)
 }
}
document.addEventListener('submit',e=>{if(e.target.id==='walletForm'){e.preventDefault();readWallet(e.target)}});
let lock=false;
function choose(n){
 if(screen!=='quiz'||lock)return;
 lock=true;const id=showId;
 const selected=one('[data-answer="'+n+'"]');
 selected.classList.add('selected');selected.setAttribute('aria-pressed','true');
 one('.prompt').classList.add('picked');
 ding([[523.25],[659.26],[783.99],[1046.5]][answers.length]);
 const go=()=>{
   if(showId!==id){lock=false;return}
   leave(()=>{lock=false;answers.push(n);if(answers.length===4)result(getType(answers),true);else quiz()})
 };
 if(fx.reduce.matches)go();else setTimeout(go,215)
}
document.addEventListener('click',async e=>{
 if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();return}
 const el=e.target.closest('button');if(!el||el.disabled||lock)return;
 const {action:a,card,answer}=el.dataset;
 if(card)return preview(card);
 if(answer)return choose(+answer);
 if(['home','start','retake','close'].includes(a)&&modal.open)modal.close();
 switch(a){
   case 'home':clearHash();if(screen!=='home')leave(home,true);break;
   case 'start':case 'retake':clearHash();ding([523,659]);answers=[];trades=null;leave(quiz);break;
   case 'back':leave(()=>{if(answers.length){answers.pop();quiz()}else home()},true);break;
   case 'next':advance();break;
   case 'prev':advance(-1);break;
   case 'skip':leave(()=>result(trades.code,true));break;
   case 'replay':paused=false;leave(()=>story(0),true);break;
   case 'pause':paused=one('.story').classList.toggle('paused');el.textContent=paused?'Play':'Pause';break;
   case 'focusWallet':one('#wallet')?.focus();break;
   case 'rules':rules();break;
   case 'gallery':gallery();break;
   case 'retry':result(code,live);break;
   case 'save':save();saveOptions();break;
   case 'share':more();break;
   case 'copyLink':copy(resultLink(),el);break;
   case 'copyImage':try{await navigator.clipboard.write([new ClipboardItem({'image/png':cardBlob})]);el.textContent='Image copied!'}catch{one('#hint').textContent='Image copy is unavailable. Save the PNG instead.'}break
 }
});
document.addEventListener('keydown',e=>{
 if(e.target.matches?.('.fullCard')&&['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)fx.spin(e.target);return}
 if(!modal.open&&screen==='story'&&!e.repeat&&['ArrowRight','ArrowLeft'].includes(e.key)){advance(e.key==='ArrowRight'?1:-1);return}
 if(modal.open||screen!=='quiz'||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['a','b'].includes(e.key.toLowerCase()))choose(e.key.toLowerCase()==='a'?1:2)
});
function route(){
 lock=false;if(modal.open)modal.close();
 const k=location.hash.match(/^#type=([A-Z]{4})$/)?.[1];
 if(k&&TYPES[k]){trades=null;result(k,false)}else home()
}
modal.addEventListener('close',()=>{fx.reset();fx.sync()});
window.addEventListener('hashchange',route);route()
})();
