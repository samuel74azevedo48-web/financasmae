// Tela Gráficos: rosca (categoria/origem/receitas) e barras mês a mês.

function dadosGraf(){
  const fl=fluxoMes(M),pc=parcelasMes(M),g={},add=(k,v)=>g[k]=(g[k]||0)+v;
  if(gm==='cat'){fl.filter(r=>r[3]!=='Entrada').forEach(r=>add(r[2]||'Sem categoria',+r[4]));pc.forEach(p=>add(p.cat||'Sem categoria',p.v))}
  else if(gm==='orig'){fl.filter(r=>r[3]!=='Entrada').forEach(r=>add('Contas e saídas',+r[4]));pc.forEach(p=>add(p.cartao,p.v))}
  else fl.filter(r=>r[3]==='Entrada').forEach(r=>add(r[2]||'Sem categoria',+r[4]));
  return Object.entries(g).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
}
function renderGraf(){
  $('g-pie').hidden=gv!=='pie';$('g-bars').hidden=gv!=='bars';
  if(gv==='pie'){
    const cs=dadosGraf(),tot=cs.reduce((s,[,v])=>s+v,0),L=2*Math.PI*70;let acc=0;
    const segs=cs.map(([n,v],i)=>{const len=v/tot*L,el=`<circle cx="100" cy="100" r="70" stroke="${COR[i%COR.length]}" stroke-width="30" stroke-dasharray="${len} ${L-len}" stroke-dashoffset="${-acc}" transform="rotate(-90 100 100)"/>`;acc+=len;return el}).join('');
    $('donut').innerHTML=`<svg viewBox="0 0 200 200" class="dn"><circle cx="100" cy="100" r="70" stroke="var(--bd)" stroke-width="30"/>${segs}<text x="100" y="95" text-anchor="middle" fill="var(--mu)" stroke="none" font-size="11">Total</text><text x="100" y="114" text-anchor="middle" fill="var(--tx)" stroke="none" font-size="15" font-weight="700">${brl(tot)}</text></svg>`;
    const cls=gm==='rec'?'in':'out';
    $('glist').innerHTML=cs.map(([n,v],i)=>`<div class="it"><div class="ico" style="background:${COR[i%COR.length]}">${esc(n.charAt(0).toUpperCase())}</div><div class="t">${esc(n)}<small>${(v/tot*100).toFixed(1).replace('.',',')}%</small></div><b class="${cls}">${brl(v)}</b></div>`).join('')||'<p class="mu" style="text-align:center">Sem dados neste mês.</p>';
  }else{
    const ag=[5,4,3,2,1,0].map(i=>{const k=mAdd(M,-i),fl=fluxoMes(k);return {k,i:somaIn(fl),o:somaOut(fl)+somaPc(parcelasMes(k))}});
    const mx=Math.max(1,...ag.flatMap(a=>[a.i,a.o]));
    $('bars').innerHTML=ag.map(a=>`<div class="g" title="${lab(a.k)}: ${brl(a.i)} / ${brl(a.o)}"><div class="p"><i class="bi" style="height:${a.i/mx*100}%"></i><i class="bo" style="height:${a.o/mx*100}%"></i></div><small>${MESES[+a.k.slice(5)-1].slice(0,3)}</small></div>`).join('');
  }
}
pick('gv-seg',v=>{gv=v;render()});
pick('gm-chips',v=>{gm=v;render()});
