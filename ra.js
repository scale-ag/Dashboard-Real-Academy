/* =====================================================================
   REAL ACADEMY · Painel de captação (Meta Ads)
   Front no padrão visual Scale (casca do webinar Pompeu / L23).
   Regras de cálculo = as mesmas da dash antiga (app.js), sem lead qualificado.
   Dados: window.REALACAD (gerado pelo build.ps1 a cada ~30 min).
   ===================================================================== */
(function(){
'use strict';
const D=window.REALACAD||{};
const arr=x=>Array.isArray(x)?x:(x?[x]:[]);
const NAMES=arr(D.names);
const TAX=+D.taxMultiplier||1.1385;

/* ---------------- formatação ---------------- */
const nf0=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
const nf1=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
const nf2=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const ok=v=>v!=null&&isFinite(v);
const money=v=>'R$ '+nf2.format(ok(v)?v:0);
const money0=v=>'R$ '+nf0.format(Math.round(ok(v)?v:0));
const intf=v=>nf0.format(Math.round(ok(v)?v:0));
const pctv=v=>nf1.format(ok(v)?v:0)+'%';           // v já em %
const pctr=v=>ok(v)?nf1.format(v*100)+'%':'—';     // v razão
const pct2r=v=>ok(v)?nf2.format(v*100)+'%':'—';
const roasf=v=>nf2.format(ok(v)?v:0)+'×';
const dv=(a,b)=>b>0?a/b:0;
const clamp=x=>Math.max(0,Math.min(1,ok(x)?x:0));
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const isDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'');
const fmtBR=iso=>{ if(!isDate(iso)) return iso||'—'; const p=iso.split('-'); return p[2]+'/'+p[1]; };
const brdate=iso=>{ if(!isDate(iso)) return iso||'—'; const p=iso.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; };
const WD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const weekday=d=>{ const p=d.split('-'); return WD[new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()]; };
function addDays(iso,n){ const p=iso.split('-'); const dt=new Date(Date.UTC(+p[0],+p[1]-1,+p[2])); dt.setUTCDate(dt.getUTCDate()+n); return dt.toISOString().slice(0,10); }
function daysBetween(a,b){ const pa=a.split('-'),pb=b.split('-'); return Math.round((Date.UTC(+pb[0],+pb[1]-1,+pb[2])-Date.UTC(+pa[0],+pa[1]-1,+pa[2]))/86400000); }
const inRange=(dt,r)=>isDate(dt)&&dt>=r[0]&&dt<=r[1];
function median(xs){ const a=xs.filter(x=>x!=null&&isFinite(x)&&x>0).sort((x,y)=>x-y); if(!a.length) return 0; const m=Math.floor(a.length/2); return a.length%2?a[m]:(a[m-1]+a[m])/2; }
const SR='(sem rastreio)';
const prettyName=x=>(x===SR||x==='SEM_RASTREIO')?'— sem rastreio —':x;
const short=(s,n)=>{ s=String(s||''); return s.length>n?s.slice(0,n)+'…':s; };

/* ---------------- funis (mesma montagem da dash antiga) ---------------- */
function prep(key,label){
  const f=(D.funnels||{})[key]||{};
  f.key=key; f.uilabel=label; f.daily=arr(f.daily); f.totals=f.totals||{};
  f._grain=arr(f.grain).map(g=>({ date:g.d||'', campaign:NAMES[g.c]||SR, adset:NAMES[g.s]||SR, ad:NAMES[g.a]||SR,
    spend:+g.sp||0, spendRaw:+g.spr||0, impr:+g.im||0, clicks:+g.ck||0, lpv:+g.lp||0, leads:+g.ld||0,
    vd:+g.vd||0, fv:+g.fv||0, vc:+g.vc||0, fc:+g.fc||0 }));
  return f;
}
const FN={
  'growth-popup':prep('growth-popup','Growth · Pop-up'),
  'growth-type': prep('growth-type','Growth · Typeform'),
  'flow-popup':  prep('flow-popup','Flow · Pop-up'),
  'flow-type':   prep('flow-type','Flow · Typeform'),
  'build':       prep('build','Build · Pop-up'),
  'arremate':    prep('arremate','Arremate · Pop-up'),
  'experience':  prep('experience','Experience · Pop-up')
};
function mergeDistArr(a,b){ const m={}; arr(a).concat(arr(b)).forEach(x=>{ if(!x) return; m[x.label]=(m[x.label]||0)+(x.count||0); });
  return Object.keys(m).map(k=>({label:k,count:m[k]})).sort((x,y)=>y.count-x.count); }
function combineFunnels(key,fa,fb){
  const dm={}; [fa,fb].forEach(f=>f.daily.forEach(o=>{ const x=dm[o.date]||(dm[o.date]={date:o.date,sp:0,spr:0,im:0,ck:0,lp:0,ld:0,ldT:0});
    x.sp+=o.sp||0; x.spr+=o.spr||0; x.im+=o.im||0; x.ck+=o.ck||0; x.lp+=o.lp||0; x.ld+=o.ld||0; x.ldT+=o.ldT||0; }));
  const daily=Object.keys(dm).map(k=>dm[k]).sort((a,b)=>a.date.localeCompare(b.date));
  const ta=fa.totals||{}, tb=fb.totals||{}, sm=k=>(+ta[k]||0)+(+tb[k]||0);
  const mn=(a,b)=>!a?b:(!b?a:(a<b?a:b)), mx=(a,b)=>!a?b:(!b?a:(a>b?a:b));
  return { key, daily, _grain:arr(fa._grain).concat(arr(fb._grain)),
    totals:{spend:sm('spend'),spendRaw:sm('spendRaw'),impr:sm('impr'),clicks:sm('clicks'),lpv:sm('lpv'),leads:sm('leads'),leadsDated:sm('leadsDated'),leadsEst:sm('leadsEst'),attr:sm('attr')},
    capDist:mergeDistArr(fa.capDist,fb.capDist), expDist:mergeDistArr(fa.expDist,fb.expDist), dispDist:mergeDistArr(fa.dispDist,fb.dispDist),
    dateMin:mn(fa.dateMin,fb.dateMin), dateMax:mx(fa.dateMax,fb.dateMax) };
}
FN['growth-all']=combineFunnels('growth-all',FN['growth-type'],FN['growth-popup']);
FN['flow-all']=combineFunnels('flow-all',FN['flow-type'],FN['flow-popup']);
// Visão Geral = soma dos 7 funis de base (as abas "Geral" já são somas de Pop-up + Typeform)
FN['total']=combineFunnels('total',combineFunnels('_gfba',combineFunnels('_gfb',combineFunnels('_gf',FN['growth-all'],FN['flow-all']),FN['build']),FN['arremate']),FN['experience']);

const CFG={
  'total':       {product:'Real Academy',kind:'Visão Geral',fam:'total',isAll:true,isTotal:true,hasDisp:true},
  'growth-all':  {product:'Growth',kind:'Geral',fam:'growth',isAll:true,hasDisp:true},
  'growth-popup':{product:'Growth',kind:'Pop-up',fam:'growth'},
  'growth-type': {product:'Growth',kind:'Typeform',fam:'growth',hasDisp:true},
  'flow-all':    {product:'Flow',kind:'Geral',fam:'flow',isAll:true,hasDisp:true},
  'flow-popup':  {product:'Flow',kind:'Pop-up',fam:'flow'},
  'flow-type':   {product:'Flow',kind:'Typeform',fam:'flow',hasDisp:true},
  'build':       {product:'Build',kind:'Pop-up',fam:'build',standalone:true},
  'arremate':    {product:'Arremate',kind:'Pop-up',fam:'arremate',standalone:true},
  'experience':  {product:'Experience',kind:'Pop-up',fam:'experience',standalone:true}
};
(function(){
  const AK={'growth-popup':'growth-all','growth-type':'growth-all','growth-all':'growth-all','flow-popup':'flow-all','flow-type':'flow-all','flow-all':'flow-all','build':'build','arremate':'arremate','experience':'experience','total':'total'};
  const SK={'growth-popup':'growth','growth-type':'growth','growth-all':'growth','flow-popup':'flow','flow-type':'flow','flow-all':'flow','build':'build','arremate':'arremate','experience':'experience','total':'__all__'};
  Object.keys(CFG).forEach(k=>{ CFG[k].allKey=AK[k]; CFG[k].salesKey=SK[k]; });
})();
const FUNNEL_KEYS=['growth','flow','build','arremate','experience'];
const FUNNEL_ALLKEY={growth:'growth-all',flow:'flow-all',build:'build',arremate:'arremate',experience:'experience'};
const FUNNEL_LABEL={growth:'Growth',flow:'Flow',build:'Build',arremate:'Arremate',experience:'Experience'};
const FAM_VAR={total:'--f-total',growth:'--f-growth',flow:'--f-flow',build:'--f-build',arremate:'--f-arremate',experience:'--f-experience'};
const famDot=f=>`<span class="fdot" style="background:var(${FAM_VAR[f]||'--f-total'})"></span>`;

/* ---------------- período ---------------- */
function bounds(){ const ds=[]; Object.keys(FN).forEach(k=>FN[k].daily.forEach(d=>{ if(isDate(d.date)) ds.push(d.date); })); ds.sort(); return [ds[0]||'',ds[ds.length-1]||'']; }
const B=bounds(), minDate=B[0], maxDate=B[1];   // "Hoje" = data mais recente com dados
const PRESETS=[['hoje','Hoje'],['ontem','Ontem'],['mes','Este mês'],['7d','7 dias'],['14d','14 dias'],['30d','30 dias'],['tudo','Tudo']];
const ST={sel:{c:new Set(),s:new Set(),a:new Set()},page:'total',period:'tudo',custom:null,onlyTracked:false,evPicked:false,evKey:'',xsLevel:'ad',treeSort:{},expanded:{},treeInit:{}};
const SEP='\u0001';
const selActive=()=>ST.sel.c.size+ST.sel.s.size+ST.sel.a.size>0;
function selClear(){ ST.sel.c.clear(); ST.sel.s.clear(); ST.sel.a.clear(); }
// OU entre os itens marcados: a linha entra se a campanha, o conjunto ou o anúncio dela estiver selecionado
const selPass=r=>ST.sel.c.has(r.campaign)||ST.sel.s.has(r.campaign+SEP+r.adset)||ST.sel.a.has(r.campaign+SEP+r.adset+SEP+r.ad);
function selToggle(lv,key,ctrl){
  const set=ST.sel[lv];
  if(ctrl){ set.has(key)?set.delete(key):set.add(key); return; }
  const only=set.has(key)&&selActive()&&ST.sel.c.size+ST.sel.s.size+ST.sel.a.size===1;
  selClear(); if(!only) set.add(key);
}
// funil "virtual" só com as linhas selecionadas (grain = campanha × conjunto × anúncio × dia)
function buildSelFn(fn){
  const g=fn._grain.filter(selPass), dm={}, T={spend:0,spendRaw:0,impr:0,clicks:0,lpv:0,leads:0,leadsDated:0,leadsEst:0,attr:0};
  g.forEach(r=>{ const x=dm[r.date]||(dm[r.date]={date:r.date,sp:0,spr:0,im:0,ck:0,lp:0,ld:0,ldT:0});
    x.sp+=r.spend; x.spr+=r.spendRaw; x.im+=r.impr; x.ck+=r.clicks; x.lp+=r.lpv; x.ld+=r.leads; if(r.campaign!==SR) x.ldT+=r.leads;
    T.spend+=r.spend; T.spendRaw+=r.spendRaw; T.impr+=r.impr; T.clicks+=r.clicks; T.lpv+=r.lpv; T.leads+=r.leads; if(r.campaign!==SR) T.attr+=r.leads; });
  T.leadsDated=T.leads;
  return {key:fn.key, sel:true, daily:Object.keys(dm).map(k=>dm[k]).sort((a,b)=>a.date.localeCompare(b.date)), _grain:g, totals:T, capDist:fn.capDist, expDist:fn.expDist, dispDist:fn.dispDist};
}
function rangeFor(k){
  if(k==='custom'&&ST.custom) return ST.custom;
  if(k==='hoje') return [maxDate,maxDate];
  if(k==='ontem'){ const y=addDays(maxDate,-1); return [y,y]; }
  if(k==='mes') return [maxDate.slice(0,7)+'-01',maxDate];
  if(k==='7d') return [addDays(maxDate,-6),maxDate];
  if(k==='14d') return [addDays(maxDate,-13),maxDate];
  if(k==='30d') return [addDays(maxDate,-29),maxDate];
  return [minDate,maxDate];
}
function prevRange(rng){ const len=daysBetween(rng[0],rng[1])+1; const pe=addDays(rng[0],-1); return [addDays(pe,-(len-1)),pe]; }

/* ---------------- agregação (idêntica à dash antiga, sem qualificação) ---------------- */
function emptyAgg(){ return {spend:0,spendRaw:0,impr:0,clicks:0,lpv:0,leads:0}; }
function aggFunnel(fn,rng,isTudo){
  if(isTudo&&!ST.onlyTracked){ const t=fn.totals; return {spend:+t.spend||0,spendRaw:+t.spendRaw||0,impr:+t.impr||0,clicks:+t.clicks||0,lpv:+t.lpv||0,leads:+t.leads||0}; }
  const lf=ST.onlyTracked?'ldT':'ld', o=emptyAgg();
  fn.daily.forEach(d=>{ if(!(isTudo||inRange(d.date,rng))) return; o.spend+=d.sp||0; o.spendRaw+=d.spr||0; o.impr+=d.im||0; o.clicks+=d.ck||0; o.lpv+=d.lp||0; o.leads+=d[lf]||0; });
  return o;
}
function aggAllLeads(fn,rng,isTudo){ let n=0; fn.daily.forEach(d=>{ if(isTudo||inRange(d.date,rng)) n+=d.ld||0; }); return n; }
function daysInRange(fn,rng){ let rows=fn.daily.filter(d=>inRange(d.date,rng)).sort((a,b)=>a.date.localeCompare(b.date));
  if(ST.onlyTracked) rows=rows.map(d=>({date:d.date,sp:d.sp,spr:d.spr,im:d.im,ck:d.ck,lp:d.lp,ld:d.ldT||0}));
  return rows; }

/* ---------------- vendas (comercial), Club, eventos, ROAS final ---------------- */
function salesRows(sk){
  if(sk!=='__all__') return arr((D.compare||{})[sk]);
  const m={}; FUNNEL_KEYS.forEach(pk=>arr((D.compare||{})[pk]).forEach(r=>{ const x=m[r.d]||(m[r.d]={d:r.d,fat:0,ingressos:0,qInvest:0}); x.fat+=r.fat||0; x.ingressos+=r.ingressos||0; x.qInvest+=r.qInvest||0; }));
  return Object.keys(m).map(k=>m[k]).sort((a,b)=>a.d.localeCompare(b.d));
}
function salesAgg(sk,rng,isTudo){ let fat=0,ing=0,inv=0; salesRows(sk).forEach(r=>{ if(isTudo||inRange(r.d,rng)){ fat+=r.fat||0; ing+=r.ingressos||0; inv+=r.qInvest||0; } }); return {fat,ing,inv}; }
function clubRows(sk){ const all=arr(D.club); return sk==='__all__'?all:all.filter(r=>r.f===sk); }
const MES_PT={janeiro:1,fevereiro:2,marco:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12};
const deaccJs=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const _evCache={};
function eventsOf(sk){
  if(_evCache[sk]) return _evCache[sk];
  const c=(D.cuts||{})[sk], ed=arr(D.events).filter(e=>e.f===sk&&isDate(e.d1)&&isDate(e.d2));
  const cuts=(c&&isDate(c.first))?arr(c.cuts).filter(isDate):[], out=[];
  if(cuts.length){
    cuts.forEach(d=>{ const m=ed.filter(e=>e.d1===d)[0]; out.push({f:sk,d1:d,d2:m?m.d2:addDays(d,1),src:'comercial'}); });
    ed.forEach(e=>{ if(e.d1<c.first) out.push({f:sk,d1:e.d1,d2:e.d2,src:'eduzz'}); });
  } else ed.forEach(e=>out.push({f:sk,d1:e.d1,d2:e.d2,src:'eduzz'}));
  _evCache[sk]=out.sort((a,b)=>a.d1.localeCompare(b.d1));
  return _evCache[sk];
}
function clubEventDate(r){
  if(r._evd!==undefined) return r._evd;
  const ev=eventsOf(r.f), o=deaccJs(r.ev); let mm=0, cand=null;
  Object.keys(MES_PT).forEach(k=>{ if(!mm&&new RegExp('\\b'+k+'\\b').test(o)) mm=MES_PT[k]; });
  if(mm) ev.forEach(e=>{ if(+e.d2.slice(5,7)===mm&&(!cand||(isDate(r.d)&&Math.abs(daysBetween(e.d1,r.d))<Math.abs(daysBetween(cand.d1,r.d))))) cand=e; });
  if(!cand&&isDate(r.d)) ev.forEach(e=>{ if(e.d1<=r.d) cand=e; });
  r._evd=cand?cand.d1:null; return r._evd;
}
function clubInPeriod(r,rng,isTudo){
  if(isTudo) return true;
  if(ST.evPicked){ const d=clubEventDate(r); if(d) return inRange(d,rng); }
  return isDate(r.d)&&inRange(r.d,rng);
}
function clubAgg(sk,rng,isTudo){ let fat=0,n=0; clubRows(sk).forEach(r=>{ if(clubInPeriod(r,rng,isTudo)){ fat+=r.fat||0; n+=r.n||0; } }); return {fat,n}; }
function investOf(sk,rng,isTudo){ const ak=sk==='__all__'?'total':FUNNEL_ALLKEY[sk]; return FN[ak]?aggFunnel(FN[ak],rng,isTudo).spend:0; }
const FIXED_EVENT_COST=20000;
const MES3=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function evLabel(e){ const a=e.d1.split('-'), b=e.d2.split('-'); return (a[1]===b[1]?(+a[2])+'–'+(+b[2]):(+a[2])+'/'+(+a[1])+'–'+(+b[2]))+' '+MES3[(+b[1])-1]; }
function finalWindow(sk){
  const ds=[]; salesRows(sk).forEach(r=>{ if((r.fat||0)>0) ds.push(r.d); }); clubRows(sk).forEach(r=>{ if(isDate(r.d)&&(r.fat||0)>0) ds.push(r.d); });
  ds.sort(); const rs=ds[0]; if(!rs) return null;
  const ev=eventsOf(sk); let i0=-1; for(let i=0;i<ev.length;i++){ if(ev[i].d2>=rs){ i0=i; break; } }
  const w0=i0<0?rs:(i0>0?addDays(ev[i0-1].d2,1):minDate);
  return [w0,maxDate];
}
function finalCalc(sk,rng,isTudo){
  const w=isTudo?finalWindow(sk):rng; if(!w) return null;
  let ing=0; salesRows(sk).forEach(r=>{ if(inRange(r.d,w)) ing+=r.fat||0; });
  let club=0; clubRows(sk).forEach(r=>{ if(clubInPeriod(r,w,isTudo)) club+=r.fat||0; });
  const ak=FUNNEL_ALLKEY[sk], inv=FN[ak]?aggFunnel(FN[ak],w,false).spend:0;
  const inWin=eventsOf(sk).filter(e=>e.d1>=w[0]&&e.d1<=w[1]);
  const evs=inWin.filter(e=>e.d1<=maxDate), fut=inWin.filter(e=>e.d1>maxDate);   // evento futuro não desconta
  return {sk,w,ing,club,inv,evs,fut,fixo:evs.length*FIXED_EVENT_COST};
}
function eventCycles(sk){
  const c=(D.cuts||{})[sk]; if(!c||!isDate(c.first)) return null;
  const cuts=arr(c.cuts).filter(isDate).sort(), out=[]; let prevEnd=addDays(c.first,-1);
  cuts.forEach(cd=>{ const w0=addDays(prevEnd,1); if(w0<=cd&&w0<=maxDate) out.push({w0,w1:cd,cut:cd,cur:cd>=maxDate}); prevEnd=cd; });
  if(cuts.length&&prevEnd<maxDate) out.push({w0:addDays(prevEnd,1),w1:maxDate,cut:null,open:true});
  return {cycles:out,hasCuts:cuts.length>0};
}

/* ---------------- cores / classes ---------------- */
function cplClass(v,med){ if(!ok(v)||v<=0||med<=0) return 'cp-n'; const r=v/med; if(r<=0.8) return 'cp-g'; if(r<=1.35) return 'cp-a'; return 'cp-r'; }
function roasCls(r){ if(!ok(r)||r<=0) return 'cp-n'; if(r>=1) return 'cp-g'; if(r>=0.7) return 'cp-a'; return 'cp-r'; }
const cplPill=(v,med)=>ok(v)&&v>0?`<span class="vpill ${cplClass(v,med)}">${money(v)}</span>`:'—';
const roasPill=(r,big)=>`<span class="vpill ${r<0?'cp-r':roasCls(r)}${big?' big':''}">${roasf(r)}</span>`;
function actTag(n,med){
  if(n.spend>0&&n.leads===0) return {t:'Atenção',c:'bad'};
  if(n.spend===0) return {t:'s/ gasto',c:'off'};
  if(n.leads<15) return {t:'Dado insuficiente',c:'wait'};
  if(med<=0) return {t:'—',c:'off'};
  const r=dv(n.spend,n.leads)/med;
  if(r<=0.8) return {t:'Acelerar',c:'go'};
  if(r>=1.35) return {t:'Revisar',c:'bad'};
  return {t:'Manter',c:'keep'};
}
const sig=t=>`<span class="sig ${t.c}">${t.t}</span>`;
function delta(cur,prev,lowGood,neutral){
  if(!ok(prev)||prev===0||!ok(cur)) return '';
  const ch=(cur-prev)/Math.abs(prev)*100; if(Math.abs(ch)<0.1) return '<span class="delta flat">→ 0,0%</span>';
  const up=ch>0, cls=neutral?'flat':((lowGood?!up:up)?'good':'bad');
  return `<span class="delta ${cls}" title="vs. período anterior de mesma duração">${up?'▲':'▼'} ${nf1.format(Math.abs(ch))}%</span>`;
}
function heatBg(varName,frac){ const c=hx2rgb(cvar(varName)); return `background:rgba(${c[0]},${c[1]},${c[2]},${(0.06+0.45*clamp(frac)).toFixed(3)})`; }

/* ---------------- Chart.js ---------------- */
const charts={};
const cvar=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const hx2rgb=h=>{ h=(h||'').replace('#','').trim(); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h||'888888',16); return [(n>>16)&255,(n>>8)&255,n&255]; };
const rgba=(h,a)=>{ const c=hx2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const cmuted=()=>cvar('--muted')||'#6B7280', cink=()=>cvar('--ink')||'#1A1D2E', cgrid=()=>cvar('--grid')||'#EEF0F5';
const hasChart=()=>typeof window.Chart!=='undefined';
function destroyAll(){ Object.keys(charts).forEach(k=>{ try{charts[k].destroy();}catch(e){} delete charts[k]; }); }
const baseOpts=x=>Object.assign({responsive:true,maintainAspectRatio:false,animation:{duration:250},interaction:{mode:'index',intersect:false}},x||{});
const legendOpts=()=>({labels:{color:cink(),boxWidth:10,usePointStyle:true,font:{size:11}}});
const tick=()=>({color:cmuted(),font:{size:10}});
function mkChart(id,cfg){ const el=$(id); if(!el||!hasChart()) return; charts[id]=new Chart(el,cfg); }

/* =====================================================================
   PÁGINA DE FUNIL (abas 1 a 10)
   ===================================================================== */
function famColor(cfg){ return cvar(FAM_VAR[cfg.fam])||cvar('--accent-blue'); }
function funnelNote(cfg){
  if(cfg.isTotal) return '<b>Os 5 funis somados</b> (Growth, Flow, Build, Arremate e Experience) · captação, vendas e ROAS da Real Academy inteira.';
  if(cfg.standalone) return 'Funil <b>'+esc(cfg.product)+'</b> · investimento = todas as campanhas da aba de queries do funil.';
  if(cfg.isAll) return '<b>Pop-up + Typeform somados</b> · todos os leads, gasto e campanhas do '+esc(cfg.product)+'.';
  if(cfg.kind==='Typeform') return 'Investimento = campanhas com <b>"typeform"</b> no nome + todo o gasto antes de 30/06/2026 (quando só existia o Typeform).';
  return 'Investimento = campanhas <b>sem "typeform"</b> a partir de 30/06/2026 (lançamento do Pop-up).';
}
function renderFunnelPage(fk){
  const base=FN[fk], cfg=CFG[fk], isTudo=ST.period==='tudo', rng=rangeFor(ST.period), prng=prevRange(rng);
  const sel=selActive(), fn=sel?buildSelFn(base):base;
  const a=aggFunnel(fn,rng,isTudo), p=aggFunnel(fn,prng,false), days=daysInRange(fn,rng);
  const T=base.totals, tl=T.leads||0, noCamp=tl-(T.attr||0), est=T.leadsEst||0;
  const showTrk=noCamp>0.10*(tl||1);
  const hasSalesBlocks=(cfg.isAll||cfg.standalone)&&!sel;
  let sInfo, prodLeads;
  if(sel){ // com filtro de campanha: vendas = ingressos cruzados (aba Vendas) dos itens selecionados
    let ing=0; fn._grain.forEach(r=>{ if(isTudo||inRange(r.date,rng)) ing+=r.vd; }); sInfo={ing,crossed:true}; prodLeads=a.leads;
  } else { sInfo=salesAgg(cfg.salesKey,rng,isTudo); prodLeads=FN[cfg.allKey]?aggFunnel(FN[cfg.allKey],rng,isTudo).leads:a.leads; }

  // ---- avisos
  const warns=[];
  if(est>0.15*(tl||1)) warns.push('<b>'+intf(est)+'</b> dos '+intf(tl)+' leads deste funil estão com <b>data estimada</b> pela ordem de chegada na planilha (data vazia na origem). Os totais são exatos; a divisão por dia é aproximada.');
  if(noCamp>0.4*(tl||1)) warns.push('<b>'+intf(noCamp)+'</b> dos '+intf(tl)+' leads (<b>'+nf1.format(100*noCamp/(tl||1))+'%</b>) estão <b>sem campanha</b> (campanhas antigas que saíram da query). Eles contam como lead, mas sem gasto atribuído, então o <b>CPL de “Tudo” fica subestimado</b>. Os períodos recentes estão corretos.');

  // ---- linha de eventos
  let evHtml='';
  const ec=!cfg.isTotal?eventCycles(cfg.salesKey):null;
  if(ec){
    if(!ec.hasCuts) evHtml='<div class="evrow"><span class="ev-lab">Eventos</span><span class="ev-note">Nenhuma “DATA EVENTO” marcada na aba diária do comercial deste funil. Os botões aparecem sozinhos quando a data for marcada.</span></div>';
    else {
      let act=null;
      const chips=ec.cycles.map(c=>{ const on=ST.period==='custom'&&ST.custom&&ST.custom[0]===c.w0&&ST.custom[1]===c.w1&&ST.evPicked; if(on) act=c;
        const ag=aggFunnel(fn,[c.w0,c.w1],false);
        const lab=c.open?('Após '+fmtBR(addDays(c.w0,-1))):('Evento '+fmtBR(c.cut));
        const tag=c.cur?'<em>em captação</em>':(c.open?'<em>próx. evento</em>':'');
        return `<button type="button" class="ev-chip${on?' on':''}${(c.cur||c.open)?' live':''}" data-w0="${c.w0}" data-w1="${c.w1}" title="captação ${fmtBR(c.w0)} → ${fmtBR(c.w1)}"><span class="ev-t">${lab}${tag}</span><span class="ev-s">${money0(ag.spend)} · ${intf(ag.leads)} leads · ${fmtBR(c.w0)}→${fmtBR(c.w1)}</span></button>`; }).join('');
      const note=act?('Mostrando só o ciclo '+(act.open?'<b>após o evento de '+fmtBR(addDays(act.w0,-1))+'</b>':'do <b>evento de '+fmtBR(act.cut)+'</b>')+' (captação <b>'+fmtBR(act.w0)+' → '+fmtBR(act.w1)+'</b>). O Club entra pelo evento de origem. Clique de novo para voltar a “Tudo”.')
        :'Clique num evento para filtrar a aba inteira pelo ciclo dele (do dia seguinte ao evento anterior até o dia do evento).';
      evHtml=`<div class="evrow" id="evrow"><span class="ev-lab">Eventos</span>${chips}<div class="ev-note">${note}</div></div>`;
    }
  }
  let trkHtml='';
  if(showTrk){
    const all=aggAllLeads(fn,rng,isTudo);
    trkHtml=`<div class="trackrow"><button type="button" id="btnTrack" class="chip${ST.onlyTracked?' active':''}">${ST.onlyTracked?'✓ ':''}Só leads rastreados</button><span class="muted">${ST.onlyTracked?('mostrando <b>'+intf(a.leads)+'</b> de '+intf(all)+' leads do período, só os ligados a uma campanha. O gasto total continua.'):(nf1.format(100*noCamp/(tl||1))+'% dos leads deste funil estão sem campanha. Clique para esconder os “sem rastreio”.')}</span></div>`;
  }

  const salesSec=hasSalesBlocks?`
    <h2 class="sec-title">Vendas &amp; Faturamento <small>planilha do comercial · ${cfg.isTotal?'todos os funis':(cfg.isAll?'Pop-up + Typeform':'funil inteiro')}</small></h2><div id="fSales"></div>
    <h2 class="sec-title">Ascensão · Real Club</h2><div id="fClub"></div>
    <h2 class="sec-title">ROAS final <small>ingressos + Club − R$ 20 mil por evento realizado</small></h2><div id="fFinal"></div>`:'';

  $('host').innerHTML=`
    <div class="fhead" style="--fam:var(${FAM_VAR[cfg.fam]})">
      <div class="fh-t">${famDot(cfg.fam)}${esc(cfg.product)} <span>· ${esc(cfg.kind)}</span></div>
      <div class="fh-s">${funnelNote(cfg)} Valores com imposto Meta ×${String(TAX).replace('.',',')} (13,85%).</div>
    </div>
    ${warns.map(w=>'<div class="warnbar">ⓘ '+w+'</div>').join('')}
    ${selBarHtml()}${evHtml}${trkHtml}
    <h2 class="sec-title">Funil de captação &amp; combinação diária</h2>
    <div class="grid funnel-grid">
      <div class="card"><div class="funnel" id="fFunnel"></div>
        <p class="note">Seta = variação contra o período anterior de mesma duração. <b>Conversão em vendas</b> = ingressos (comercial) ÷ leads do ${cfg.isTotal?'total':'funil inteiro'}${cfg.fam==='growth'||cfg.fam==='flow'?' (Typeform + Pop-up)':''}.</p></div>
      <div class="panel">
        <div class="panel-chart"><h3>Leads, investimento e CPL por dia</h3><p class="hint">Barras = leads · linha vermelha = investimento c/ imposto · linha clara = CPL (eixo próprio).</p><div class="chart-box"><canvas id="fCombo"></canvas></div></div>
        <div class="hfunnel-wrap"><h3>Do anúncio ao lead</h3><p class="hint">Quantas pessoas chegam em cada etapa e a taxa de passagem da etapa anterior.</p><div class="hfunnel" id="fHFunnel"></div></div>
      </div>
    </div>
    <div class="table-chart-pair"><div class="thead-title">Visão diária <span class="tt-hint">mais recente no topo · heatmap por coluna (custo em vermelho, volume e taxas em verde) · CPL colorido contra a mediana do período (verde ≤ 0,8× · amarelo ≤ 1,35× · vermelho acima)</span></div>
      <div class="tbl-wrap tbl-daily"><table class="dt" id="fDaily"></table></div><p class="note" id="fDailyNote" style="padding:0 15px 12px"></p></div>
    ${salesSec}${sel&&(cfg.isAll||cfg.standalone)?'<div class="empty-card" style="margin-top:16px">Os blocos do comercial (<b>Vendas &amp; Faturamento</b>, <b>Real Club</b> e <b>ROAS final</b>) não são separados por campanha, então ficam ocultos enquanto há filtro de campanha, conjunto ou anúncio. As vendas dos itens selecionados aparecem em <b>Quem está vendendo</b>.</div>':''}
    <h2 class="sec-title">Perfil dos leads <small>base completa do funil, sem filtro de data</small></h2><div id="fDist"></div>
    <h2 class="sec-title">Insights · escalar, pausar e revisar</h2><div class="ins-grid" id="fIns"></div>
    <h2 class="sec-title">Quem está vendendo <small>compradores da aba Vendas (Eduzz) cruzados com os leads</small></h2><div id="fXs"></div>
    <h2 class="sec-title">Otimização · Campanha › Conjunto › Anúncio</h2>
    <div class="table-chart-pair"><div class="thead-title">Árvore de otimização <span class="tt-hint"><b>clique numa linha para filtrar a aba inteira</b> (Ctrl/⌘ = vários; clique de novo para limpar) · a seta ▶ abre os conjuntos e anúncios · clique no cabeçalho para ordenar</span></div>
      <div class="tree-legend" id="fTreeLeg"></div><div class="tbl-wrap tbl-tree"><table class="dt tree" id="fTree"></table></div></div>`;

  renderSteps(cfg,a,p,sInfo,prodLeads);
  renderCombo(cfg,days);
  renderDaily(fn,rng,days,cfg,sel);
  renderHF(a,sInfo);
  if(hasSalesBlocks){ renderSales(cfg,rng,isTudo); renderClub(cfg,rng,isTudo); renderFinal(cfg,rng,isTudo); }
  renderDist(cfg,fn);
  renderInsights(cfg,fn,rng,isTudo);
  renderXSales(cfg,fn,rng,isTudo);
  renderTree(cfg,base,rng,isTudo);
  bindSelBar();

  const bt=$('btnTrack'); if(bt) bt.addEventListener('click',()=>{ ST.onlyTracked=!ST.onlyTracked; renderPage(); });
  const er=$('evrow'); if(er) er.addEventListener('click',e=>{
    const b=e.target.closest('.ev-chip'); if(!b) return;
    const w0=b.dataset.w0, w1=b.dataset.w1;
    if(ST.period==='custom'&&ST.custom&&ST.custom[0]===w0&&ST.custom[1]===w1&&ST.evPicked){ ST.period='tudo'; ST.custom=null; ST.evPicked=false; }
    else { ST.custom=[w0,w1]; ST.period='custom'; ST.evPicked=true; ST.evKey=cfg.salesKey; }
    syncPeriodLabel(); renderPage(); });
}

/* ---- barra de filtro (campanha / conjunto / anúncio) ---- */
function selBarHtml(){
  if(!selActive()) return '';
  const chip=(lv,k)=>{ const p=k.split(SEP), lab={c:'Campanha',s:'Conjunto',a:'Anúncio'}[lv];
    return `<span class="fchip" title="${esc(p.map(prettyName).join(' › '))}"><em>${lab}</em> ${esc(short(prettyName(p[p.length-1]),60))}<button type="button" data-lv="${lv}" data-k="${encodeURIComponent(k)}" title="remover">✕</button></span>`; };
  const chips=[].concat([...ST.sel.c].map(k=>chip('c',k)),[...ST.sel.s].map(k=>chip('s',k)),[...ST.sel.a].map(k=>chip('a',k))).join('');
  return `<div class="filter-bar" id="selBar"><span class="fb-t">Filtrando a aba por:</span>${chips}<button type="button" class="btn" id="selClear" style="padding:4px 10px;margin-left:auto">Limpar filtro</button></div>`;
}
function bindSelBar(){
  const b=$('selBar'); if(!b) return;
  b.querySelectorAll('.fchip button').forEach(x=>x.addEventListener('click',()=>{ ST.sel[x.dataset.lv].delete(decodeURIComponent(x.dataset.k)); renderPage(); }));
  const c=$('selClear'); if(c) c.addEventListener('click',()=>{ selClear(); renderPage(); });
}

/* ---- 1+2: cartões do funil (vertical) ---- */
function renderSteps(cfg,a,p,s,prodLeads){
  const cpl=dv(a.spend,a.leads), pcpl=dv(p.spend,p.leads);
  const conv=dv(s.ing,prodLeads), cpv=dv(a.spend,s.ing);
  const step=(label,val,secs,color,dl,hi)=>`<div class="step${hi?' hi':''}" style="--sc:var(${color})"><div class="step-main"><div class="m-label">${label}</div><div class="m-val">${val}</div>${dl?`<div class="m-delta">${dl}</div>`:''}</div><div class="secs">${secs.map(x=>`<div><span class="s-label">${x[0]}</span><span class="s-val${x[2]?' s-pill '+x[2]:''}">${x[1]}</span></div>`).join('')}</div></div>`;
  $('fFunnel').innerHTML=
    step('Investimento c/ imposto',money(a.spend),[['Gerenciador (s/ imposto)',money0(a.spendRaw)],['Imposto','+13,85%']],'--heat-gasto',delta(a.spend,p.spend,false,true),true)+
    step('Impressões',intf(a.impr),[['CPM',money(dv(a.spend,a.impr)*1000)]],'--c6',delta(a.impr,p.impr))+
    step('Cliques no link',intf(a.clicks),[['CPC',money(dv(a.spend,a.clicks))],['CTR',pctr(dv(a.clicks,a.impr))]],'--c1',delta(a.clicks,p.clicks))+
    step('Visualizações da página',intf(a.lpv),[['Custo/visualização',money(dv(a.spend,a.lpv))],['Connect rate',pctr(dv(a.lpv,a.clicks))]],'--c4',delta(a.lpv,p.lpv))+
    step('Leads',intf(a.leads),[['CPL',money(cpl),'cac'],['Conv. da página',pctr(dv(a.leads,a.lpv))],['CPL s/ imposto',money(dv(a.spendRaw,a.leads))]],'--heat-fat',delta(a.leads,p.leads)+(ok(pcpl)&&pcpl>0?' <span class="dl-sub">CPL '+delta(cpl,pcpl,true)+'</span>':''))+
    step(s.crossed?'Conversão em vendas (cruzadas)':'Conversão em vendas',pct2r(conv),[['Ingressos',intf(s.ing)],['Custo por venda',s.ing?money0(cpv):'—','roas']],'--tier-funil','');
}
function renderHF(a,s){
  const steps=[['Impressões',a.impr,null,'quem viu o anúncio'],['Cliques',a.clicks,['CTR',dv(a.clicks,a.impr),'clica','clicam']],
    ['Visualizações',a.lpv,['Connect',dv(a.lpv,a.clicks),'abre a página','abrem a página']],['Leads',a.leads,['Conv. pág.',dv(a.leads,a.lpv),'vira lead','viram lead']]];
  const n=steps.length, H=150, hMax=150, hMin=92, hs=steps.map((_,i)=>hMax-(hMax-hMin)*i/(n-1));
  const phrase=(r,one,many)=>{ if(!ok(r)||r<=0) return 'ninguém ainda'; if(r>1.05) return 'mais que a etapa anterior'; if(r>=0.95) return 'quase todos '+many; if(r>=0.5) return Math.round(r*10)+' a cada 10 '+many; return '1 a cada '+nf0.format(Math.round(1/r))+' '+one; };
  const shape='<div class="hf-shape">'+steps.map((st,i)=>{ const hl=hs[i], hr=i<n-1?hs[i+1]:hs[i]-8, tl=(H-hl)/2, tr=(H-hr)/2, r=st[2];
    const rate=r?`<div class="hf-in-rate"><span class="hf-in-lbl">${r[0]}</span><span class="hf-in-val">${pctr(r[1])}</span></div>`:`<div class="hf-in-rate"><span class="hf-in-lbl">CPM</span><span class="hf-in-val">${money(dv(a.spend,a.impr)*1000)}</span></div>`;
    return `<div class="hf-seg" style="background:var(--hf${i+1});clip-path:polygon(0 ${tl}px,100% ${tr}px,100% ${H-tr}px,0 ${H-tl}px)"><div class="hf-num">${intf(st[1])}</div>${rate}</div>`; }).join('')+'</div>';
  const names='<div class="hf-names">'+steps.map(st=>`<div><div class="hf-name">${st[0]}</div><div class="hf-phrase">${st[2]?phrase(st[2][1],st[2][2],st[2][3]):st[3]}</div></div>`).join('')+'</div>';
  $('fHFunnel').innerHTML=shape+names;
}
function renderCombo(cfg,days){
  const col=famColor(cfg), mut=cmuted(), gr=cgrid();
  mkChart('fCombo',{data:{labels:days.map(d=>fmtBR(d.date)),datasets:[
      {type:'bar',label:'Leads',data:days.map(d=>d.ld||0),backgroundColor:rgba(col,.75),yAxisID:'y',borderRadius:2,order:4},
      {type:'line',label:'Investimento',data:days.map(d=>+(d.sp||0).toFixed(2)),borderColor:cvar('--chart-gasto'),backgroundColor:cvar('--chart-gasto'),yAxisID:'y1',borderWidth:2,pointRadius:days.length>60?0:2,tension:.25,order:2},
      {type:'line',label:'CPL',data:days.map(d=>d.ld>0&&d.sp>0?+(d.sp/d.ld).toFixed(2):null),borderColor:cink(),backgroundColor:cink(),yAxisID:'y2',borderWidth:2,pointRadius:days.length>60?0:2,spanGaps:true,tension:.25,order:0}]},
    options:baseOpts({plugins:{legend:legendOpts(),tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.dataset.yAxisID==='y'?intf(c.raw):money(c.raw))}}},
      scales:{x:{ticks:Object.assign(tick(),{maxRotation:0,autoSkip:true,autoSkipPadding:10}),grid:{display:false}},
        y:{position:'left',beginAtZero:true,ticks:Object.assign(tick(),{precision:0}),grid:{color:gr},title:{display:true,text:'Leads',color:mut,font:{size:10}}},
        y1:{position:'right',beginAtZero:true,ticks:Object.assign(tick(),{callback:v=>money0(v)}),grid:{display:false},title:{display:true,text:'Investimento',color:mut,font:{size:10}}},
        y2:{position:'right',beginAtZero:true,ticks:Object.assign(tick(),{callback:v=>'R$'+nf0.format(v)}),grid:{display:false},title:{display:true,text:'CPL',color:mut,font:{size:10}}}}})});
}
/* ---- 9: visão diária ---- */
function renderDaily(fn,rng,days,cfg,sel){
  // vendas do dia: comercial (oficial) nas abas de funil inteiro; nas abas por formulário ou com filtro de campanha = vendas cruzadas (aba Vendas)
  // Vendas = planilha do comercial (total do funil, oficial) · Vendas cruz. = compradores da aba Vendas ligados aos leads desta aba/filtro
  const useCom=(cfg.isAll||cfg.standalone)&&!sel, SC={}, SX={};
  if(cfg.salesKey) salesRows(cfg.salesKey).forEach(r=>{ const x=SC[r.d]||(SC[r.d]={v:0,f:0}); x.v+=r.ingressos||0; x.f+=r.fat||0; });
  fn._grain.forEach(r=>{ if(!r.vd&&!r.fv) return; const x=SX[r.date]||(SX[r.date]={v:0,f:0}); x.v+=r.vd||0; x.f+=r.fv||0; });
  const SV=useCom?SC:SX;
  const rows=days.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>{ const sp=r.sp||0, im=r.im||0, ck=r.ck||0, lp=r.lp||0, ld=r.ld||0, sv=SV[r.date]||{v:0,f:0}, sc=SC[r.date]||{v:0,f:0}, sx=SX[r.date]||{v:0,f:0};
    return {date:r.date,sp,im,ck,lp,ld,cpm:im>0?sp/im*1000:null,ctr:im>0?ck/im:null,cpc:ck>0?sp/ck:null,cr:ck>0?lp/ck:null,cpv:lp>0?sp/lp:null,conv:lp>0?ld/lp:null,cpl:ld>0&&sp>0?sp/ld:null,
      vd:sc.v,fv:sc.f,vx:sx.v,fx:sx.f,rf:sv.f,roas:sp>0&&sv.f>0?sv.f/sp:(sv.f>0?null:0),cpa:sv.v>0&&sp>0?sp/sv.v:null,cvv:ld>0?sv.v/ld:null}; });
  const med=median(rows.map(r=>r.cpl));
  // heatmap por coluna: custo em vermelho, volume/taxa em verde
  const COLS=[['date','Data','dim',96],['wd','Dia','dim',52],['sp','Investimento','brl',118,'--heat-gasto'],['im','Impressões','int',104,'--heat-fat'],['cpm','CPM','brl',88,'--heat-gasto'],
    ['ck','Cliques','int',82,'--heat-fat'],['ctr','CTR','pct',70,'--heat-fat'],['cpc','CPC','brl',80,'--heat-gasto'],['lp','Visualizações','int',104,'--heat-fat'],['cr','Connect rate','pct',110,'--heat-fat'],
    ['cpv','Custo/visualiz.','brl',124,'--heat-gasto'],['ld','Leads','int',72,'--heat-fat'],['conv','Conv. página','pct',110,'--heat-fat'],['cpl','CPL','cpl',104],
    ['vd','Vendas','int',84,'--heat-fat'],['fv','Faturamento','brl0',116,'--heat-fat'],['vx','Vendas cruz.','int',100,'--heat-fat'],['fx','Fat. cruzado','brl0',116,'--heat-fat'],['roas','ROAS','roas',84],['cpa','Custo/venda','brl0',104,'--heat-gasto'],['cvv','Lead→venda','pct',96,'--heat-fat']];
  const ext={}; COLS.forEach(c=>{ if(c[4]){ const vs=rows.map(r=>r[c[0]]).filter(v=>v!=null&&isFinite(v)); ext[c[0]]=vs.length?[Math.min(...vs),Math.max(...vs)]:null; } });
  const fmt=(t,v)=>v==null||!isFinite(v)?'—':(t==='brl'?money(v):t==='brl0'?money0(v):t==='int'?intf(v):t==='pct'?pct2r(v):v);
  const cell=(c,r)=>{ const k=c[0], v=r[k];
    if(k==='date') return `<td class="dim">${brdate(r.date)}</td>`; if(k==='wd') return `<td class="dim">${weekday(r.date)}</td>`;
    if(k==='cpl') return `<td>${v!=null?cplPill(v,med):'—'}</td>`;
    if(k==='roas') return `<td>${r.rf>0?(r.sp>0?roasPill(v):'<span class="vpill cp-g">s/ gasto</span>'):'—'}</td>`;
    const e=ext[k], st=e&&v!=null&&e[1]>e[0]?heatBg(c[4],(v-e[0])/(e[1]-e[0])):'';
    return `<td style="${st}">${fmt(c[2],v)}</td>`; };
  const tw=COLS.reduce((s,c)=>s+c[3],0);
  const head='<colgroup>'+COLS.map(c=>`<col style="width:${c[3]}px">`).join('')+'</colgroup><thead><tr>'+COLS.map(c=>`<th class="${c[2]==='dim'?'dim':''}">${c[1]}</th>`).join('')+'</tr></thead>';
  const body=rows.length?rows.map(r=>'<tr>'+COLS.map(c=>cell(c,r)).join('')+'</tr>').join(''):`<tr><td class="dim" colspan="${COLS.length}" style="color:var(--muted)">Sem dados datados no período.</td></tr>`;
  const a=aggFunnel(fn,rng,false), T={sp:a.spend,im:a.impr,ck:a.clicks,lp:a.lpv,ld:a.leads};
  const TC=rows.reduce((o,r)=>{ o.v+=r.vd; o.f+=r.fv; o.xv+=r.vx; o.xf+=r.fx; return o; },{v:0,f:0,xv:0,xf:0});
  const TV=useCom?{v:TC.v,f:TC.f}:{v:TC.xv,f:TC.xf};
  const tot={vd:TC.v,fv:TC.f,vx:TC.xv,fx:TC.xf,roas:T.sp>0?TV.f/T.sp:null,cpa:TV.v>0?T.sp/TV.v:null,cvv:T.ld>0?TV.v/T.ld:null,sp:T.sp,im:T.im,ck:T.ck,lp:T.lp,ld:T.ld,cpm:T.im>0?T.sp/T.im*1000:null,ctr:T.im>0?T.ck/T.im:null,cpc:T.ck>0?T.sp/T.ck:null,cr:T.ck>0?T.lp/T.ck:null,cpv:T.lp>0?T.sp/T.lp:null,conv:T.lp>0?T.ld/T.lp:null,cpl:T.ld>0?T.sp/T.ld:null};
  const foot='<tfoot><tr>'+COLS.map(c=>{ const k=c[0]; if(k==='date') return '<td class="dim">Total</td>'; if(k==='wd') return '<td></td>'; return `<td>${k==='cpl'?(tot.cpl!=null?money(tot.cpl):'—'):(k==='roas'?(tot.roas!=null?roasf(tot.roas):'—'):fmt(c[2],tot[k]))}</td>`; }).join('')+'</tr></tfoot>';
  const nt=$('fDailyNote'); if(nt) nt.innerHTML='<b>Vendas</b> = ingressos da planilha do comercial, número oficial do funil inteiro'+(useCom?'':' (o comercial não separa por formulário nem por campanha, então aqui aparece o total do funil)')+' · <b>Vendas cruz.</b> = compradores da aba Vendas (Eduzz) ligados aos leads '+(sel?'dos itens filtrados':(useCom?'deste funil':'deste formulário'))+', na data da compra · ROAS, custo/venda e lead→venda usam '+(useCom?'Vendas':'Vendas cruz.')+' ÷ o investimento '+(useCom?'do dia':'desta aba');
  const t=$('fDaily'); t.innerHTML=head+'<tbody>'+body+'</tbody>'+foot; t.style.width=tw+'px'; t.style.minWidth='100%';
}

/* ---- 3: vendas & faturamento (comercial) ---- */
const mcard=(l,v,s,cls)=>`<div class="mcard ${cls||''}"><div class="ml">${l}</div><div class="mv">${v}</div><div class="ms">${s||''}</div></div>`;
function renderSales(cfg,rng,isTudo){
  let all=salesRows(cfg.salesKey); let last=-1; all.forEach((r,i)=>{ if((r.fat||0)>0||(r.ingressos||0)>0||(r.qInvest||0)>0) last=i; }); all=all.slice(0,last+1);
  const rows=isTudo?all:all.filter(r=>inRange(r.d,rng));
  let fat=0,ing=0,inv=0; rows.forEach(r=>{ fat+=r.fat||0; ing+=r.ingressos||0; inv+=r.qInvest||0; });
  const roas=dv(fat,inv), lucro=fat-inv;
  let html=`<div class="macro-row r6">
    ${mcard('Faturamento',money0(fat),'ingressos vendidos no período','t-gold')}
    ${mcard('Ingressos',intf(ing),'ticket médio <b>'+(ing?money(dv(fat,ing)):'—')+'</b>')}
    ${mcard('ROAS',roasPill(roas,true),'faturamento ÷ investimento')}
    ${mcard('Investimento',money0(inv),'só dias cobertos pelo comercial')}
    ${mcard('Custo por venda',ing?money0(dv(inv,ing)):'—','investimento ÷ ingressos')}
    ${mcard('Lucro',money0(lucro),lucro>=0?'faturamento − investimento':'no prejuízo',lucro>=0?'t-pos':'t-neg')}</div>`;
  if(fat>0||ing>0){
    const dr=rows.filter(r=>(r.fat||0)>0||(r.ingressos||0)>0).sort((a,b)=>b.d.localeCompare(a.d));
    const maxF=Math.max(1,...dr.map(r=>r.fat||0));
    const trs=dr.map(r=>{ const rz=dv(r.fat,r.qInvest); return `<tr><td class="dim">${brdate(r.d)}</td><td style="${heatBg('--heat-fat',(r.fat||0)/maxF)}">${money0(r.fat)}</td><td>${intf(r.ingressos)}</td><td>${money0(r.qInvest)}</td><td>${r.qInvest>0?roasPill(rz):'—'}</td><td>${r.ingressos?money(dv(r.fat,r.ingressos)):'—'}</td></tr>`; }).join('')
      ||'<tr><td class="dim" colspan="6" style="color:var(--muted)">Sem vendas no período.</td></tr>';
    html+=`<div class="grid two-eq" style="margin-top:14px">
      <div class="card"><h3>Faturamento × ROAS por dia</h3><p class="hint">Barras = faturamento de ingressos · linha = ROAS do dia · tracejada = break-even (1×).</p><div class="chart-box"><canvas id="fSalesCh"></canvas></div></div>
      <div class="card nopad"><div class="thead-title">Vendas dia a dia <span class="tt-hint">mais recente no topo</span></div><div class="tbl-wrap" style="max-height:290px"><table class="dt" style="width:100%"><thead><tr><th class="dim">Data</th><th>Faturamento</th><th>Ingressos</th><th>Invest.</th><th>ROAS</th><th>Ticket</th></tr></thead><tbody>${trs}</tbody>
      <tfoot><tr><td class="dim">Total</td><td>${money0(fat)}</td><td>${intf(ing)}</td><td>${money0(inv)}</td><td>${roasf(roas)}</td><td>${ing?money(dv(fat,ing)):'—'}</td></tr></tfoot></table></div></div></div>`;
  } else html+='<div class="empty-card">Nenhuma venda registrada ainda neste funil/período (o comercial preenche faturamento e ingressos por dia na planilha).</div>';
  $('fSales').innerHTML=html;
  if(fat>0||ing>0){
    const cr=rows.slice().sort((a,b)=>a.d.localeCompare(b.d));
    const col=cvar('--f-gold')||'#E0B04A';
    mkChart('fSalesCh',{data:{labels:cr.map(r=>fmtBR(r.d)),datasets:[
        {type:'bar',label:'Faturamento',data:cr.map(r=>+(r.fat||0).toFixed(2)),backgroundColor:rgba(col,.7),yAxisID:'y',borderRadius:2,order:3},
        {type:'line',label:'ROAS',data:cr.map(r=>r.qInvest>0?+dv(r.fat,r.qInvest).toFixed(3):null),borderColor:cvar('--chart-vendas'),backgroundColor:cvar('--chart-vendas'),yAxisID:'y1',borderWidth:2,pointRadius:cr.length>60?0:2,spanGaps:true,tension:.25,order:1},
        {type:'line',label:'Break-even 1×',data:cr.map(()=>1),borderColor:rgba(cvar('--good')||'#22C55E',.7),borderDash:[5,4],borderWidth:1.5,pointRadius:0,yAxisID:'y1',order:0}]},
      options:baseOpts({plugins:{legend:legendOpts(),tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.dataset.yAxisID==='y'?money0(c.raw):roasf(c.raw))}}},
        scales:{x:{ticks:Object.assign(tick(),{maxRotation:0,autoSkip:true,autoSkipPadding:10}),grid:{display:false}},
          y:{beginAtZero:true,ticks:Object.assign(tick(),{callback:v=>'R$'+(Math.abs(v)>=10000?nf0:nf1).format(v/1000)+'k'}),grid:{color:cgrid()}},
          y1:{position:'right',beginAtZero:true,ticks:Object.assign(tick(),{callback:v=>nf1.format(v)+'×'}),grid:{display:false}}}})});
  }
}
/* ---- 4: Real Club ---- */
function renderClub(cfg,rng,isTudo){
  const ca=clubAgg(cfg.salesKey,rng,isTudo), invest=investOf(cfg.salesKey,rng,isTudo);
  const roas=dv(ca.fat,invest), sI=salesAgg(cfg.salesKey,rng,isTudo), roasAll=dv((sI.fat||0)+ca.fat,invest);
  if(ca.fat<=0){ $('fClub').innerHTML='<div class="empty-card">Nenhuma venda de Real Club neste '+(cfg.isTotal?'período':'funil/período')+' ainda.</div>'; return; }
  let html=`<div class="macro-row">
    ${mcard('Faturamento Club',money0(ca.fat),'ascensão · '+(cfg.isTotal?'todos os funis':esc(cfg.product)),'t-gold')}
    ${mcard('Vendas Club',intf(ca.n),'ticket médio <b>'+(ca.n?money(dv(ca.fat,ca.n)):'—')+'</b>')}
    ${mcard('ROAS Club',roasPill(roas,true),'faturamento Club ÷ investimento')}
    ${mcard('ROAS ingressos + Club',roasPill(roasAll,true),'retorno total do investimento')}</div>`;
  let trs='', head='', foot='';
  if(cfg.isTotal){
    const bf={}; clubRows('__all__').forEach(r=>{ if(!clubInPeriod(r,rng,isTudo)) return; const x=bf[r.f]||(bf[r.f]={f:r.f,fat:0,n:0}); x.fat+=r.fat||0; x.n+=r.n||0; });
    trs=Object.keys(bf).map(k=>bf[k]).sort((a,b)=>b.fat-a.fat).map(x=>{ const rz=dv(x.fat,investOf(x.f,rng,isTudo)); return `<tr><td class="dim">${famDot(x.f)}${esc(FUNNEL_LABEL[x.f]||x.f)}</td><td>${intf(x.n)}</td><td>${money0(x.fat)}</td><td>${roasPill(rz)}</td></tr>`; }).join('');
    head='<th class="dim">Funil</th><th>Vendas</th><th>Faturamento</th><th>ROAS Club</th>';
    foot=`<tfoot><tr><td class="dim">Total</td><td>${intf(ca.n)}</td><td>${money0(ca.fat)}</td><td>${roasf(roas)}</td></tr></tfoot>`;
  } else {
    const be={}; clubRows(cfg.salesKey).forEach(r=>{ if(!clubInPeriod(r,rng,isTudo)) return; const x=be[r.ev]||(be[r.ev]={ev:r.ev,fat:0,n:0}); x.fat+=r.fat||0; x.n+=r.n||0; });
    trs=Object.keys(be).map(k=>be[k]).sort((a,b)=>b.fat-a.fat).map(x=>`<tr><td class="dim">${esc(x.ev||'(sem evento)')}</td><td>${intf(x.n)}</td><td>${money0(x.fat)}</td><td>${pctr(dv(x.fat,ca.fat))}</td></tr>`).join('');
    head='<th class="dim">Evento de origem</th><th>Vendas</th><th>Faturamento</th><th>% do funil</th>';
  }
  html+=`<div class="table-chart-pair"><div class="thead-title">${cfg.isTotal?'Club por funil':'Club por evento de origem'} <span class="tt-hint">fonte: aba “Vendas - Real Club” do comercial · valor pago</span></div><div class="tbl-wrap" style="max-height:300px"><table class="dt" style="width:100%"><thead><tr>${head}</tr></thead><tbody>${trs}</tbody>${foot}</table></div></div>`;
  $('fClub').innerHTML=html;
}
/* ---- 5: ROAS final ---- */
function renderFinal(cfg,rng,isTudo){
  const isAll=cfg.salesKey==='__all__';
  const parts=(isAll?FUNNEL_KEYS.map(k=>finalCalc(k,rng,isTudo)):[finalCalc(cfg.salesKey,rng,isTudo)]).filter(Boolean);
  const T={ing:0,club:0,inv:0,fixo:0,nev:0}; parts.forEach(p=>{ T.ing+=p.ing; T.club+=p.club; T.inv+=p.inv; T.fixo+=p.fixo; T.nev+=p.evs.length; });
  const fat=T.ing+T.club, liq=fat-T.fixo, roasB=dv(fat,T.inv), roasF=T.inv>0?liq/T.inv:0, lucro=liq-T.inv;
  const hasFut=parts.some(p=>(p.fut||[]).length>0);
  if(!parts.length||(fat<=0&&T.nev===0&&!hasFut)){ $('fFinal').innerHTML='<div class="empty-card">Sem faturamento (ingressos/Club) nem evento no período.</div>'; return; }
  const janela=parts.length===1?(fmtBR(parts[0].w[0])+' → '+fmtBR(parts[0].w[1])):(isTudo?'janela própria de cada funil':fmtBR(rng[0])+' → '+fmtBR(rng[1]));
  let html=`<div class="macro-row r6">
    ${mcard('Faturamento total',money0(fat),'ingressos <b>'+money0(T.ing)+'</b> + Club <b>'+money0(T.club)+'</b>','t-gold')}
    ${mcard('(−) Custos fixos',money0(T.fixo),intf(T.nev)+' evento'+(T.nev===1?'':'s')+' × '+money0(FIXED_EVENT_COST),'t-neg')}
    ${mcard('Investimento em tráfego',money0(T.inv),'c/ imposto · '+janela)}
    ${mcard('ROAS bruto',roasPill(roasB,true),'(ingressos + Club) ÷ investimento')}
    ${mcard('ROAS final',roasPill(roasF,true),'(ingressos + Club − custos fixos) ÷ investimento','t-hl')}
    ${mcard('Lucro final',money0(lucro),'faturamento − custos fixos − tráfego',lucro>=0?'t-pos':'t-neg')}</div>`;
  const pre=p=>isAll?esc(FUNNEL_LABEL[p.sk]||p.sk)+' · ':'';
  const chips=[]; let anyEdz=false;
  parts.forEach(p=>p.evs.forEach(e=>{ const z=e.src==='eduzz'; if(z) anyEdz=true; chips.push(`<span class="fe-chip${z?' edz':''}"${z?' title="sem DATA EVENTO no comercial para este evento: data tirada do nome do produto (Eduzz)"':''}>${pre(p)}${evLabel(e)}${z?'*':''}</span>`); }));
  parts.forEach(p=>(p.fut||[]).forEach(e=>chips.push(`<span class="fe-chip fut" title="evento ainda não aconteceu: o custo fixo entra quando ele for realizado">${pre(p)}${evLabel(e)} · a realizar</span>`)));
  html+=`<div class="fe-list"><span class="fe-lab">Eventos no custo fixo:</span>${chips.length?chips.join(''):'<span class="muted">nenhum evento no período</span>'}${anyEdz?'<span class="muted">* sem “DATA EVENTO” no comercial → data do nome do produto na aba Vendas</span>':''}</div>`;
  if(isAll){
    const trs=parts.map(p=>{ const f=p.ing+p.club, rf=p.inv>0?(f-p.fixo)/p.inv:0, lc=f-p.fixo-p.inv;
      return `<tr><td class="dim">${famDot(p.sk)}${esc(FUNNEL_LABEL[p.sk])}</td><td>${intf(p.evs.length)}</td><td>${money0(f)}</td><td class="neg">${money0(p.fixo)}</td><td>${money0(p.inv)}</td><td>${roasPill(rf)}</td><td class="${lc>=0?'pos':'neg'}">${money0(lc)}</td></tr>`; }).join('');
    html+=`<div class="table-chart-pair"><div class="thead-title">ROAS final por funil ${isTudo?'<span class="tt-hint">em “Tudo”, cada funil na sua janela: do ciclo do 1º evento com venda até hoje</span>':''}</div><div class="tbl-wrap"><table class="dt" style="width:100%"><thead><tr><th class="dim">Funil</th><th>Eventos</th><th>Faturamento</th><th>Custo fixo</th><th>Investimento</th><th>ROAS final</th><th>Lucro final</th></tr></thead><tbody>${trs}</tbody>
      <tfoot><tr><td class="dim">Total</td><td>${intf(T.nev)}</td><td>${money0(fat)}</td><td>${money0(T.fixo)}</td><td>${money0(T.inv)}</td><td>${roasf(roasF)}</td><td>${money0(lucro)}</td></tr></tfoot></table></div></div>`;
  }
  $('fFinal').innerHTML=html;
}
/* ---- 7: perfil dos leads ---- */
function distCard(title,list,col,limit){
  list=arr(list).filter(x=>x&&x.label!=null&&String(x.label)!=='undefined'&&(x.count||0)>0); if(!list.length) return '';
  const tot=list.reduce((s,x)=>s+(x.count||0),0)||1, max=Math.max(1,...list.map(x=>x.count||0));
  return `<div class="card"><h3>${title}</h3><p class="hint">${intf(tot)} respostas</p><div class="hbars">`+list.slice(0,limit||7).map(x=>
    `<div class="hb"><div class="hb-top"><span class="hb-l" title="${esc(x.label)}">${esc(x.label)}</span><span class="hb-n">${intf(x.count)} · ${nf1.format(x.count/tot*100)}%</span></div><div class="hb-track"><i style="width:${Math.max(2,x.count/max*100).toFixed(1)}%;background:${col}"></i></div></div>`).join('')+'</div></div>';
}
function renderDist(cfg,fn){
  const col=famColor(cfg);
  let h=distCard('Capital disponível para investir',fn.capDist,cvar('--f-gold')||col,8)+distCard('Experiência no mercado imobiliário',fn.expDist,col,8);
  if(cfg.hasDisp&&arr(fn.dispDist).length) h+=distCard('Disposto a investir R$ 1.000–3.000 em treinamento',fn.dispDist,cvar('--c6')||col,6);
  $('fDist').innerHTML=h?`<div class="grid ${cfg.hasDisp&&arr(fn.dispDist).length?'three-eq':'two-eq'}">${h}</div>`:'<div class="empty-card">Sem respostas de formulário neste funil.</div>';
}
/* ---- 8: insights ---- */
function aggBySales(rows,keyf){ const m={}; rows.forEach(r=>{ const k=keyf(r); if(k==null) return;
  const n=m[k]||(m[k]={key:k,spend:0,leads:0,vd:0,fv:0,vc:0,fc:0}); n.spend+=r.spend||0; n.leads+=r.leads||0; n.vd+=r.vd||0; n.fv+=r.fv||0; n.vc+=r.vc||0; n.fc+=r.fc||0; });
  return Object.keys(m).map(k=>m[k]); }
const insCard=(kind,tag,title,desc)=>`<div class="ins ${kind}"><div class="ins-h"><span class="ins-tag">${tag}</span></div><div class="ins-t">${title}</div><div class="ins-d">${desc}</div></div>`;
function renderInsights(cfg,fn,rng,isTudo){
  const rows=fn._grain.filter(r=>isTudo||inRange(r.date,rng));
  const a=aggFunnel(fn,rng,isTudo), accCpl=dv(a.spend,a.leads), out=[];
  const camps=aggBySales(rows,r=>r.campaign===SR?null:r.campaign).filter(n=>n.spend>0);
  const med=median(camps.filter(n=>n.leads>0).map(n=>dv(n.spend,n.leads)))||accCpl;
  const cplz=n=>dv(n.spend,n.leads), nm=n=>esc(short(n.key,64));
  camps.filter(n=>n.leads>=20&&cplz(n)<=med*0.8).sort((x,y)=>cplz(x)-cplz(y)).slice(0,2).forEach(n=>out.push(insCard('go','Escalar',nm(n),
    'CPL <b>'+money(cplz(n))+'</b> ('+pctv((1-cplz(n)/med)*100)+' abaixo da mediana) · <b>'+intf(n.leads)+'</b> leads · gasto '+money0(n.spend)+'. Tem espaço para aumentar orçamento.')));
  camps.filter(n=>n.leads===0&&n.spend>=a.spend*0.01).sort((x,y)=>y.spend-x.spend).slice(0,2).forEach(n=>out.push(insCard('bad','Pausar',nm(n),
    'Gastou <b>'+money0(n.spend)+'</b> e <b>não gerou lead</b> no período. Candidata a pausa.')));
  camps.filter(n=>n.leads>=10&&cplz(n)>=med*1.35).sort((x,y)=>cplz(y)-cplz(x)).slice(0,2).forEach(n=>out.push(insCard('warn','Revisar',nm(n),
    'CPL <b>'+money(cplz(n))+'</b> ('+pctv((cplz(n)/med-1)*100)+' acima da mediana) · '+intf(n.leads)+' leads · gasto '+money0(n.spend)+'. Reveja criativo e público.')));
  camps.filter(n=>n.vd>0).sort((x,y)=>(y.vd-x.vd)||(y.fv-x.fv)).slice(0,1).forEach(n=>out.push(insCard('gold','Mais vende',nm(n),
    '<b>'+intf(n.vd)+'</b> ingresso'+(n.vd>1?'s':'')+' vendido'+(n.vd>1?'s':'')+' · '+money0(n.fv)+(n.spend>0?' · ROAS <b>'+roasf(dv(n.fv,n.spend))+'</b>':' · sem gasto no período')+(n.fc>0?' · + '+money0(n.fc)+' em Club':'')+' · gasto '+money0(n.spend)+'. Prioridade para escalar.')));
  out.push(insCard('info','Panorama do período','CPL médio '+money(accCpl),'<b>'+intf(a.leads)+'</b> leads · investimento <b>'+money0(a.spend)+'</b> c/ imposto · mediana de CPL das campanhas <b>'+money(med)+'</b>.'));
  $('fIns').innerHTML=out.join('');
}
/* ---- 10: quem está vendendo ---- */
function xsCoverage(sk,rng,isTudo){ const keys=sk==='__all__'?FUNNEL_KEYS:[sk], t={n:0,f:0,mn:0,mf:0,tn:0,tf:0,an:0};
  arr(D.salesX).forEach(r=>{ if(keys.indexOf(r.p)<0) return; if(!isTudo&&!inRange(r.d,rng)) return; ['n','f','mn','mf','tn','tf','an'].forEach(k=>{ t[k]+=+r[k]||0; }); });
  return t; }
function roasCell(f,sp){ if(!(f>0)) return '<td>—</td>'; if(!(sp>0)) return '<td><span class="vpill cp-g" title="venda sem gasto no período">s/ gasto</span></td>'; return '<td>'+roasPill(dv(f,sp))+'</td>'; }
function renderXSales(cfg,fn,rng,isTudo){
  const host=$('fXs');
  if(!arr(D.salesX).length){ host.innerHTML='<div class="empty-card">O cruzamento de vendas aparece no próximo refresh.</div>'; return; }
  const rows=fn._grain.filter(r=>isTudo||inRange(r.date,rng));
  const spend=aggFunnel(fn,rng,isTudo).spend, t={vd:0,fv:0,vc:0,fc:0,vdU:0};
  rows.forEach(r=>{ t.vd+=r.vd; t.fv+=r.fv; t.vc+=r.vc; t.fc+=r.fc; if(r.campaign===SR) t.vdU+=r.vd; });
  const cov=xsCoverage(cfg.salesKey,rng,isTudo), prodLbl=cfg.isTotal?'todos os produtos':esc(cfg.product), part=!(cfg.isAll||cfg.standalone);
  let html=`<div class="macro-row">
    ${mcard('Ingressos cruzados',intf(t.vd),money0(t.fv)+' · '+(part?('deste formulário · '+prodLbl+' vendeu '+intf(cov.n)+' no período'):('de '+intf(cov.n)+' vendidos no período (aba Vendas)')),'t-gold')}
    ${mcard('ROAS dos ingressos cruzados',t.fv>0&&spend>0?roasPill(dv(t.fv,spend),true):'—','faturamento cruzado ÷ investimento')}
    ${mcard('Club cruzado',money0(t.fc),intf(t.vc)+' venda'+(t.vc===1?'':'s')+' de quem foi lead aqui')}
    ${mcard('ROAS c/ Club',(t.fv+t.fc)>0&&spend>0?roasPill(dv(t.fv+t.fc,spend),true):'—','(ingressos + Club cruzados) ÷ investimento')}</div>`;
  if(cov.n>0){
    const segs=[{v:cov.tn,c:'xs-t',l:'rastreadas até a campanha'},{v:Math.max(0,cov.mn-cov.tn),c:'xs-u',l:'eram lead, mas sem campanha'},
      {v:cov.an,c:'xs-a',l:'viraram lead só depois da compra'},{v:Math.max(0,cov.n-cov.mn-cov.an),c:'xs-o',l:'não estão na base de leads'}];
    html+=`<div class="card xs-cov"><h3>De onde vieram as ${intf(cov.n)} vendas de ingresso ${cfg.isTotal?'':'do '+prodLbl+' '}no período</h3>
      <div class="xs-bar">${segs.map(s=>{ const w=100*s.v/cov.n; return w>0?`<span class="${s.c}" style="width:${w.toFixed(2)}%" title="${esc(s.l)}: ${s.v}"></span>`:''; }).join('')}</div>
      <div class="xs-leg">${segs.map(s=>`<span><i class="${s.c}"></i><b>${intf(s.v)}</b> (${nf1.format(100*s.v/cov.n)}%) ${s.l}</span>`).join('')}</div></div>`;
  }
  const lv=ST.xsLevel;
  const keyf=lv==='ad'?r=>r.campaign===SR?null:r.campaign+'\u0001'+r.adset+'\u0001'+r.ad:(lv==='adset'?r=>r.campaign===SR?null:r.campaign+'\u0001'+r.adset:r=>r.campaign===SR?null:r.campaign);
  const rk=aggBySales(rows,keyf).filter(n=>n.vd>0||n.fc>0).sort((x,y)=>(y.vd-x.vd)||(y.fv-x.fv)||(y.fc-x.fc));
  const trs=rk.slice(0,15).map((n,i)=>{ const p=n.key.split('\u0001'), nm=prettyName(p[p.length-1]), path=p.slice(0,-1).map(prettyName).join(' › ');
    const lvk=lv==='ad'?'a':(lv==='adset'?'s':'c');
    return `<tr class="${ST.sel[lvk].has(n.key)?'sel':''}" data-lv="${lvk}" data-sk="${encodeURIComponent(n.key)}"><td class="dim pos">${i+1}</td><td class="dim"><div class="xs-nm" title="${esc(p.join(' › '))}">${esc(nm)}</div>${path?`<div class="xs-path">${esc(path)}</div>`:''}</td>
      <td>${money0(n.spend)}</td><td>${intf(n.leads)}</td><td>${n.vd>0?'<b>'+intf(n.vd)+'</b> <span class="muted">'+money0(n.fv)+'</span>':'—'}</td><td>${n.vd>0&&n.spend>0?money0(dv(n.spend,n.vd)):'—'}</td>${roasCell(n.fv,n.spend)}
      <td>${(n.vc>0||n.fc>0)?'<b>'+intf(n.vc)+'</b> <span class="muted">'+money0(n.fc)+'</span>':'—'}</td>${roasCell(n.fv+n.fc,n.spend)}</tr>`; }).join('')
    ||'<tr><td class="dim" colspan="9" style="color:var(--muted)">Nenhuma venda cruzada com campanha rastreada neste período.</td></tr>';
  const tog=[['ad','Anúncio'],['adset','Conjunto'],['campaign','Campanha']].map(o=>`<button type="button" class="chip${lv===o[0]?' active':''}" data-lv="${o[0]}">${o[1]}</button>`).join('');
  html+=`<div class="table-chart-pair"><div class="thead-title xs-head"><span>Ranking por vendas</span><span class="xs-lv">${tog}</span></div>
    <div class="tbl-wrap" style="max-height:470px"><table class="dt xs-tbl" style="width:100%"><colgroup><col style="width:44px"><col><col style="width:110px"><col style="width:80px"><col style="width:140px"><col style="width:100px"><col style="width:90px"><col style="width:140px"><col style="width:100px"></colgroup>
    <thead><tr><th class="dim">#</th><th class="dim">${lv==='ad'?'Anúncio':(lv==='adset'?'Conjunto':'Campanha')}</th><th>Invest.</th><th>Leads</th><th>Vendas</th><th>Custo/venda</th><th>ROAS</th><th>Club</th><th>ROAS c/ Club</th></tr></thead><tbody>${trs}</tbody></table></div>
    <p class="note" style="padding:0 15px 12px">${t.vdU>0?'+ <b>'+intf(t.vdU)+'</b> ingresso'+(t.vdU>1?'s':'')+' de leads sem campanha rastreada não entram no ranking · ':''}gasto e leads = do período filtrado; a venda entra no dia da compra · a venda oficial por dia continua vindo da planilha do comercial.</p></div>`;
  host.innerHTML=html;
  host.querySelectorAll('.xs-lv .chip').forEach(b=>b.addEventListener('click',()=>{ ST.xsLevel=b.dataset.lv; renderXSales(cfg,fn,rng,isTudo); }));
  host.querySelectorAll('tbody tr[data-lv]').forEach(tr=>tr.addEventListener('click',e=>{ selToggle(tr.dataset.lv,decodeURIComponent(tr.dataset.sk),e.ctrlKey||e.metaKey); const y=window.scrollY; renderPage(); window.scrollTo(0,y); }));
}
/* ---- 11: árvore de otimização ---- */
function newNode(name){ return {name,spend:0,leads:0,impr:0,clicks:0,lpv:0,vd:0,fv:0,vc:0,fc:0,kids:{}}; }
function accum(n,r){ n.spend+=r.spend; n.leads+=r.leads; n.impr+=r.impr; n.clicks+=r.clicks; n.lpv+=r.lpv; n.vd+=r.vd; n.fv+=r.fv; n.vc+=r.vc; n.fc+=r.fc; }
function buildTree(rows){ const c={}; rows.forEach(r=>{ const cn=c[r.campaign]||(c[r.campaign]=newNode(r.campaign)); accum(cn,r);
  const sn=cn.kids[r.adset]||(cn.kids[r.adset]=newNode(r.adset)); accum(sn,r); const an=sn.kids[r.ad]||(sn.kids[r.ad]=newNode(r.ad)); accum(an,r); }); return c; }
function countAccel(n,med){ let c=0; Object.keys(n.kids).forEach(k=>{ const kid=n.kids[k]; if(actTag(kid,med).t==='Acelerar') c++; c+=countAccel(kid,med); }); return c; }
const ACT_RANK={'Acelerar':0,'Manter':1,'Revisar':2,'Atenção':3,'s/ gasto':4,'Dado insuficiente':5,'—':6};
const TREE_COLS=[{k:'name',l:'Campanha › Conjunto › Anúncio',w:340},{k:'spend',l:'Investimento',w:110},{k:'impr',l:'Impressões',w:100},{k:'cpm',l:'CPM',w:86},{k:'clicks',l:'Cliques',w:80},{k:'ctr',l:'CTR',w:66},{k:'cpc',l:'CPC',w:78},{k:'lpv',l:'Visualiz.',w:82},{k:'cr',l:'Connect rate',w:100},{k:'cpv',l:'Custo/visualiz.',w:112},{k:'leads',l:'Leads',w:68},{k:'conv',l:'Conv. página',w:100},{k:'cpl',l:'CPL',w:100},{k:'act',l:'Ação',w:124},{k:'vd',l:'Vendas',w:124},{k:'roas',l:'ROAS',w:80},{k:'vc',l:'Club',w:124},{k:'roasc',l:'ROAS c/ Club',w:100}];
let _med=0;
function sortValOf(key,n){
  if(key==='impr') return -n.impr; if(key==='clicks') return -n.clicks;
  if(key==='cr') return n.clicks>0?-dv(n.lpv,n.clicks):Infinity;
  if(key==='cpv') return n.lpv>0&&n.spend>0?dv(n.spend,n.lpv):Infinity;
  if(key==='conv') return n.lpv>0?-dv(n.leads,n.lpv):Infinity;
  if(key==='spend') return -n.spend; if(key==='leads') return -n.leads; if(key==='lpv') return -n.lpv;
  if(key==='cpl') return n.leads>0&&n.spend>0?dv(n.spend,n.leads):Infinity;
  if(key==='cpm') return n.impr>0&&n.spend>0?dv(n.spend,n.impr)*1000:Infinity;
  if(key==='ctr') return n.impr>0?-dv(n.clicks,n.impr):Infinity;
  if(key==='cpc') return n.clicks>0&&n.spend>0?dv(n.spend,n.clicks):Infinity;
  if(key==='act'){ const r=ACT_RANK[actTag(n,_med).t]; return r==null?9:r; }
  if(key==='vd') return n.vd>0?-(n.vd*1e7+n.fv):Infinity;
  if(key==='vc') return n.vc>0||n.fc>0?-(n.vc*1e8+n.fc):Infinity;
  if(key==='roas') return n.fv>0&&n.spend>0?-dv(n.fv,n.spend):Infinity;
  if(key==='roasc') return (n.fv+n.fc)>0&&n.spend>0?-dv(n.fv+n.fc,n.spend):Infinity;
  return 0;
}
function renderTree(cfg,fn,rng,isTudo){
  const fk=fn.key; if(!ST.expanded[fk]) ST.expanded[fk]={}; if(!ST.treeSort[fk]) ST.treeSort[fk]={key:'spend',rev:false};
  const ss=ST.treeSort[fk], exp=ST.expanded[fk];
  const camps=buildTree(fn._grain.filter(r=>isTudo||inRange(r.date,rng)));
  const leaf=[]; Object.keys(camps).forEach(cK=>{ if(cK===SR) return; const c=camps[cK]; Object.keys(c.kids).forEach(sK=>{ const s=c.kids[sK]; Object.keys(s.kids).forEach(aK=>{ const an=s.kids[aK]; if(an.spend>0&&an.leads>0) leaf.push(dv(an.spend,an.leads)); }); }); });
  const med=median(leaf); _med=med;
  const cmp=(a,b)=>{ if(ss.key==='name'){ const rn=String(a.name).localeCompare(String(b.name),'pt',{numeric:true}); return ss.rev?-rn:rn; }
    const va=sortValOf(ss.key,a), vb=sortValOf(ss.key,b), na=!isFinite(va), nb=!isFinite(vb);
    if(na&&nb) return b.spend-a.spend; if(na) return 1; if(nb) return -1; let r=va-vb; if(r===0) r=b.spend-a.spend; return ss.rev?-r:r; };
  const skeys=o=>Object.keys(o).sort((x,y)=>cmp(o[x],o[y]));
  let order=skeys(camps); if(ST.onlyTracked) order=order.filter(k=>k!==SR);
  if(!ST.treeInit[fk]){ order.slice(0,3).forEach(cK=>{ exp['c:'+cK]=true; }); ST.treeInit[fk]=true; }
  const cells=n=>{ const cpl=n.leads>0&&n.spend>0?dv(n.spend,n.leads):null, cpm=n.impr>0&&n.spend>0?dv(n.spend,n.impr)*1000:null, ctr=n.impr>0?dv(n.clicks,n.impr):null, cpc=n.clicks>0&&n.spend>0?dv(n.spend,n.clicks):null;
    const cr=n.clicks>0?dv(n.lpv,n.clicks):null, cpv=n.lpv>0&&n.spend>0?dv(n.spend,n.lpv):null, conv=n.lpv>0?dv(n.leads,n.lpv):null;
    return `<td>${money0(n.spend)}</td><td>${intf(n.impr)}</td><td>${cpm!=null?money(cpm):'—'}</td><td>${intf(n.clicks)}</td><td>${ctr!=null?pctr(ctr):'—'}</td><td>${cpc!=null?money(cpc):'—'}</td><td>${n.lpv>0?intf(n.lpv):'—'}</td><td>${cr!=null?pctr(cr):'—'}</td><td>${cpv!=null?money(cpv):'—'}</td><td>${intf(n.leads)}</td><td>${conv!=null?pct2r(conv):'—'}</td><td>${cpl!=null?cplPill(cpl,med):'—'}</td><td>${sig(actTag(n,med))}</td>
      <td>${n.vd>0?'<b>'+intf(n.vd)+'</b> <span class="muted">'+money0(n.fv)+'</span>':'—'}</td>${roasCell(n.fv,n.spend)}<td>${(n.vc>0||n.fc>0)?'<b>'+intf(n.vc)+'</b> <span class="muted">'+money0(n.fc)+'</span>':'—'}</td>${roasCell(n.fv+n.fc,n.spend)}`; };
  const row=(n,lvl,key,hasKids,lv,sk)=>{ const on=ST.sel[lv].has(sk); let mark=''; if(hasKids){ const ca=countAccel(n,med); if(ca>0&&actTag(n,med).t!=='Acelerar') mark=`<span class="accel" title="${ca} item(ns) para acelerar dentro">▲ ${ca}</span>`; }
    const caret=hasKids?`<span class="caret${exp[key]?' open':''}">▶</span>`:'<span class="caret leaf">•</span>';
    return `<tr class="lvl${lvl}${hasKids?' parent':''}${on?' sel':''}" data-key="${encodeURIComponent(key)}" data-lv="${lv}" data-sk="${encodeURIComponent(sk)}"><td class="dim"><span class="tname" title="${esc(n.name)}">${caret}<span class="tn">${esc(prettyName(n.name))}</span>${mark}</span></td>${cells(n)}</tr>`; };
  const out=[];
  order.forEach(cK=>{ const c=camps[cK], cKey='c:'+cK; out.push(row(c,0,cKey,Object.keys(c.kids).length>0,'c',cK));
    if(exp[cKey]) skeys(c.kids).forEach(sK=>{ const s=c.kids[sK], sKey=cKey+'|s:'+sK; out.push(row(s,1,sKey,Object.keys(s.kids).length>0,'s',cK+SEP+sK));
      if(exp[sKey]) skeys(s.kids).forEach(aK=>out.push(row(s.kids[aK],2,sKey+'|a:'+aK,false,'a',cK+SEP+sK+SEP+aK))); }); });
  if(!out.length) out.push(`<tr><td class="dim" colspan="${TREE_COLS.length}" style="color:var(--muted)">Sem dados no período.</td></tr>`);
  const tw=TREE_COLS.reduce((s,c)=>s+c.w,0);
  const t=$('fTree'); t.style.width=tw+'px';
  t.innerHTML='<colgroup>'+TREE_COLS.map(c=>`<col style="width:${c.w}px">`).join('')+'</colgroup><thead><tr>'+TREE_COLS.map(c=>{ const on=ss.key===c.k; return `<th class="${c.k==='name'?'dim ':''}${on?(ss.rev?'sorted-asc':'sorted-desc'):''}" data-col="${c.k}">${c.l}</th>`; }).join('')+'</tr></thead><tbody>'+out.join('')+'</tbody>';
  $('fTreeLeg').innerHTML=`<span>${sig({t:'Acelerar',c:'go'})} CPL ≤ 0,8× a mediana</span><span>${sig({t:'Manter',c:'keep'})} entre 0,8× e 1,35×</span><span>${sig({t:'Revisar',c:'bad'})} CPL ≥ 1,35×</span><span>${sig({t:'Atenção',c:'bad'})} gastou sem lead</span><span>${sig({t:'Dado insuficiente',c:'wait'})} menos de 15 leads</span><span class="muted">mediana de CPL dos anúncios no período: <b>${med?money(med):'—'}</b> · ROAS: verde ≥ 1 · amarelo 0,7–1 · vermelho &lt; 0,7</span>`;
  t.querySelectorAll('thead th').forEach(th=>th.addEventListener('click',()=>{ const k=th.dataset.col; if(ss.key===k) ss.rev=!ss.rev; else { ss.key=k; ss.rev=false; } renderTree(cfg,fn,rng,isTudo); }));
  // seta = abre/fecha · clique na linha = filtra a aba inteira (Ctrl/⌘ = vários)
  t.querySelectorAll('tbody tr[data-lv]').forEach(tr=>tr.addEventListener('click',e=>{
    if(e.target.closest('.caret')&&tr.classList.contains('parent')){ const k=decodeURIComponent(tr.dataset.key); exp[k]=!exp[k]; renderTree(cfg,fn,rng,isTudo); return; }
    const sk=decodeURIComponent(tr.dataset.sk);
    selToggle(tr.dataset.lv,sk,e.ctrlKey||e.metaKey);
    if(tr.classList.contains('parent')&&!exp[decodeURIComponent(tr.dataset.key)]) exp[decodeURIComponent(tr.dataset.key)]=true;
    const y=window.scrollY; renderPage(); window.scrollTo(0,y); }));
}

/* =====================================================================
   COMPARATIVO DIÁRIO (aba 11)
   ===================================================================== */
function cmpRows(prod){ const rows=arr((D.compare||{})[prod]); let last=-1; rows.forEach((r,i)=>{ if((r.qInvest||0)>0||(r.clintLeads||0)>0||(r.planilha||0)>0) last=i; }); return rows.slice(0,last+1); }
function cmpTotals(rows){ const t={invest:0,ger:0,clint:0}; rows.forEach(r=>{ t.invest+=r.qInvest||0; t.ger+=r.planilha||0; t.clint+=r.clintLeads||0; }); return t; }
const CMP_SUB={growth:'Pop-up + Typeform',flow:'Pop-up + Typeform',build:'Pop-up',arremate:'Pop-up',experience:'Pop-up'};
function renderCompare(){
  const isTudo=ST.period==='tudo', rng=rangeFor(ST.period);
  const R={}; FUNNEL_KEYS.forEach(k=>{ R[k]=isTudo?cmpRows(k):cmpRows(k).filter(r=>inRange(r.d,rng)); });
  const shown=FUNNEL_KEYS.filter(k=>R[k].length||k==='growth'||k==='flow');
  const tg=cmpTotals(R.growth), tf=cmpTotals(R.flow);
  const lb=[].concat(...FUNNEL_KEYS.map(k=>R[k])).map(r=>r.d).sort();
  const perLbl=isTudo?'todo o período com dados':(lb.length?fmtBR(lb[0])+' → '+fmtBR(lb[lb.length-1]):fmtBR(rng[0])+' → '+fmtBR(rng[1]));
  const split=(title,vg,vf)=>{ const tot=(vg+vf)||1, wg=vg/tot*100, wf=vf/tot*100;
    return `<div class="split"><div class="split-h"><span>${title}</span><span class="muted">Growth <b>${nf0.format(Math.round(wg))}%</b> · Flow <b>${nf0.format(Math.round(wf))}%</b></span></div><div class="split-bar">${wg>0?`<i style="width:${wg.toFixed(1)}%;background:var(--f-growth)">${wg>12?'Growth':''}</i>`:''}${wf>0?`<i style="width:${wf.toFixed(1)}%;background:var(--f-flow)">${wf>12?'Flow':''}</i>`:''}</div></div>`; };
  const prodCard=k=>{ const t=cmpTotals(R[k]); const cg=dv(t.invest,t.ger), cc=dv(t.invest,t.clint), d=t.clint-t.ger;
    return `<div class="card cmp-card" style="border-top:4px solid var(${FAM_VAR[k]})"><h3>${famDot(k)}${FUNNEL_LABEL[k]}&nbsp;<span class="muted" style="font-weight:500;font-size:12px">· ${CMP_SUB[k]}</span></h3>
      <div class="cmp-stats"><div><span>Investimento</span><b>${money0(t.invest)}</b><small>queries · c/ imposto</small></div>
      <div><span>Leads Gerenciador</span><b style="color:var(--src-ger)">${intf(t.ger)}</b><small>CPL <b>${t.ger?money(cg):'—'}</b></small></div>
      <div><span>Leads Clint</span><b style="color:var(--src-clint)">${intf(t.clint)}</b><small>CPL <b>${t.clint?money(cc):'—'}</b> · Δ ${d>=0?'+':''}${intf(d)}</small></div></div>
      <div class="chart-box chart-sm"><canvas id="cmp-${k}"></canvas></div></div>`; };
  const tbl=k=>{ const rows=R[k].slice().sort((a,b)=>b.d.localeCompare(a.d)); const maxS=Math.max(1,...rows.map(r=>r.qInvest||0));
    const body=rows.map(r=>{ const d=(r.clintLeads||0)-(r.planilha||0), cg=r.planilha>0?dv(r.qInvest,r.planilha):null, cc=r.clintLeads>0?dv(r.qInvest,r.clintLeads):null;
      return `<tr><td class="dim">${brdate(r.d)}</td><td class="dim">${weekday(r.d)}</td><td style="${heatBg('--heat-gasto',(r.qInvest||0)/maxS)}">${money(r.qInvest)}</td><td class="src-ger">${intf(r.planilha)}</td><td>${cg!=null?money(cg):'—'}</td><td class="src-clint">${intf(r.clintLeads)}</td><td>${cc!=null?money(cc):'—'}</td><td class="${d>0?'pos':(d<0?'neg':'')}">${d>0?'+':''}${intf(d)}</td></tr>`; }).join('')
      ||'<tr><td class="dim" colspan="8" style="color:var(--muted)">Sem dados no período.</td></tr>';
    const t=cmpTotals(rows);
    return `<div class="table-chart-pair"><div class="thead-title">${famDot(k)}${FUNNEL_LABEL[k]} · dia a dia <span class="tt-hint">CPL Gerenciador = investimento ÷ leads da planilha · CPL Clint = investimento ÷ leads na Clint · mais recente no topo</span></div>
      <div class="tbl-wrap" style="max-height:340px"><table class="dt" style="width:100%"><thead><tr><th class="dim">Data</th><th class="dim">Dia</th><th>Investimento</th><th>Leads Ger.</th><th>CPL Ger.</th><th>Leads Clint</th><th>CPL Clint</th><th>Δ Clint − Ger.</th></tr></thead><tbody>${body}</tbody>
      <tfoot><tr><td class="dim">Total</td><td></td><td>${money(t.invest)}</td><td>${intf(t.ger)}</td><td>${t.ger?money(dv(t.invest,t.ger)):'—'}</td><td>${intf(t.clint)}</td><td>${t.clint?money(dv(t.invest,t.clint)):'—'}</td><td>${t.clint-t.ger>0?'+':''}${intf(t.clint-t.ger)}</td></tr></tfoot></table></div></div>`; };
  $('host').innerHTML=`
    <div class="fhead" style="--fam:var(--f-total)"><div class="fh-t">${famDot('total')}Comparativo diário <span>· ${esc(perLbl)}</span></div>
      <div class="fh-s">Por funil e por dia: <b>investimento</b> (queries, c/ imposto) · <b>leads Gerenciador</b> (nossas abas de leads, Typeform + Pop-up) · <b>leads Clint</b> (linha “LEADS NA CLINT” do comercial). Δ &gt; 0 = o comercial registrou mais leads do que caíram na planilha; Δ &lt; 0 = caíram mais na planilha do que entraram na Clint. Zero em Clint = o comercial não preencheu a linha.</div></div>
    <h2 class="sec-title">Por funil</h2><div class="cmp-grid">${shown.map(prodCard).join('')}</div>
    <h2 class="sec-title">Growth × Flow · participação no período</h2>
    <div class="card">${split('Investimento (queries, c/ imposto)',tg.invest,tf.invest)}${split('Leads Gerenciador (planilha)',tg.ger,tf.ger)}${split('Leads na Clint (comercial)',tg.clint,tf.clint)}</div>
    <h2 class="sec-title">Dia a dia por funil</h2>${shown.map(tbl).join('')}`;
  shown.forEach(k=>{ const rows=R[k]; const col=cvar(FAM_VAR[k]);
    mkChart('cmp-'+k,{data:{labels:rows.map(r=>fmtBR(r.d)),datasets:[
        {type:'bar',label:'Investimento',data:rows.map(r=>+(r.qInvest||0).toFixed(2)),backgroundColor:rgba(col,.28),yAxisID:'y1',borderRadius:2,order:5},
        {type:'line',label:'Leads Gerenciador',data:rows.map(r=>r.planilha||0),borderColor:cvar('--src-ger'),backgroundColor:cvar('--src-ger'),yAxisID:'y',borderWidth:2,pointRadius:rows.length>60?0:2,tension:.25,order:1},
        {type:'line',label:'Leads Clint',data:rows.map(r=>r.clintLeads||0),borderColor:cvar('--src-clint'),backgroundColor:cvar('--src-clint'),yAxisID:'y',borderWidth:2,pointRadius:rows.length>60?0:2,tension:.25,order:0}]},
      options:baseOpts({plugins:{legend:legendOpts(),tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.dataset.yAxisID==='y1'?money0(c.raw):intf(c.raw))}}},
        scales:{x:{ticks:Object.assign(tick(),{maxRotation:0,autoSkip:true,autoSkipPadding:10}),grid:{display:false}},
          y:{beginAtZero:true,ticks:Object.assign(tick(),{precision:0}),grid:{color:cgrid()}},
          y1:{position:'right',beginAtZero:true,ticks:Object.assign(tick(),{callback:v=>'R$'+(Math.abs(v)>=10000?nf0:nf1).format(v/1000)+'k'}),grid:{display:false}}}})}); });
}

/* =====================================================================
   NAVEGAÇÃO · PERÍODO · TEMA
   ===================================================================== */
const PAGES={'total':'Visão Geral','growth-all':'Growth · Geral','growth-popup':'Growth · Pop-up','growth-type':'Growth · Typeform','flow-all':'Flow · Geral','flow-popup':'Flow · Pop-up','flow-type':'Flow · Typeform','build':'Build · Pop-up','arremate':'Arremate · Pop-up','experience':'Experience · Pop-up','compare':'Comparativo Diário'};
function renderPage(){
  destroyAll();
  try{ if(ST.page==='compare') renderCompare(); else renderFunnelPage(ST.page); }
  catch(e){ console.error(e); $('host').innerHTML='<div class="warnbar err">Erro ao montar esta aba: '+esc(e.message)+'</div>'; }
}
function setPage(p,noScroll){
  if(!PAGES[p]) p='total';
  // filtro de evento é do funil: ao trocar de produto, volta para "Tudo"
  if(ST.evPicked&&(!CFG[p]||CFG[p].salesKey!==ST.evKey)){ ST.evPicked=false; ST.period='tudo'; ST.custom=null; }
  if(p!==ST.page) selClear();
  ST.page=p; ST.onlyTracked=false;
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===p));
  $('ptitle').textContent=PAGES[p]; $('navToggle').checked=false;
  if(location.hash.slice(1)!==p) history.replaceState(null,'','#'+p);
  syncPeriodLabel(); renderPage(); if(!noScroll) window.scrollTo(0,0);
}
/* ---- seletor de período ---- */
const MONTHS_PT=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DOW_PT=['D','S','T','Q','Q','S','S'];
const pad=n=>String(n).padStart(2,'0');
const PP={from:null,to:null,preset:'',fromView:'',toView:''};
const ymView=ds=>(ds||maxDate).slice(0,7);
function shiftView(v,dl){ const [y,m]=v.split('-').map(Number); const dt=new Date(y,m-1+dl,1); return dt.getFullYear()+'-'+pad(dt.getMonth()+1); }
function syncPeriodLabel(){
  const r=rangeFor(ST.period), pr=PRESETS.find(p=>p[0]===ST.period);
  $('periodBtnLabel').textContent=brdate(r[0])+' – '+brdate(r[1])+(pr?' · '+pr[1]:(ST.evPicked?' · ciclo do evento':''));
  $('periodBtn').classList.toggle('on',ST.period!=='tudo');
}
const ppIsOpen=()=>!$('periodPop').hidden;
function ppOpen(){ const r=rangeFor(ST.period); PP.from=r[0]; PP.to=r[1]; PP.preset=ST.period==='custom'?'':ST.period;
  PP.toView=ymView(PP.to); PP.fromView=ymView(PP.from); if(PP.fromView===PP.toView) PP.fromView=shiftView(PP.toView,-1);
  $('periodPop').hidden=false; $('periodBtn').setAttribute('aria-expanded','true'); ppRenderAll(); }
function ppClose(){ $('periodPop').hidden=true; $('periodBtn').setAttribute('aria-expanded','false'); }
function ppRenderAll(){ ppRenderPresets(); ppRenderCal('from'); ppRenderCal('to'); ppRenderRange(); }
function ppRenderPresets(){ const h=$('ppPresets');
  h.innerHTML=PRESETS.map(p=>`<button class="pp-preset ${PP.preset===p[0]?'active':''}" data-p="${p[0]}">${p[1]}</button>`).join('');
  h.querySelectorAll('.pp-preset').forEach(c=>c.addEventListener('click',()=>{ const r=rangeFor(c.dataset.p); PP.from=r[0]; PP.to=r[1]; PP.preset=c.dataset.p;
    PP.toView=ymView(r[1]); PP.fromView=ymView(r[0]); if(PP.fromView===PP.toView) PP.fromView=shiftView(PP.toView,-1); ppRenderAll(); })); }
function ppRenderCal(side){
  const h=$(side==='from'?'ppCalFrom':'ppCalTo'), view=side==='from'?PP.fromView:PP.toView;
  const [y,m]=view.split('-').map(Number), sd=new Date(y,m-1,1).getDay(), dim=new Date(y,m,0).getDate();
  let cells=''; for(let i=0;i<sd;i++) cells+='<span class="pp-day empty"></span>';
  for(let d=1;d<=dim;d++){ const ds=view+'-'+pad(d), inR=PP.from&&PP.to&&ds>=PP.from&&ds<=PP.to, out=ds<minDate||ds>maxDate;
    const cls=['pp-day']; if(inR) cls.push('in'); if(ds===PP.from) cls.push('edge-l'); if(ds===PP.to) cls.push('edge-r'); if(ds===PP.from||ds===PP.to) cls.push('sel'); if(out) cls.push('out');
    cells+=`<button class="${cls.join(' ')}" data-d="${ds}"${out?' disabled':''}>${d}</button>`; }
  h.innerHTML=`<div class="pp-cal-head"><span class="pp-cal-title">${side==='from'?'De':'Até'}</span></div>
    <div class="pp-cal-nav"><button class="pp-nav" data-nav="-1">‹</button><span class="pp-cal-month">${MONTHS_PT[m-1]} ${y}</span><button class="pp-nav" data-nav="1">›</button></div>
    <div class="pp-dow">${DOW_PT.map(x=>`<span>${x}</span>`).join('')}</div><div class="pp-grid">${cells}</div>`;
  h.querySelectorAll('.pp-nav').forEach(b=>b.addEventListener('click',()=>{ const nv=shiftView(view,+b.dataset.nav); if(side==='from') PP.fromView=nv; else PP.toView=nv; ppRenderCal(side); }));
  h.querySelectorAll('.pp-day[data-d]:not([disabled])').forEach(b=>b.addEventListener('click',()=>{ const ds=b.dataset.d; PP.preset='';
    if(side==='from'){ PP.from=ds; if(PP.to&&PP.from>PP.to) PP.to=PP.from; } else { PP.to=ds; if(PP.from&&PP.to<PP.from) PP.from=PP.to; } ppRenderAll(); }));
}
function ppRenderRange(){ $('ppRange').textContent=PP.from&&PP.to?brdate(PP.from)+' – '+brdate(PP.to)+' · '+(daysBetween(PP.from,PP.to)+1)+(PP.from===PP.to?' dia':' dias'):'Selecione as datas'; }
function ppApply(){ if(!PP.from||!PP.to){ ppClose(); return; }
  ST.evPicked=false;
  if(PP.preset){ ST.period=PP.preset; ST.custom=null; }
  else { let s=PP.from<minDate?minDate:PP.from, e=PP.to>maxDate?maxDate:PP.to; ST.period='custom'; ST.custom=[s,e]; }
  ppClose(); syncPeriodLabel(); renderPage(); }

function applyTheme(){ if(localStorage.getItem('dm_theme')==='light') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme','dark'); }

/* ---------------- boot ---------------- */
applyTheme();
if(window.Chart){ Chart.defaults.font.family='"Segoe UI",system-ui,-apple-system,Roboto,sans-serif'; }
$('themeBtn').addEventListener('click',()=>{ const dark=document.documentElement.getAttribute('data-theme')==='dark'; localStorage.setItem('dm_theme',dark?'light':'dark'); applyTheme(); renderPage(); });
document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click',()=>setPage(n.dataset.page)));
$('periodBtn').addEventListener('click',e=>{ e.stopPropagation(); ppIsOpen()?ppClose():ppOpen(); });
$('ppApply').addEventListener('click',ppApply); $('ppCancel').addEventListener('click',ppClose);
$('periodPop').addEventListener('click',e=>e.stopPropagation());
document.addEventListener('click',()=>{ if(ppIsOpen()) ppClose(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&ppIsOpen()) ppClose(); });
$('clearBtn').addEventListener('click',()=>{ selClear(); ST.period='tudo'; ST.custom=null; ST.evPicked=false; ST.onlyTracked=false; syncPeriodLabel(); renderPage(); });
$('refreshBtn').addEventListener('click',function(){ this.classList.add('loading'); location.replace(location.pathname+'?t='+Date.now()+location.hash); });
window.addEventListener('hashchange',()=>{ const h=location.hash.slice(1); if(PAGES[h]&&h!==ST.page) setPage(h); });

const upd=$('updated'); if(upd) upd.innerHTML='Última atualização:<br>'+esc(D.generatedAtBR||'—')+' (BRT)';
let totLeads=0,totSpend=0; ['growth-popup','growth-type','flow-popup','flow-type','build','arremate','experience'].forEach(k=>{ totLeads+=FN[k].totals.leads||0; totSpend+=FN[k].totals.spend||0; });
const bf=$('buildFoot'); if(bf) bf.innerHTML='Atualizado '+esc(D.generatedAtBR||'—')+'<br>dados de '+brdate(minDate)+' a '+brdate(maxDate)+'<br><b>'+intf(totLeads)+'</b> leads · <b>'+money0(totSpend)+'</b> investidos';
if(!D.funnels){ $('host').innerHTML='<div class="warnbar err">Sem dados ainda: o data.js não carregou ou o build ainda não rodou.</div>'; return; }
const h0=location.hash.slice(1);
setPage(PAGES[h0]?h0:'total',true);
})();
