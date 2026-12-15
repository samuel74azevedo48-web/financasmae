// Navegação: render() geral, troca de telas (go), barra de mês e botões do menu.
// Para incluir uma nova tela: adicione em TIT, crie a <section id="s-..."> no index.html e inclua o render dela em render().

function render(){
  $('m-lab').textContent=lab(M);
  [renderHome,renderGraf,renderContas,renderLanc,renderCart].forEach(f=>{try{f()}catch(e){say('Erro ao montar a tela: '+e.message,6000)}});
}
const TIT={home:'Resumo',contas:'Planejamento',lanc:'Novo lançamento',cart:'Cartões',graf:'Gráficos'};
// a barra de mês só aparece onde o mês importa (em Cartões, só na aba Parcelas do mês)
const ajustaMbar=()=>{$('mbar').hidden=!(['home','graf','contas'].includes(scr)||(scr==='cart'&&cv==='mes'))};
function go(s){
  scr=s;edL=null;
  document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!=='s-'+s);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));
  $('title').textContent=TIT[s];
  $('back').classList.toggle('inv',s==='home');
  ajustaMbar();
  $('scroll').scrollTop=0;
  render();
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.s));
$('back').onclick=()=>go('home');
$('m-prev').onclick=()=>{M=mAdd(M,-1);edL=null;render()};
$('m-next').onclick=()=>{M=mAdd(M,1);edL=null;render()};
