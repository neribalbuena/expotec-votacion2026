/* =====================================================================
   ESTADO DE LA PÁGINA (todo viene del servidor, nada se guarda en el celular)
   ===================================================================== */
let codigo = null;               // código del QR (?c=XXXXX)
let stands = [];                 // [{ id, nombre, categoria }]
let votos = [];                  // [{ standId, segundosRestantes }] en orden de emisión
let standElegido = null;         // stand que se está por confirmar
let enviando = false;            // evita doble toque al confirmar
let timerBanner = null;

function leerCodigo() {
  const c = new URLSearchParams(window.location.search).get('c');
  if (c && c.trim()) return c.trim().toUpperCase();
  return CONFIG.USAR_DATOS_FALSOS ? CONFIG.CODIGO_DEMO : null;
}

function nombreDeStand(id) {
  const s = stands.find(x => x.id === id);
  return s ? s.nombre : 'Stand ' + id;
}

/* ================= NAVEGACIÓN ================= */
function navigateToScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
  }

  if (screenId === 'screen-stand-list') {
    const searchInput = document.getElementById('search-stands');
    searchInput.value = '';
    filterStands('');
    setTimeout(() => searchInput.focus(), 150);
  }
}

function handleVotesCardClick() {
  // Si ya están los 3 votos usados, el recuadro no abre la lista
  if (votos.length >= 3) return;
  navigateToScreen('screen-stand-list');
}

/* ================= MENSAJES DE ERROR ================= */
function mostrarError(mensaje) {
  const banner = document.getElementById('error-banner');
  banner.textContent = mensaje;
  banner.classList.add('active');
  clearTimeout(timerBanner);
  timerBanner = setTimeout(() => banner.classList.remove('active'), 6000);
}

function mostrarPantallaError(mensaje) {
  document.getElementById('error-screen-text').textContent = mensaje;
  navigateToScreen('screen-error');
}

/* ================= RENDERIZADO ================= */
function updateMyVotesView() {
  const allVoted = votos.length >= 3;

  for (let i = 0; i < 3; i++) {
    const row = document.getElementById(`row-vote-${i + 1}`);
    const statusEl = document.getElementById(`status-vote-${i + 1}`);
    const voto = votos[i];
    statusEl.textContent = '';

    const chip = document.createElement('span');
    if (voto) {
      const nombre = nombreDeStand(voto.standId);
      row.classList.add('voted');
      chip.className = 'status-voted';
      chip.title = nombre;
      chip.textContent = nombre;
    } else {
      row.classList.remove('voted');
      chip.className = 'status-empty';
      chip.textContent = 'Sin votar';
    }
    statusEl.appendChild(chip);
  }

  const votesCard = document.getElementById('votes-card');
  const footerHint = document.getElementById('card-footer-hint');
  const helperText = document.getElementById('votes-helper-text');
  const completedBanner = document.getElementById('completed-banner');

  if (allVoted) {
    votesCard.classList.remove('clickable');
    footerHint.style.display = 'none';
    helperText.style.display = 'none';
    completedBanner.style.display = 'block';
  } else {
    votesCard.classList.add('clickable');
    footerHint.style.display = 'flex';
    helperText.style.display = 'block';
    completedBanner.style.display = 'none';
  }
}

function renderStands(filteredStands) {
  const ul = document.getElementById('stands-ul');
  const noResults = document.getElementById('no-results');
  ul.textContent = '';

  if (filteredStands.length === 0) {
    noResults.style.display = 'block';
    return;
  }
  noResults.style.display = 'none';

  filteredStands.forEach(stand => {
    const isAlreadyVoted = votos.some(v => v.standId === stand.id);

    const li = document.createElement('li');
    li.className = 'stand-item' + (isAlreadyVoted ? ' disabled' : '');
    if (!isAlreadyVoted) {
      li.onclick = () => openVoteConfirmation(stand);
    }

    // textContent en vez de innerHTML: un nombre con símbolos raros no rompe la pantalla
    const info = document.createElement('div');
    info.className = 'stand-info';
    const titulo = document.createElement('span');
    titulo.className = 'stand-title';
    titulo.textContent = stand.nombre;
    const desc = document.createElement('span');
    desc.className = 'stand-desc';
    desc.textContent = stand.categoria || '';
    info.appendChild(titulo);
    info.appendChild(desc);

    const action = document.createElement('div');
    action.className = 'stand-action';
    const badge = document.createElement('span');
    if (isAlreadyVoted) {
      badge.className = 'already-voted-badge';
      badge.textContent = '✓ Ya votado';
    } else {
      badge.className = 'vote-chip';
      badge.textContent = 'Votar';
    }
    action.appendChild(badge);

    li.appendChild(info);
    li.appendChild(action);
    ul.appendChild(li);
  });
}

function filterStands(query) {
  const q = query.toLowerCase().trim();
  const filtered = stands.filter(s =>
    s.nombre.toLowerCase().includes(q) ||
    (s.categoria || '').toLowerCase().includes(q)
  );
  renderStands(filtered);
}

function redibujarTodo() {
  updateMyVotesView();
  filterStands(document.getElementById('search-stands').value || '');
}

/* ================= MODAL & ACCIÓN DE VOTAR ================= */
function openVoteConfirmation(stand) {
  standElegido = stand;
  document.getElementById('modal-stand-name').textContent = `¿Votar por ${stand.nombre}?`;
  document.getElementById('modal-confirm').classList.add('active');
}

function closeModal() {
  if (enviando) return;
  standElegido = null;
  document.getElementById('modal-confirm').classList.remove('active');
}

async function refrescarVotos() {
  try {
    const estado = await api.obtenerVotos(codigo);
    votos = estado.votos;
    redibujarTodo();
  } catch (e) {
    /* si falla, se deja lo que ya había en pantalla */
  }
}

async function confirmVote() {
  if (!standElegido || enviando) return;

  enviando = true;
  const btn = document.getElementById('btn-confirm');
  btn.disabled = true;
  btn.textContent = 'Enviando...';

  const elegido = standElegido;
  try {
    const estado = await api.votar(codigo, elegido.id);
    votos = estado.votos;
    enviando = false;
    closeModal();
    updateMyVotesView();
    navigateToScreen('screen-my-votes');
  } catch (e) {
    enviando = false;
    closeModal();
    mostrarError(e.message);
    // El servidor manda: se vuelve a pedir el estado real por si algo cambió
    await refrescarVotos();
    if (votos.length >= 3) navigateToScreen('screen-my-votes');
  } finally {
    enviando = false;
    btn.disabled = false;
    btn.textContent = 'Confirmar';
  }
}

/* Solo para la demo: borra los votos falsos */
function resetVotes() {
  MOCK.votos = [];
  refrescarVotos();
}

/* ================= INICIO ================= */
async function iniciar() {
  codigo = leerCodigo();
  if (!codigo) {
    mostrarPantallaError('No encontramos tu código. Escaneá de nuevo el QR que te entregaron.');
    return;
  }

  navigateToScreen('screen-loading');
  try {
    const [listaStands, estado] = await Promise.all([
      api.obtenerStands(),
      api.obtenerVotos(codigo)
    ]);
    stands = listaStands;
    votos = estado.votos;
  } catch (e) {
    mostrarPantallaError(e.message);
    return;
  }

  document.getElementById('reset-link').style.display = CONFIG.USAR_DATOS_FALSOS ? 'block' : 'none';
  redibujarTodo();
  navigateToScreen('screen-my-votes');
}

document.addEventListener('DOMContentLoaded', iniciar);