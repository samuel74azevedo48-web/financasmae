# Controle financeiro

App estático (HTML/CSS/JS puro) que lê e grava numa planilha do Google Sheets via Apps Script.

## Estrutura
- `index.html` – só a estrutura das telas
- `config.js` – URL do script, token e nomes das abas (edite só este)
- `css/estilo.css` – visual
- `js/` – lógica, um arquivo por assunto (ordem de carregamento no fim do index.html):
  `util` → `api` → `dados` → `planejamento` → `lancamentos` → `resumo` → `graficos` → `cartoes` → `lancar` → `nav` → `app`
- `apps-script/Code.gs` – backend (cole no Apps Script da planilha)

## Onde editar o quê
- Regra de fatura/parcelas/fechamento: `js/dados.js`
- Contas do mês, marcar como pago, editar conta: `js/planejamento.js`
- Lista de lançamentos, editar e excluir lançamento: `js/lancamentos.js`
- Saldo e blocos do Resumo: `js/resumo.js`
- Gráficos: `js/graficos.js` · Cartões (faturas em aberto, compras, cadastro): `js/cartoes.js` · regra de "em aberto": `js/dados.js` · Lançar: `js/lancar.js`
- Menu e troca de telas: `js/nav.js`
- Cores e layout: `css/estilo.css`

Os arquivos usam o mesmo escopo global (sem módulos), então o index.html precisa carregá-los nessa ordem.
Depois de publicar no GitHub Pages, use Ctrl+F5 para limpar o cache dos arquivos alterados.
