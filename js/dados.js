// Estado do app (dados lidos, mês selecionado, aba atual) e cálculos: parcelas do cartão, fechamento, somas.
// Para mudar regra de fatura/parcelas, edite aqui.

let D={Fluxo:[],Planejamento:[],Credito:[],Cartoes:[]};
let M=ym(hoje()),scr='home',hv='fx',gv='pie',gm='cat',busy=false,edL=null; // edL: linha do Fluxo em edição
const mIdx=m=>{const [y,mo]=m.split('-').map(Number);return y*12+mo-1};
const mAdd=(m,d)=>{const x=mIdx(m)+d;return Math.floor(x/12)+'-'+pad(x%12+1)};
const cartaoDe=nome=>D.Cartoes.find(o=>String(o.v[0])===String(nome));
// mês da 1ª parcela: compra feita depois do dia de fechamento cai na fatura seguinte
const inicio=r=>{const [y,mo,d]=String(r[0]).slice(0,10).split('-').map(Number);const c=cartaoDe(r[6]),f=c?+c.v[1]||0:0;return y*12+mo-1+(f&&d>f?1:0)};
function parcelasMes(m){
  const t=mIdx(m);
  return D.Credito.flatMap(({v:r})=>{const k=t-inicio(r);return k>=0&&k<r[4]?[{desc:r[1],cat:r[2],v:+r[5],k:k+1,n:+r[4],cartao:r[6]||'Sem cartão'}]:[]});
}
const fluxoMesRows=m=>D.Fluxo.filter(({v})=>ym(v[0])===m); // com o nº da linha da planilha
const fluxoMes=m=>D.Fluxo.filter(({v})=>ym(v[0])===m).map(o=>o.v);
const somaIn=fl=>fl.filter(r=>r[3]==='Entrada').reduce((s,r)=>s+ +r[4],0);
const somaOut=fl=>fl.filter(r=>r[3]!=='Entrada').reduce((s,r)=>s+ +r[4],0);
const somaPc=pc=>pc.reduce((s,p)=>s+p.v,0);
