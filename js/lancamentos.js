// Lançamentos do mês (aba Fluxo): lista, edição de qualquer coluna e exclusão.
// Depende de: util.js, dados.js (D, edL), api.js (save).

const opts=(lista,atual)=>[...new Set([...lista,atual].filter(Boolean))].map(o=>`<option${o===atual?' selected':''}>${esc(o)}</option>`).join('');
const lancDe=row=>D.Fluxo.find(o=>o.row===row);

function listaLancs(rows){
  return rows.slice().sort((a,b)=>b.v[0].localeCompare(a.v[0])||b.row-a.row).map(({row,v:r})=>{
    if(row===edL)return `<div class="ed"><div class="f">
<div><label>Data</label><input type="date" id="el-data" value="${esc(r[0])}"></div>
<div><label>Tipo</label><select id="el-tipo">${opts(['Saída','Entrada'],r[3])}</select></div>
<div class="w"><label>Descrição</label><input id="el-desc" value="${esc(r[1])}"></div>
<div><label>Categoria</label><input id="el-cat" list="cats-dl" value="${esc(r[2]||'')}"></div>
<div><label>Valor (R$)</label><input type="number" step="0.01" inputmode="decimal" id="el-valor" value="${esc(r[4])}"></div>
<div class="w"><label>Natureza</label><select id="el-nat">${opts(['Extra','Fixa'],r[5])}</select></div></div>
<div class="ac"><button class="pri" onclick="salvarL(${row})">Salvar</button><button onclick="cancelarL()">Cancelar</button><button onclick="excluirL(${row})">Excluir</button></div></div>`;
    const ent=r[3]==='Entrada';
    return `<div class="it"><div class="ico" style="background:${ent?'var(--in)':'var(--out)'}">${ent?'+':'−'}</div><div class="t">${esc(r[1])}<small>${r[0].split('-').reverse().join('/')} · ${esc(r[2])} · ${esc(r[5])}</small></div><b class="${ent?'in':'out'}">${brl(r[4])}</b><button class="eb" onclick="editarL(${row})">Editar</button></div>`;
  }).join('')||'<small>Nada lançado neste mês.</small>';
}
function editarL(row){edL=row;render()}
function cancelarL(){edL=null;render()}
function salvarL(row){
  const o=lancDe(row);if(!o)return;
  const g=k=>$('el-'+k).value;
  if(!g('data')||!g('desc').trim()||g('valor')===''||+g('valor')<0){say('Preencha data, descrição e valor.');return}
  save('editFluxo',{row,antigo:{desc:o.v[1],valor:o.v[4]},data:g('data'),desc:g('desc').trim(),cat:g('cat'),tipo:g('tipo'),valor:g('valor'),nat:g('nat')});
}
function excluirL(row){
  const o=lancDe(row);if(!o)return;
  if(confirm('Excluir "'+o.v[1]+'" ('+brl(o.v[4])+') da planilha?'))save('deleteFluxo',{row,antigo:{desc:o.v[1],valor:o.v[4]}});
}
