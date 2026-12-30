// Endereços das páginas dos três primeiros cards (preencha quando existirem)
const LINKS = { historia: '', allure: '', equipe: '' };
const aviso = document.getElementById('aviso');
let tempo;
function avisar(texto) {
  aviso.textContent = texto; aviso.classList.add('on');
  clearTimeout(tempo); tempo = setTimeout(() => aviso.classList.remove('on'), 2200);
}
document.querySelectorAll('[data-link]').forEach((a) => {
  const url = LINKS[a.dataset.link];
  if (url) Object.assign(a, { href: url, target: '_blank', rel: 'noopener noreferrer' });
  else { a.href = '#'; a.onclick = (e) => { e.preventDefault(); avisar('Esta página ainda será criada'); }; }
});
const cards = [...document.querySelectorAll('.card')];
cards.forEach((card) => card.querySelector('.topo').addEventListener('click', () => {
  const abrir = !card.classList.contains('open');
  cards.forEach((c) => {
    const sim = c === card && abrir;
    c.classList.toggle('open', sim);
    c.querySelector('.topo').setAttribute('aria-expanded', sim);
  });
}));
document.getElementById('compartilhar').onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: 'Lucas do Hot', url: location.href });
    else { await navigator.clipboard.writeText(location.href); avisar('Link copiado'); }
  } catch (e) { if (e.name !== 'AbortError') avisar('Não foi possível compartilhar'); }
};

(() => {
// Cole aqui o ID do formulário criado no painel do FormSubmit.io (https://formsubmit.io/f/SEU-ID)
const FORM_ID = '';
const pf = document.getElementById('pf'), form = pf.querySelector('form'), steps = [...pf.querySelectorAll('.step')];
const err = pf.querySelector('.err'), back = pf.querySelector('[data-back]');
let n = 0, sending = false, sent = '', opener;
const val = (k) => form.elements[k].value.trim();
const valid = () => n === 0 ? !!val('proposta') : n === 1 ? !!val('expectativa') : val('nome').length >= 3 && /^[1-9]{2}9?\d{8}$/.test(val('whatsapp').replace(/\D/g, ''));
const check = () => { if (n < 3) steps[n].querySelector('.go').disabled = sending || !valid(); };
function show(i) {
  n = i; steps.forEach((s, j) => s.classList.toggle('act', j === i));
  back.style.visibility = i > 0 && i < 3 ? 'visible' : 'hidden';
  pf.querySelector('.bar i').style.width = [25, 50, 75, 100][i] + '%';
  pf.scrollTop = 0; err.textContent = ''; check();
  setTimeout(() => steps[i].querySelector('textarea,input,[data-home]')?.focus({ preventScroll: true }), 350);
}
function open(a) { opener = a; pf.inert = false; pf.classList.add('on'); document.body.style.overflow = 'hidden'; show(n === 3 ? 0 : n); }
function close() { pf.classList.remove('on'); pf.inert = true; document.body.style.overflow = ''; opener?.focus({ preventScroll: true }); }
document.getElementById('abrir').onclick = (e) => open(e.currentTarget);
pf.querySelector('[data-close]').onclick = close;
pf.querySelector('[data-home]').onclick = () => { close(); n = 0; scrollTo({ top: 0, behavior: 'smooth' }); };
back.onclick = () => { if (!sending) show(n - 1); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && pf.classList.contains('on')) close(); });
form.addEventListener('input', (e) => {
  if (e.target.name === 'whatsapp') {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11), cut = d.length > 10 ? 7 : 6;
    e.target.value = d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.slice(2, cut)}${d.length > cut ? '-' + d.slice(cut) : ''}`;
  }
  check();
});
form.onsubmit = async (e) => {
  e.preventDefault();
  if (sending || !valid()) return;
  if (n < 2) return show(n + 1);
  if (form.elements._gotcha.value) return;
  const data = { proposta: val('proposta'), expectativa: val('expectativa'), nome: val('nome'), whatsapp: val('whatsapp'), instagram: val('instagram') || 'não informado' };
  const key = JSON.stringify(data);
  if (key === sent) { err.textContent = 'Esta proposta já foi enviada.'; return; }
  if (!FORM_ID) { err.textContent = 'O envio ainda não está ativo. Sua proposta não foi enviada.'; return; }
  const label = steps[2].querySelector('.go span');
  sending = true; check(); label.textContent = 'Enviando…'; err.textContent = '';
  try {
    const r = await fetch('https://formsubmit.io/f/' + FORM_ID, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(20000) });
    const j = await r.json();
    if (!r.ok || j.ok === false || j.success === false || j.success === 'false' || j.error) throw new Error('recusado');
    sent = key; form.reset(); show(3);
  } catch {
    err.textContent = 'Não foi possível confirmar o envio. Suas respostas foram mantidas; tente novamente.';
  }
  sending = false; label.textContent = 'Enviar proposta'; check();
};
})();
