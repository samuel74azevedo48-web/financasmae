// ===== Backend (Apps Script) — API JSON para o app hospedado no GitHub =====
// Se este script NÃO for vinculado à planilha (Extensões → Apps Script dentro dela),
// preencha o ID da planilha (trecho entre /d/ e /edit na URL):
const SPREADSHEET_ID = '';

const HDR = {
  Fluxo: ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor', 'Natureza'],
  Planejamento: ['Conta', 'Dia vencimento', 'Valor último mês', 'Último mês pago', 'Categoria'],
  Credito: ['Data compra', 'Descrição', 'Categoria', 'Valor total', 'Parcelas', 'Valor parcela', 'Cartão'],
  Cartoes: ['Cartão', 'Dia fechamento', 'Dia vencimento']
};
const DEFAULT_ABAS = { Fluxo: 'Fluxo', Planejamento: 'Planejamento', Credito: 'Credito', Cartoes: 'Cartoes' };
let ABAS = DEFAULT_ABAS; // nomes reais das abas (vêm do config.js)

const ACTIONS = { getData, addFluxo, addCredito, addConta, addCartao, pagarConta, editConta, deleteConta, editFluxo, deleteFluxo };

function doGet() {
  return json_({ ok: true, msg: 'API do controle financeiro no ar. Use POST.' });
}

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || b.token !== token) throw new Error('Token inválido ou não configurado.');
    if (!ACTIONS[b.action]) throw new Error('Ação desconhecida: ' + b.action);
    ABAS = Object.assign({}, DEFAULT_ABAS, b.abas || {});
    return json_({ ok: true, data: ACTIONS[b.action](b.data) });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(role) {
  const ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  const name = ABAS[role];
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    s.getRange(1, 1, 1, HDR[role].length).setValues([HDR[role]]).setFontWeight('bold');
    s.setFrozenRows(1);
    if (role === 'Planejamento') s.getRange('D:D').setNumberFormat('@'); // mantém "2026-12" como texto
  }
  // planilhas Credito criadas antes do suporte a vários cartões: acrescenta o cabeçalho da coluna G
  if (role === 'Credito' && typeof s.getRange(1, 1).getValue() === 'string' && !s.getRange(1, 7).getValue()) {
    s.getRange(1, 7).setValue('Cartão').setFontWeight('bold');
  }
  return s;
}

function toDate_(iso) {
  const p = iso.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

function append_(role, row, dateCols, moneyCols) {
  const s = sheet_(role);
  s.appendRow(row);
  const r = s.getLastRow();
  (dateCols || []).forEach(c => s.getRange(r, c).setNumberFormat('dd/mm/yyyy'));
  (moneyCols || []).forEach(c => s.getRange(r, c).setNumberFormat('R$ #,##0.00'));
}

// Lê as 3 abas. Datas viram "aaaa-mm-dd"; "row" é a linha real na planilha.
// A 1ª linha só é descartada se for cabeçalho (linha sem números nem datas).
function getData() {
  const tz = Session.getScriptTimeZone(), out = {};
  Object.keys(HDR).forEach(n => {
    const vals = sheet_(n).getDataRange().getValues();
    const first = vals.length && !vals[0].some(x => typeof x === 'number' || x instanceof Date) ? 1 : 0;
    const norm = (x, i) => {
      if (x instanceof Date) return Utilities.formatDate(x, tz, 'yyyy-MM-dd');
      if (i === 0 && n !== 'Planejamento' && typeof x === 'string') { // data digitada como texto dd/mm/aaaa
        const m = x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
      }
      return x;
    };
    out[n] = vals.slice(first)
      .map((r, i) => ({ row: i + first + 1, v: r.map(norm) }))
      .filter(o => o.v[0] !== '');
  });
  return out;
}

function addFluxo(d) {
  append_('Fluxo', [toDate_(d.data), d.desc, d.cat, d.tipo, Number(d.valor), d.nat], [1], [5]);
  return getData();
}

// Registra o valor total + nº de parcelas e já grava o valor calculado da parcela.
function addCredito(d) {
  const total = Number(d.total), n = Math.max(1, parseInt(d.parcelas, 10) || 1);
  const parcela = Math.round(total / n * 100) / 100;
  append_('Credito', [toDate_(d.data), d.desc, d.cat, total, n, parcela, d.cartao || ''], [1], [4, 6]);
  return getData();
}

function addCartao(d) {
  append_('Cartoes', [d.nome, Number(d.fech), Number(d.venc)], [], []);
  return getData();
}

function addConta(d) {
  append_('Planejamento', [d.nome, Number(d.dia), Number(d.valor), '', d.cat], [], [3]);
  return getData();
}

// Marca a conta como paga no mês, atualiza o último valor e lança a saída no Fluxo.
function pagarConta(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_('Planejamento');
    const r = s.getRange(d.row, 1, 1, 5).getValues()[0];
    check_(r, d);
    const ult = r[3] instanceof Date ? Utilities.formatDate(r[3], Session.getScriptTimeZone(), 'yyyy-MM') : String(r[3]).slice(0, 7);
    if ((!ult || d.mes >= ult) && Number(d.valor) > 0) { // valor 0 = "não tenho esta conta neste mês": não altera o Planejamento // não "volta no tempo" o último mês pago
      s.getRange(d.row, 3).setValue(Number(d.valor)).setNumberFormat('R$ #,##0.00'); // novo valor também no Planejamento
      s.getRange(d.row, 4).setNumberFormat('@').setValue(d.mes);
    }
    append_('Fluxo', [toDate_(d.data), r[0], r[4], 'Saída', Number(d.valor), 'Fixa'], [1], [5]);
  } finally {
    lock.releaseLock();
  }
  return getData();
}

// Segurança: confere se a linha ainda é a mesma conta (a planilha pode ter mudado em outro aparelho).
function check_(row, d) {
  if (d.nome !== undefined && String(row[0]) !== String(d.nome)) throw new Error('A planilha foi alterada. Recarregue a página.');
}

// Remove a conta do Planejamento (ela deixa de reaparecer nos meses seguintes).
function deleteConta(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_('Planejamento');
    check_(s.getRange(d.row, 1, 1, 5).getValues()[0], d);
    s.deleteRow(d.row);
  } finally {
    lock.releaseLock();
  }
  return getData();
}

// Edita nome, vencimento, valor e categoria de uma conta do Planejamento.
// Se o nome mudar, também atualiza o nome nos lançamentos fixos já gravados no Fluxo.
function editConta(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_('Planejamento');
    check_(s.getRange(d.row, 1, 1, 5).getValues()[0], { nome: d.nomeAntigo });
    s.getRange(d.row, 1, 1, 3).setValues([[d.nome, Number(d.dia), Number(d.valor)]]);
    s.getRange(d.row, 3).setNumberFormat('R$ #,##0.00');
    s.getRange(d.row, 5).setValue(d.cat || '');
    if (String(d.nome).trim() !== String(d.nomeAntigo).trim()) {
      const f = sheet_('Fluxo'), n = f.getLastRow();
      if (n > 1) {
        const vals = f.getRange(2, 1, n - 1, 6).getValues();
        let mudou = false;
        vals.forEach(r => { if (String(r[1]).trim() === String(d.nomeAntigo).trim() && r[5] === 'Fixa') { r[1] = d.nome; mudou = true; } });
        if (mudou) f.getRange(2, 2, n - 1, 1).setValues(vals.map(r => [r[1]]));
      }
    }
  } finally {
    lock.releaseLock();
  }
  return getData();
}

// Segurança: confere se a linha do Fluxo ainda é o mesmo lançamento (descrição e valor) antes de alterar/excluir.
function chkFluxo_(r, d) {
  if (String(r[1]).trim() !== String(d.antigo.desc).trim() || Number(r[4]) !== Number(d.antigo.valor)) {
    throw new Error('A planilha foi alterada. Recarregue a página.');
  }
}

// Altera qualquer coluna de um lançamento do Fluxo.
function editFluxo(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_('Fluxo');
    chkFluxo_(s.getRange(d.row, 1, 1, 6).getValues()[0], d);
    s.getRange(d.row, 1, 1, 6).setValues([[toDate_(d.data), d.desc, d.cat || '', d.tipo, Number(d.valor), d.nat]]);
    s.getRange(d.row, 1).setNumberFormat('dd/mm/yyyy');
    s.getRange(d.row, 5).setNumberFormat('R$ #,##0.00');
  } finally {
    lock.releaseLock();
  }
  return getData();
}

// Exclui a linha do lançamento da planilha Fluxo.
function deleteFluxo(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_('Fluxo');
    chkFluxo_(s.getRange(d.row, 1, 1, 6).getValues()[0], d);
    s.deleteRow(d.row);
  } finally {
    lock.releaseLock();
  }
  return getData();
}
