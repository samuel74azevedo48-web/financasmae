// Tela Lançar: receita/despesa (Fluxo) e compra no cartão (Credito).

function renderLanc(){
  const sel=$('l-conta'),cv=sel.value;
  sel.innerHTML='<option value="">— lançamento avulso —</option>'+D.Planejamento.map(({row,v})=>`<option value="${row}">${esc(v[0])} (dia ${v[1]})</option>`).join('');
  sel.value=cv;
  const cc=$('c-cartao'),kv=cc.value;
  cc.innerHTML=D.Cartoes.length?D.Cartoes.map(({v})=>`<option>${esc(v[0])}</option>`).join(''):'<option value="">— cadastre um cartão em Cartões —</option>';
  if(kv)cc.value=kv;
  const cats=new Set([...D.Fluxo.map(o=>o.v[2]),...D.Planejamento.map(o=>o.v[4]),...D.Credito.map(o=>o.v[2])].filter(Boolean));
  $('cats-dl').innerHTML=[...cats].map(c=>`<option value="${esc(c)}">`).join('');
}
pick('lv-seg',v=>{$('f-mov').hidden=v!=='mov';$('f-cc').hidden=v!=='cc'});
$('l-ok').onclick=()=>need('l-data','l-desc','l-valor')&&save('addFluxo',{data:$('l-data').value,desc:$('l-desc').value,cat:$('l-cat').value,tipo:$('l-tipo').value,valor:$('l-valor').value,nat:$('l-nat').value},['l-desc','l-valor','l-conta']);
$('c-ok').onclick=()=>need('c-data','c-desc','c-total','c-n','c-cartao')&&save('addCredito',{data:$('c-data').value,desc:$('c-desc').value,cat:$('c-cat').value,total:$('c-total').value,parcelas:$('c-n').value,cartao:$('c-cartao').value},['c-desc','c-total']);
$('l-conta').onchange=e=>{
  const o=D.Planejamento.find(o=>String(o.row)===e.target.value);if(!o)return;
  $('l-desc').value=o.v[0];$('l-cat').value=o.v[4]||'';$('l-valor').value=o.v[2]||'';$('l-tipo').value='Saída';$('l-nat').value='Fixa';
};
['c-total','c-n'].forEach(i=>$(i).oninput=()=>{const t=+$('c-total').value,n=Math.max(1,parseInt($('c-n').value)||1);$('c-prev').textContent=t?`${n}x de ${brl(Math.round(t/n*100)/100)}`:''});
