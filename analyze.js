/* Reads public trades from Hyperliquid and Lighter and turns them into a type.
   Runs in the visitor's browser. The address is never sent to Travix. */
'use strict';
(() => {
const MAJORS=new Set(['BTC','ETH','SOL','UBTC','UETH','USOL','WBTC','WETH']);
const HL='https://api.hyperliquid.xyz/info',LT='https://mainnet.zklighter.elliot.ai/api/v1/';
// Only this calendar year counts (UTC).
const YEAR=2026,START=Date.UTC(YEAR,0,1),END=Date.UTC(YEAR+1,0,1);
const HOUR=36e5,MIN_CLOSES=5,MIN_FILLS=10;
// Middle values from a sample of real wallets: about half land on each side.
const CUT={taker:.92,majors:.48,lossRatio:1.25,holdHours:1.5,liqRate:.05};
// Exchanges limit requests per visitor. Wait and try again before giving up.
async function json(url,init){
  for(let n=0;;n++){
    try{return await once(url,init)}
    catch(e){if(e.message!=='busy'||n===2)throw e;await new Promise(r=>setTimeout(r,1500*(n+1)))}
  }
}
async function once(url,init){
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),15000);
  try{
    const r=await fetch(url,{...init,signal:stop.signal});
    if(r.status===400||r.status===404)return null;
    if(!r.ok)throw new Error(r.status===429?'busy':'network');
    return await r.json()
  }catch(e){throw new Error(e.message==='busy'?'busy':'network')}finally{clearTimeout(t)}
}
// Common fill: {coin,time,usd,size,taker,signed,start,pnl,liq,venue}
async function fromHyperliquid(user,tick){
  // Pages run oldest to newest. Hyperliquid only keeps about the latest 10,000 fills.
  const seen=new Set(),all=[];let from=START,partial=false;
  for(let page=0;;page++){
    if(page===8){partial='newest';break}
    let d;
    try{d=await json(HL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'userFillsByTime',user,startTime:from,endTime:END-1,aggregateByTime:true})})}
    catch(e){if(!all.length)throw e;partial='newest';break}
    const fresh=(d||[]).filter(f=>!seen.has(f.tid));
    if(!fresh.length)break;
    fresh.forEach(f=>{seen.add(f.tid);all.push(f)});tick(fresh.length);
    from=fresh.reduce((t,f)=>Math.max(t,f.time),from)
  }
  return {fills:parseHL(all,user),partial:partial||(all.length>=1e4?'oldest':false)}
}
function parseHL(raw,user){
  return raw.filter(f=>/Long|Short|Liquidat|Deleverag/i.test(f.dir)).map(f=>{
    const size=+f.sz;
    return {coin:f.coin,time:f.time,usd:size*f.px,size,taker:f.crossed,signed:f.side==='B'?size:-size,start:+f.startPosition,
      pnl:+f.closedPnl,liq:!!f.liquidation&&f.liquidation.liquidatedUser?.toLowerCase()===user.toLowerCase(),venue:'Hyperliquid'}
  })
}
async function fromLighter(user,tick){
  const found=await json(LT+'accountsByL1Address?l1_address='+user);
  const every=found?.sub_accounts||[],subs=every.slice(0,3);
  let partial=every.length>subs.length?'oldest':false;
  const lists=await Promise.all(subs.map(async s=>{
    // Pages run newest to oldest, so stop once a page reaches last year.
    let cursor='';const all=[];
    for(let page=0;;page++){
      if(page===10){partial='oldest';break}
      let d;
      try{d=await json(LT+`trades?sort_by=timestamp&limit=100&account_index=${s.index}`+(cursor?'&cursor='+encodeURIComponent(cursor):''))}
      catch(e){if(!all.length)throw e;partial='oldest';break}
      if(!d?.trades?.length)break;
      const inYear=d.trades.filter(t=>t.timestamp>=START&&t.timestamp<END);
      all.push(...inYear);tick(inYear.length);
      cursor=d.next_cursor;if(!cursor||d.trades.at(-1).timestamp<START)break
    }
    // One order can fill in pieces that share a timestamp. Oldest first keeps them in order.
    return parseLT(all.reverse(),s.index)
  }));
  return {fills:lists.flat(),partial}
}
function parseLT(raw,index){
  return raw.filter(t=>t.market_kind==='perps'&&t.ask_account_id!==t.bid_account_id).map(t=>{
    const ask=t.ask_account_id===index,maker=ask===!!t.is_maker_ask,size=+t.size;
    const before=+(maker?t.maker_position_size_before:t.taker_position_size_before)||0;
    return {coin:t.market_symbol,time:t.timestamp,usd:+t.usd_amount,size,taker:!maker,signed:ask?-size:size,start:before,
      pnl:+(ask?t.ask_account_pnl:t.bid_account_pnl)||0,liq:t.type==='liquidation'&&!maker,venue:'Lighter',acct:index}
  })
}
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const median=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const base=c=>c.replace(/^.*:/,'').replace(/^k(?=[A-Z])/,'').split(/[-/]/)[0];
function measure(fills){
  fills=[...fills].sort((a,b)=>a.time-b.time);
  const total=sum(fills,f=>f.usd);
  // A close is a fill against an open position. Holding time runs from when that position left zero.
  const open=new Map(),holds=[],wins=[],losses=[];
  let closes=0;
  for(const f of fills){
    const k=f.venue+(f.acct??'')+f.coin,eps=Math.max(1e-9,f.size*1e-6);
    const end=f.start+f.signed,closing=Math.abs(f.start)>eps&&Math.sign(f.start)!==Math.sign(f.signed);
    if(Math.abs(f.start)<=eps)open.set(k,{t:f.time,pnl:0});
    const o=open.get(k);
    if(closing){
      closes++;if(o)o.pnl+=f.pnl;
      const flat=Math.abs(end)<=eps,flip=!flat&&Math.sign(end)!==Math.sign(f.start);
      if(flat||flip){
        if(o){holds.push((f.time-o.t)/HOUR);if(o.pnl>0)wins.push(o.pnl);else if(o.pnl<0)losses.push(-o.pnl)}
        if(flip)open.set(k,{t:f.time,pnl:0});else open.delete(k)
      }
    }
  }
  const mean=a=>a.length?sum(a,x=>x)/a.length:null;
  const byCoin={};fills.forEach(f=>{const c=base(f.coin);byCoin[c]=(byCoin[c]||0)+f.usd});
  const ranked=Object.entries(byCoin).sort((a,b)=>b[1]-a[1]),top=ranked[0];
  const months=Array(12).fill(0);fills.forEach(f=>months[new Date(f.time).getUTCMonth()]++);
  // One liquidation can fill in several pieces. Pieces within a minute of each other count once.
  let liquidations=0;const lastLiq=new Map();
  for(const f of fills)if(f.liq){
    const k=f.venue+(f.acct??'')+f.coin;
    if(!(f.time-lastLiq.get(k)<6e4))liquidations++;
    lastLiq.set(k,f.time)
  }
  return {
    fills:fills.length,closes,trips:holds.length,volume:total,
    from:fills[0]?.time,to:fills.at(-1)?.time,
    taker:sum(fills,f=>f.taker?f.usd:0)/total,
    majors:sum(fills,f=>MAJORS.has(base(f.coin))?f.usd:0)/total,
    coins:Object.keys(byCoin).length,top:top?.[0],topShare:top?top[1]/total:0,
    holdHours:median(holds),wins:wins.length,losses:losses.length,
    lossRatio:wins.length&&losses.length?mean(losses)/mean(wins):losses.length?9:0,
    winRate:wins.length+losses.length?wins.length/(wins.length+losses.length):0,
    liquidations,months,ranked:ranked.slice(0,3).map(([coin,usd])=>({coin,share:usd/total}))
  }
}
function score(m){
  const T=m.lossRatio<=CUT.lossRatio&&m.liquidations/m.trips<=CUT.liqRate;
  return (m.taker>CUT.taker?'E':'I')+(m.majors>=CUT.majors?'S':'N')+(T?'T':'F')+(m.holdHours>=CUT.holdHours?'J':'P')
}
async function analyze(user,onProgress){
  let read=0;const tick=n=>{read+=n;if(n)onProgress?.(read)};
  const got=await Promise.allSettled([fromHyperliquid(user,tick),fromLighter(user,tick)]);
  const ok=got.filter(r=>r.status==='fulfilled');
  const fills=ok.flatMap(r=>r.value.fills);
  const failed=got.map((r,i)=>r.status==='rejected'?['Hyperliquid','Lighter'][i]:0).filter(Boolean);
  if(!fills.length&&failed.length)throw new Error(got.find(r=>r.status==='rejected').reason.message);
  const m=fills.length?measure(fills):null;
  if(!m||m.fills<MIN_FILLS||m.trips<MIN_CLOSES)throw new Error(failed.length?got.find(r=>r.status==='rejected').reason.message:'few');
  return {code:score(m),m,venues:[...new Set(fills.map(f=>f.venue))],failed,
    partial:got.map((r,i)=>r.value?.partial?{venue:['Hyperliquid','Lighter'][i],missing:r.value.partial}:0).filter(Boolean)}
}
globalThis.ONCHAIN={analyze,measure,score,parseHL,parseLT,CUT,YEAR};
})();
