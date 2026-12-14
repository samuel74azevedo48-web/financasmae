// ===== Configuração do app =====
// Para mudar planilha, URL do script ou nomes das abas, edite só este arquivo.
window.CONFIG = {
  // URL do app da web do Apps Script (Implantar → Gerenciar implantações). Termina em /exec
  SCRIPT_URL: 'COLE_AQUI_A_URL_DO_APP_DA_WEB',

  // Mesmo valor da propriedade de script TOKEN (Configurações do projeto → Propriedades do script)
  TOKEN: 'COLE_AQUI_O_TOKEN',

  // Nomes das abas na planilha (mude só se renomear as abas)
  ABAS: {
    Fluxo: 'Fluxo',
    Planejamento: 'Planejamento',
    Credito: 'Credito',
    Cartoes: 'Cartoes'   // nova aba: lista de cartões (criada automaticamente)
  }
};
