// Tela Resumo: saldo, lançamentos do mês (com somas), faturas e o bloco compacto do Planejamento.

function renderHome(){
  const fl=fluxoMes(M),ent=somaIn(fl),sai=somaOut(fl),fat=somaPc(parcelasMes(M)),saldo=ent-sai-fat;
  $('hero').innerHTML=`<span>Saldo do mês</span><b class="big ${saldo<0?'out':'in'}">${brl(saldo)}</b><div class="tri"><div><small>Entradas</small><b class="in">${brl(ent)}</b></div><div><small>Saídas</small><b class="out">${brl(sai)}</b></div><div><small>Fatura</small><b class="out">${brl(fat)}</b></div></div>`;
  ['fx','ft','ls'].forEach(k=>$('h-'+k).hidden=hv!==k);
  $('list').innerHTML=listaLancs(fluxoMesRows(M));
  $('ls-tot').innerHTML=`<span class="in">Entradas ${brl(ent)}</span><span class="out">Gastos ${brl(sai)}</span>`;
  if(scr==='home'){const P=planDados();$('pl-tri').innerHTML=triPlan(P);$('fx').innerHTML=planLinhas(P,false)}
  // faturas
  const g={};D.Cartoes.forEach(({v})=>g[v[0]]=0);
  parcelasMes(M).forEach(p=>g[p.cartao]=(g[p.cartao]||0)+p.v);
  const tot=Object.values(g).reduce((a,x)=>a+x,0);
  $('fat-tot').textContent=tot?'· a pagar: '+brl(tot):'';
  $('ft').innerHTML=Object.entries(g).map(([n,v],i)=>{const c=cartaoDe(n);return `<div class="it"><div class="ico" style="background:${COR[i%COR.length]}">${esc(n.charAt(0).toUpperCase())}</div><div class="t">${esc(n)}<small>${c?`fecha dia ${c.v[1]} · vence dia ${c.v[2]}`:'compras sem cartão cadastrado'}</small></div><b class="out">${brl(v)}</b></div>`}).join('')||'<small>Nenhum cartão cadastrado. Cadastre na aba Cartões.</small>';
}
$('goplan').onclick=()=>go('contas');
pick('hv-chips',v=>{hv=v;render()});
