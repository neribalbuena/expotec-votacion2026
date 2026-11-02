const API_URL = 'https://expotec-votacion2026.onrender.com';
const KEY = 'expotec_code';
const STAND = window.STAND || null;

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const urlCode = (params.get('code') || '').trim().toUpperCase();

function load() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
function save(c) { try { localStorage.setItem(KEY, c); } catch (e) {} }
function clearCode() { try { localStorage.removeItem(KEY); } catch (e) {} }

let code = urlCode || load();
let state = null;

if (urlCode) {
  save(urlCode);
  params.delete('code');
  const qs = params.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function show(...nodes) { app.replaceChildren(...nodes); }

async function api(path, opts) {
  const r = await fetch(API_URL + path, opts);
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

function askCode(message) {
  const input = el('input');
  input.placeholder = 'EXPOTEC-XXXXXX';
  const btn = el('button', 'Entrar');
  btn.onclick = () => {
    const c = input.value.trim().toUpperCase();
    if (c) { code = c; save(c); start(); }
  };
  show(el('h1', 'Expotec 2026'),
       el('p', 'Escaneá el QR personal que te dieron, o escribí tu código:', 'muted'),
       input, btn, el('div', message || '', 'msg err'));
}

async function start() {
  if (!code) return askCode();
  show(el('p', 'Cargando... (la primera vez puede tardar hasta 1 minuto)'));
  try {
    const { status, data } = await api('/api/status/' + encodeURIComponent(code));
    if (status !== 200 || !data.valid) { clearCode(); code = ''; return askCode('Código inválido'); }
    state = data;
    render();
  } catch (e) {
    const btn = el('button', 'Reintentar');
    btn.onclick = start;
    show(el('p', 'No se pudo conectar. Probá de nuevo.', 'err'), btn);
  }
}

function render(message, ok) {
  const n = state.credits;
  const nodes = [];
  if (STAND) {
    nodes.push(el('h1', STAND.name));
    if (STAND.description) nodes.push(el('p', STAND.description, 'desc'));
  } else {
    nodes.push(el('h1', 'Expotec 2026'));
  }
  nodes.push(el('div', n === 1 ? 'Tenés 1 voto' : 'Tenés ' + n + ' votos', 'credits'));

  if (!STAND) {
    nodes.push(el('p', 'Escaneá el QR de un stand para votarlo.', 'muted'));
    if (state.votedStands.length)
      nodes.push(el('p', 'Stands votados: ' + state.votedStands.length, 'muted'));
  } else {
    const already = state.votedStands.includes(STAND.id);
    const btn = el('button', already ? 'Ya votaste este stand' : n === 0 ? 'Sin votos' : 'Votar por este stand');
    btn.disabled = already || n === 0;
    btn.onclick = () => vote(btn);
    nodes.push(btn);
  }
  nodes.push(el('div', message || '', 'msg ' + (ok ? 'ok' : 'err')));
  show(...nodes);
}

async function vote(btn) {
  btn.disabled = true;
  try {
    const { data } = await api('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, standId: STAND.id })
    });
    if (data.ok) {
      state.credits = data.credits;
      state.votedStands.push(STAND.id);
      render('¡Voto registrado! Gracias.', true);
    } else {
      const s = await api('/api/status/' + encodeURIComponent(code));
      if (s.data.valid) state = s.data;
      render(data.message || 'No se pudo votar', false);
    }
  } catch (e) {
    render('Error de conexión, probá de nuevo', false);
  }
}

start();