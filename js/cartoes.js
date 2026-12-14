// Tela Cartões: parcelas do mês e cadastro de cartões.

function renderCart(){
  const pc=parcelasMes(M);
  $('cl-tot').textContent=pc.length?'· total: '+brl(somaPc(pc)):'';
  $('cl').innerHTML=pc.map(p=>`<div class="it"><div class="t">${esc(p.desc)}<small>${esc(p.cat)} · ${esc(p.cartao)} · parcela ${p.k}/${p.n}</small></div><b class="out">${brl(p.v)}</b></div>`).join('')||'<small>Sem parcelas neste mês.</small>';
  $('cartoes').innerHTML=D.Cartoes.map(({v},i)=>`<div class="it"><div class="ico" style="background:${COR[i%COR.length]}">${esc(String(v[0]).charAt(0).toUpperCase())}</div><div class="t">${esc(v[0])}<small>fecha dia ${v[1]} · vence dia ${v[2]}</small></div></div>`).join('')||'<small>Nenhum cartão cadastrado.</small>';
}
$('k-ok').onclick=()=>need('k-nome','k-fech','k-venc')&&save('addCartao',{nome:$('k-nome').value.trim(),fech:$('k-fech').value,venc:$('k-venc').value},['k-nome','k-fech','k-venc']);
