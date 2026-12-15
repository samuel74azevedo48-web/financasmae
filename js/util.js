// Funções utilitárias usadas por todas as telas (formatação, datas, cores, aviso temporário, validação de formulário, chips).
// Não depende de nenhum outro arquivo.

const $=id=>document.getElementById(id);
const brl=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ym=s=>String(s).slice(0,7);
const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const lab=k=>MESES[+k.slice(5,7)-1]+' '+k.slice(0,4);
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const COR=['#2f9bd8','#8e44ad','#e67e22','#e5484d','#2ecc71','#f1c40f','#16a085','#e84393','#636e72','#6c5ce7'];
// mensagem temporária (ms=0 mantém até a próxima mensagem)
let tm;
function say(t,ms){const m=$('msg');clearTimeout(tm);m.textContent=t;m.classList.toggle('on',!!t);if(t&&ms!==0)tm=setTimeout(()=>m.classList.remove('on'),ms||3000)}
const need=(...ids)=>ids.every(i=>$(i).value!=='')||(say('Preencha todos os campos.'),false);
function pick(id,cb){
  const bs=document.querySelectorAll('#'+id+' button');
  bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.classList.toggle('on',x===b));cb(b.dataset.v)});
}
