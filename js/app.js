// Inicialização: carrega os dados da planilha e abre a tela Resumo. Deve ser o ÚLTIMO script carregado.

function carregar(){
  say('Carregando…',0);
  run('getData').then(d=>{D=clean(d);render();say(info(d),4000)}).catch(e=>say('Erro: '+(e.message||e),6000));
}
$('reload').onclick=carregar;
['l-data','c-data'].forEach(i=>$(i).value=hoje());
go('home');carregar();
