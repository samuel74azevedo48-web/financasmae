// Tela Cartões: faturas em aberto, compras, parcelas do mês e cadastro de cartões.
// Depende de: util.js, dados.js (faturasAbertas, infoCompra, parcelasMes), api.js (save).

const corCartao=n=>{const i=D.Cartoes.findIndex(o=>String(o.v[0])===String(n));return COR[(i<0?8:i)%COR.length]};

function linhaCompra({v:r}){
  const i=infoCompra(r),cart=r[6]||'Sem cartão';
  return `<div class="it"><div class="ico" style="background:${corCartao(cart)}">${esc(String(cart).charAt(0).toUpperCase())}</div><div class="t">${esc(r[1])}<small>${r[0].split('-').reverse().join('/')} · ${esc(cart)} · ${esc(r[2])}</small><small>${i.n}x de ${brl(r[5])} · ${i.restam?`restam ${i.restam} (${brl(i.restante)})`:'quitada'}</small></div><b>${brl(r[3])}</b></div>`;
}
function renderCart(){
  ['aberto','compras','mes','cartoes'].forEach(k=>$('c-'+k).hidden=cv!==k);
  // faturas em aberto
  const F=faturasAbertas(),tot=F.reduce((s,f)=>s+f.total,0),mAt=mesAtual();
  $('fa-tri').innerHTML=`<div><small>Total em aberto</small><b class="out">${brl(tot)}</b></div><div><small>Meses a pagar</small><b>${F.length}</b></div><div><small>Próxima fatura</small><b>${F.length?brl(F[0].total):'—'}</b></div>`;
  $('fa-list').innerHTML=F.map(f=>`<div class="mon"><div class="mh"><span>${lab(f.m)}${f.m===mAt?' <small>(mês atual)</small>':''}</span><b class="out">${brl(f.total)}</b></div>`+f.cartoes.map(([n,v])=>{const c=cartaoDe(n);return `<div class="it"><div class="t">${esc(n)}<small>${c?'vence dia '+c.v[2]:'cartão não cadastrado'}</small></div><b>${brl(v)}</b></div>`}).join('')+'</div>').join('')||'<small>Nenhuma fatura em aberto.</small>';
  // compras
  const rows=D.Credito.slice().sort((a,b)=>b.v[0].localeCompare(a.v[0])||b.row-a.row);
  const ab=rows.filter(o=>infoCompra(o.v).restam>0),qt=rows.filter(o=>infoCompra(o.v).restam===0);
  $('co-tri').innerHTML=`<div><small>Em aberto</small><b>${ab.length}</b></div><div><small>Valor restante</small><b class="out">${brl(ab.reduce((s,o)=>s+infoCompra(o.v).restante,0))}</b></div><div><small>Quitadas</small><b>${qt.length}</b></div>`;
  $('co-list').innerHTML=ab.map(linhaCompra).join('')||'<small>Nenhuma compra em aberto.</small>';
  $('co-nq').textContent=qt.length;
  $('co-q').innerHTML=qt.map(linhaCompra).join('')||'<small>Nenhuma compra quitada.</small>';
  // parcelas do mês selecionado
  const pc=parcelasMes(M);
  $('cl-tot').textContent=pc.length?'· total: '+brl(somaPc(pc)):'';
  $('cl').innerHTML=pc.map(p=>`<div class="it"><div class="t">${esc(p.desc)}<small>${esc(p.cat)} · ${esc(p.cartao)} · parcela ${p.k}/${p.n}</small></div><b class="out">${brl(p.v)}</b></div>`).join('')||'<small>Sem parcelas neste mês.</small>';
  // meus cartões
  $('cartoes').innerHTML=D.Cartoes.map(({v},i)=>`<div class="it"><div class="ico" style="background:${COR[i%COR.length]}">${esc(String(v[0]).charAt(0).toUpperCase())}</div><div class="t">${esc(v[0])}<small>fecha dia ${v[1]} · vence dia ${v[2]}</small></div></div>`).join('')||'<small>Nenhum cartão cadastrado.</small>';
}
pick('cv-chips',v=>{cv=v;ajustaMbar();render()});
$('k-ok').onclick=()=>need('k-nome','k-fech','k-venc')&&save('addCartao',{nome:$('k-nome').value.trim(),fech:$('k-fech').value,venc:$('k-venc').value},['k-nome','k-fech','k-venc']);
