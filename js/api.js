// Comunicação com o Apps Script (config.js → fetch) e função save() usada por todos os formulários.
// Depende de: util.js, dados.js (D, busy) e nav.js (render) em tempo de execução.

const C=window.CONFIG||{};
const run=async(fn,data)=>{
  if(!C.SCRIPT_URL||C.SCRIPT_URL.startsWith('COLE_AQUI'))throw new Error('Configure SCRIPT_URL no arquivo config.js');
  const r=await fetch(C.SCRIPT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:fn,data,token:C.TOKEN,abas:C.ABAS})});
  const j=await r.json();
  if(!j.ok)throw new Error(j.error||'Falha na API');
  return j.data;
};
const okData=o=>/^\d{4}-\d{2}-\d{2}/.test(String(o.v[0]));
const clean=d=>({Fluxo:(d.Fluxo||[]).filter(okData),Planejamento:d.Planejamento||[],Credito:(d.Credito||[]).filter(okData),Cartoes:d.Cartoes||[]});
const info=d=>{const bad=(d.Fluxo||[]).length-clean(d).Fluxo.length;return `Lido da planilha: ${(d.Planejamento||[]).length} conta(s) fixa(s), ${(d.Fluxo||[]).length} lançamento(s), ${(d.Credito||[]).length} compra(s) no cartão.`+(bad?` ${bad} lançamento(s) com data inválida foram ignorados.`:'')};
async function save(fn,payload,reset){
  if(busy)return;busy=true;
  say('Salvando…',0);
  try{const r=await run(fn,payload);D=clean(r);edL=null;render();(reset||[]).forEach(id=>$(id).value='');say('Salvo na planilha ✓',2500)}
  catch(e){say('Erro: '+(e.message||e),6000)}
  finally{busy=false}
}
