// Planejamento: cálculo (planDados), linhas do Resumo e da aba Planejamento, editar, marcar como pago, excluir, nova conta.

// Planejamento do mês: contas pendentes + faturas dos cartões (pagas saem da lista)
function planDados(){
  const pagoVal={};
  fluxoMes(M).filter(r=>r[5]==='Fixa').forEach(r=>{const k=String(r[1]).trim().toLowerCase();pagoVal[k]=(pagoVal[k]||0)+ +r[4]});
  const pend=[],pagas=[];
  D.Planejamento.forEach(o=>{const k=String(o.v[0]).trim().toLowerCase();k in pagoVal?pagas.push({...o,pago:pagoVal[k]}):pend.push(o)});
  const g={};parcelasMes(M).forEach(p=>g[p.cartao]=(g[p.cartao]||0)+p.v);
  const fats=Object.entries(g).filter(([,v])=>v>0).map(([n,v])=>{const c=cartaoDe(n);return {nome:n,v,fech:c?c.v[1]:null,venc:c?+c.v[2]||99:99}});
  return {pend,pagas,fats,tc:pend.reduce((a,o)=>a+(+o.v[2]||0),0),tf:fats.reduce((a,f)=>a+f.v,0)};
}
const triPlan=P=>`<div><small>Contas</small><b>${brl(P.tc)}</b></div><div><small>Cartões</small><b>${brl(P.tf)}</b></div><div><small>Total</small><b class="out">${brl(P.tc+P.tf)}</b></div>`;
function planLinhas(P,full){
  const hj=hoje(),mAtual=ym(hj),diaHj=+hj.slice(8);
  const its=[...P.pend.map(o=>({dia:+o.v[1]||99,o})),...P.fats.map(f=>({dia:f.venc,f}))].sort((a,b)=>a.dia-b.dia);
  return its.map((x,i)=>{
    if(x.f){const f=x.f;return `<div class="it"><div class="ico" style="background:${COR[(i+3)%COR.length]}">${esc(f.nome.charAt(0).toUpperCase())}</div><div class="t">Fatura ${esc(f.nome)}<small>${f.fech!=null?`fecha dia ${f.fech} · vence dia ${f.venc}`:'compras sem cartão cadastrado'}</small></div><b class="out">${brl(f.v)}</b></div>`}
    const {row,v}=x.o,atras=M<mAtual||(M===mAtual&&+v[1]<diaHj);
    if(full)return `<div class="ed">${atras?'<small class="out">Atrasada</small>':''}<div class="f">
<div class="w"><label>Nome</label><input id="ed-${row}-nome" value="${esc(v[0])}"></div>
<div><label>Valor (R$)</label><input type="number" step="0.01" inputmode="decimal" id="ed-${row}-valor" value="${esc(v[2]??'')}"></div>
<div><label>Vencimento (dia)</label><input type="number" min="1" max="31" id="ed-${row}-dia" value="${esc(v[1])}"></div>
<div class="w"><label>Categoria</label><input id="ed-${row}-cat" list="cats-dl" value="${esc(v[4]||'')}"></div></div>
<div class="ac"><button onclick="salvarConta(${row})">Salvar</button><button class="pri" onclick="pagarFull(${row})">Marcar como pago</button><button onclick="excluir(${row})">Excluir</button></div></div>`;
    return `<div class="it cx"><div class="ico" style="background:${COR[i%COR.length]}">${esc(String(v[0]).charAt(0).toUpperCase())}</div><div class="t">${esc(v[0])}<small class="${atras?'out':''}">vence dia ${v[1]}${v[4]?' · '+esc(v[4]):''}${atras?' · atrasada':''}</small></div><span class="ac"><input type="number" step="0.01" value="${esc(v[2]??'')}" id="pg-${row}" aria-label="Valor"> <button class="pri" onclick="pagar(${row},${+v[1]||1})">Marcar como pago</button></span></div>`;
  }).join('')||'<small>Nada a pagar neste mês.</small>';
}
function renderContas(){
  if(scr!=='contas')return;
  const P=planDados();
  $('pl-tri2').innerHTML=triPlan(P);
  $('pl-list').innerHTML=planLinhas(P,true);
  $('pl-np').textContent=P.pagas.length;
  $('pl-pg').innerHTML=P.pagas.map(o=>`<div class="it"><div class="t">${esc(o.v[0])}<small>${esc(o.v[4]||'')} · vencimento dia ${o.v[1]}</small></div><b class="in">Pago ✓ ${brl(o.pago)}</b></div>`).join('')||'<small>Nenhuma conta paga neste mês.</small>';
}
const nomeDe=row=>(D.Planejamento.find(o=>o.row===row)||{v:['']}).v[0];
function pagarCom(row,v,dia){
  if(v===''||+v<0){say('Informe o valor (use 0 se não tiver a conta neste mês).');return}
  const h=hoje();let data=h;
  if(M!==ym(h)){const ult=new Date(+M.slice(0,4),+M.slice(5),0).getDate();data=M+'-'+pad(Math.min(dia,ult))}
  save('pagarConta',{row,nome:nomeDe(row),valor:v,mes:M,data});
}
const pagar=(row,dia)=>pagarCom(row,$('pg-'+row).value,dia);
function salvarConta(row){
  const g=k=>$('ed-'+row+'-'+k).value;
  if(!g('nome').trim()||g('dia')===''||g('valor')===''){say('Preencha nome, valor e vencimento.');return}
  save('editConta',{row,nomeAntigo:nomeDe(row),nome:g('nome').trim(),dia:g('dia'),valor:g('valor'),cat:g('cat')});
}
function pagarFull(row){
  const o=D.Planejamento.find(o=>o.row===row);if(!o)return;
  const g=k=>$('ed-'+row+'-'+k).value;
  if(g('nome').trim()!==String(o.v[0])||+g('dia')!==+o.v[1]||g('cat')!==String(o.v[4]||'')){say('Salve as alterações antes de marcar como pago.');return}
  pagarCom(row,g('valor'),+o.v[1]);
}
function excluir(row){
  if(confirm('Excluir "'+nomeDe(row)+'" do planejamento? Ela deixará de aparecer nos próximos meses.'))save('deleteConta',{row,nome:nomeDe(row)});
}
$('p-ok').onclick=()=>need('p-nome','p-dia','p-valor')&&save('addConta',{nome:$('p-nome').value,dia:$('p-dia').value,valor:$('p-valor').value,cat:$('p-cat').value},['p-nome','p-dia','p-valor']);
