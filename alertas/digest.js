#!/usr/bin/env node
/* Resumo numérico dos funis pra os alertas do ClickUp (SQUAD ERICK ALERTAS).
   Uso: node digest.js <webinar|l23|ra> <pasta do repo da dash>
   Lê o data.js (e metas.js no webinar) que as dashs geram a cada 30 min.
   Gasto Meta já vem com imposto (x1,1385) nas 3 dashs. */
'use strict';
const path = require('path');
const [, , FUNIL, DIR, REF] = process.argv; // REF opcional (yyyy-mm-dd): dia de referência; no disparo de 00h use o dia que fechou
if (!FUNIL || !DIR) { console.error('uso: node digest.js <webinar|l23|ra> <dir>'); process.exit(1); }
global.window = {};
require(path.resolve(DIR, 'data.js'));

const brl = v => 'R$ ' + (v == null || !isFinite(v) ? '-' : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const n0 = v => (v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const pc = v => (v == null || !isFinite(v) ? '-' : (v * 100).toFixed(1) + '%');
const cpl = (sp, ld) => ld ? sp / ld : null;
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nd = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5) + 1;
const PL = { g: 'Google', m: 'Meta' };

/* ---- normaliza pra linhas {sub,d,p,c,s,a,sp,ld,im,ck,lp} ---- */
let rows = [], gen = '', subs = {}, extra = [];
if (FUNIL === 'webinar') {
  const P = window.POMPEU; gen = P.generatedAtBR;
  require(path.resolve(DIR, 'metas.js'));
  const NM = P.names || { c: [], s: [], a: [] };
  const add = (sub, g) => (g || []).forEach(r => rows.push({ sub, d: r.d, p: r.p, c: NM.c[r.c] || '#' + r.c, s: NM.s[r.s] || '#' + r.s, a: NM.a[r.a] || '#' + r.a, sp: +r.sp || 0, ld: +r.ld || 0, im: +r.im || 0, ck: +r.ck || 0, lp: +r.lp || 0 }));
  add('Funil Terça (live YouTube)', (P.live || {}).grain);
  add('Funil Segunda', (P.seg2 || {}).grain);
  subs['Funil Terça (live YouTube)'] = { metas: window.METAS_TERCA || [] };
  subs['Funil Segunda'] = { metas: window.METAS_SEGUNDA || [] };
} else if (FUNIL === 'l23') {
  const S = window.SIP; gen = S.generatedAtBR; const D = S.data.l23;
  (D.grain || []).forEach(r => rows.push({ sub: 'SIP-L23', d: r.date, p: r.channel === 'meta' ? 'm' : 'g', c: r.campaign || '(sem campanha)', s: r.adset || '', a: r.ad || '', sp: +r.spend || 0, ld: +r.leads || 0, im: +r.impr || 0, ck: +r.clicks || 0, lp: +r.lpv || 0, t: /QUENTE|RMKT|AQC|AQUEC/i.test(r.campaign || '') ? 'quente' : 'frio' }));
  subs['SIP-L23'] = { l23: D };
} else if (FUNIL === 'ra') {
  const R = window.REALACAD; gen = R.generatedAtBR; const NM = R.names || [];
  const maxD = Object.values(R.funnels).reduce((m, f) => f.dateMax > m ? f.dateMax : m, '');
  for (const k in R.funnels) {
    const f = R.funnels[k];
    const recent = (f.daily || []).some(x => x.date >= addDays(maxD, -3) && x.sp > 0);
    if (!recent) continue; // funil parado
    (f.grain || []).forEach(r => rows.push({ sub: f.label, d: r.d, p: 'm', c: NM[r.c] || '#' + r.c, s: NM[r.s] || '#' + r.s, a: NM[r.a] || '#' + r.a, sp: +r.sp || 0, ld: +r.ld || 0, im: +r.im || 0, ck: +r.ck || 0, lp: +r.lp || 0 }));
    subs[f.label] = { daily: f.daily };
  }
} else { console.error('funil desconhecido'); process.exit(1); }

const TODAY = REF || rows.reduce((m, r) => r.d > m ? r.d : m, '');
rows = rows.filter(r => r.d <= TODAY);
const Y = addDays(TODAY, -1), W0 = addDays(TODAY, -7);
const sum = rs => rs.reduce((a, r) => { a.sp += r.sp; a.ld += r.ld; a.im += r.im; a.ck += r.ck; a.lp += r.lp; if (r.p === 'm') a.ldm += r.ld; return a; }, { sp: 0, ld: 0, im: 0, ck: 0, lp: 0, ldm: 0 });
const fmt = a => `gasto ${brl(a.sp)} | leads ${n0(a.ld)} | CPL ${brl(cpl(a.sp, a.ld))} | CTR ${pc(a.im ? a.ck / a.im : null)}` + (a.lp ? ` | conv pág Meta ${pc(a.ldm / a.lp)}` : '') + ` | CPM ${brl(a.im ? a.sp / a.im * 1000 : null)}`;
const group = (rs, key) => { const m = new Map(); rs.forEach(r => { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); return m; };

const out = [];
out.push(`# ${FUNIL.toUpperCase()} · dados atualizados ${gen} (horário de Brasília) · "hoje" = ${TODAY}${REF ? ' (dia fechado)' : ' (parcial)'}, "ontem" = ${Y}, "7d" = média diária ${W0}..${addDays(Y, 0)}`);

for (const sub of Object.keys(subs)) {
  const R = rows.filter(r => r.sub === sub);
  out.push(`\n## ${sub}`);
  // série diária 8 dias por plataforma
  out.push('Por dia (total | Google | Meta):');
  for (let i = 8; i >= 0; i--) {
    const d = addDays(TODAY, -i), rd = R.filter(r => r.d === d);
    if (!rd.length) continue;
    const t = sum(rd), g = sum(rd.filter(r => r.p === 'g')), m = sum(rd.filter(r => r.p === 'm'));
    out.push(`  ${d}${d === TODAY && !REF ? ' (parcial)' : ''}: ${brl(t.sp)} / ${n0(t.ld)} leads / CPL ${brl(cpl(t.sp, t.ld))}` + (g.sp ? ` || G ${brl(g.sp)} ${n0(g.ld)}L CPL ${brl(cpl(g.sp, g.ld))}` : '') + (m.sp ? ` || M ${brl(m.sp)} ${n0(m.ld)}L CPL ${brl(cpl(m.sp, m.ld))}` : ''));
  }
  const r7 = R.filter(r => r.d >= W0 && r.d <= Y), a7 = sum(r7);
  out.push(`Média 7d: gasto/dia ${brl(a7.sp / 7)} | leads/dia ${n0(a7.ld / 7)} | CPL ${brl(cpl(a7.sp, a7.ld))}`);
  out.push(`Hoje: ${fmt(sum(R.filter(r => r.d === TODAY)))}`);
  out.push(`Ontem: ${fmt(sum(R.filter(r => r.d === Y)))}`);
  out.push(`7d: ${fmt(a7)}`);

  // campanhas ativas (gasto ontem ou hoje)
  const active = new Set(R.filter(r => r.d >= Y && r.sp > 0).map(r => r.c));
  const camps = [...group(R.filter(r => active.has(r.c)), r => r.c)].map(([c, rs]) => {
    const h = sum(rs.filter(r => r.d === TODAY)), o = sum(rs.filter(r => r.d === Y)), s7 = sum(rs.filter(r => r.d >= W0 && r.d <= Y));
    return { c, p: rs[0].p, t: rs[0].t, h, o, s7 };
  }).sort((a, b) => (b.h.sp + b.o.sp) - (a.h.sp + a.o.sp));
  out.push(`Campanhas ativas (${camps.length}) — hoje | ontem | 7d:`);
  camps.slice(0, 25).forEach(x => out.push(`  [${PL[x.p]}${x.t ? '·' + x.t : ''}] ${x.c}\n     hoje ${brl(x.h.sp)}/${n0(x.h.ld)}L CPL ${brl(cpl(x.h.sp, x.h.ld))} | ontem ${brl(x.o.sp)}/${n0(x.o.ld)}L CPL ${brl(cpl(x.o.sp, x.o.ld))} | 7d ${brl(x.s7.sp)}/${n0(x.s7.ld)}L CPL ${brl(cpl(x.s7.sp, x.s7.ld))}`));
  if (camps.length > 25) out.push(`  ... +${camps.length - 25} campanhas menores`);

  // anúncios: últimos 2 dias (ontem+hoje), com gasto relevante
  const r2 = R.filter(r => r.d >= Y);
  const base = cpl(sum(r2).sp, sum(r2).ld);
  const ads = [...group(r2, r => r.p + '|' + r.a + '|' + r.c)].map(([k, rs]) => ({ p: rs[0].p, a: rs[0].a, c: rs[0].c, ...sum(rs) })).filter(x => x.sp > 0);
  const minSp = Math.max(30, (base || 0) * 1.5);
  const relev = ads.filter(x => x.sp >= minSp);
  const semLead = relev.filter(x => x.ld === 0).sort((a, b) => b.sp - a.sp).slice(0, 5);
  const caros = relev.filter(x => x.ld > 0 && base && cpl(x.sp, x.ld) > base * 1.4).sort((a, b) => b.sp - a.sp).slice(0, 6);
  const bons = relev.filter(x => x.ld > 0 && base && cpl(x.sp, x.ld) < base * 0.8).sort((a, b) => b.ld - a.ld).slice(0, 6);
  out.push('Top 5 anúncios por gasto ontem+hoje:');
  ads.slice().sort((a, b) => b.sp - a.sp).slice(0, 5).forEach(x => out.push(`  [${PL[x.p]}] ${x.a} (${x.c}): ${brl(x.sp)} / ${x.ld}L CPL ${brl(cpl(x.sp, x.ld))}`));
  out.push(`Anúncios ontem+hoje (CPL médio ${brl(base)}; só gasto >= ${brl(minSp)}):`);
  semLead.forEach(x => out.push(`  SEM LEAD [${PL[x.p]}] ${x.a} (${x.c}): ${brl(x.sp)} gasto, 0 leads`));
  caros.forEach(x => out.push(`  CARO [${PL[x.p]}] ${x.a} (${x.c}): ${brl(x.sp)} / ${x.ld}L CPL ${brl(cpl(x.sp, x.ld))}`));
  bons.forEach(x => out.push(`  BOM [${PL[x.p]}] ${x.a} (${x.c}): ${brl(x.sp)} / ${x.ld}L CPL ${brl(cpl(x.sp, x.ld))}`));

  // metas
  const S = subs[sub];
  if (S.metas) {
    const w = S.metas.find(w => TODAY >= w.from && TODAY <= w.to);
    if (!w) out.push('Meta da semana: não cadastrada no metas.js');
    else {
      const rw = R.filter(r => r.d >= w.from && r.d <= w.to), aw = sum(rw);
      const g = sum(rw.filter(r => r.p === 'g')).sp, m = sum(rw.filter(r => r.p === 'm')).sp;
      const goal = w.goal || (w.plan || []).reduce((a, p) => a + p[0] + p[1], 0);
      const left = nd(TODAY, w.to);
      out.push(`Meta da semana ${w.label} (${w.from}..${w.to}): ${brl(goal)} · gasto até agora ${brl(aw.sp)} (${pc(aw.sp / goal)}; G ${brl(g)} M ${brl(m)}) · leads ${n0(aw.ld)} CPL ${brl(cpl(aw.sp, aw.ld))} · faltam ${brl(goal - aw.sp)} em ${left} dia(s) incl. hoje = ${brl((goal - aw.sp + sum(R.filter(r => r.d === TODAY)).sp) / left)}/dia`);
      const p = (w.plan || [])[nd(w.from, TODAY) - 1];
      if (p) { const h = R.filter(r => r.d === TODAY); out.push(`Plano de hoje: Google ${brl(p[0])} (gasto ${brl(sum(h.filter(r => r.p === 'g')).sp)}) · Meta ${brl(p[1])} (gasto ${brl(sum(h.filter(r => r.p === 'm')).sp)})`); }
    }
  }
  if (S.l23) {
    const D = S.l23, tot = sum(R), goal = D.goal || {};
    const left = nd(TODAY, goal.date || TODAY);
    out.push(`Meta de verba: ${brl(goal.spend)} até ${goal.date} (split G ${pc((D.goalSplit || {}).google)} / M ${pc((D.goalSplit || {}).meta)}; temperatura alvo quente ${pc((D.goalTemp || {}).quente)}). Gasto ${D.dateMin}..hoje ${brl(tot.sp)} (${pc(tot.sp / goal.spend)}) · precisa ${brl((goal.spend - tot.sp + sum(R.filter(r => r.d === TODAY)).sp) / left)}/dia nos ${left} dias restantes incl. hoje`);
    const q = sum(R.filter(r => r.d >= Y && r.t === 'quente')), f = sum(R.filter(r => r.d >= Y && r.t === 'frio'));
    out.push(`Quente×Frio ontem+hoje: quente ${brl(q.sp)} (${pc(q.sp / (q.sp + f.sp))}) CPL ${brl(cpl(q.sp, q.ld))} · frio ${brl(f.sp)} CPL ${brl(cpl(f.sp, f.ld))}. Regra do cliente: no Meta a prioridade é SEMPRE aumentar P-QUENTE.`);
    const pd = (D.paidDaily || []).slice(-3).map(x => `${x.date}: pago ${x.pago} + orgânico ${x.org}`).join(' · ');
    out.push(`Leads totais (planilha) ${pd}`);
    const lg = D.leadGoal; if (lg && lg.weeks) { const wk = lg.weeks.find(w => TODAY >= w.from && TODAY <= w.to); if (wk) out.push(`Meta de leads ${lg.kind || ''} semana ${wk.n}: ${wk.perDay}/dia (${wk.note || ''})`); }
  }
}
console.log(out.join('\n'));
