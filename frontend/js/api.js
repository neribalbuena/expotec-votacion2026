/* =====================================================================
   CAPA DE DATOS (Adaptada a tu backend real de Render / MongoDB)
   ===================================================================== */
class ApiError extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.estado = estado;
  }
}

async function llamarApi(ruta, opciones = {}) {
  let resp;
  try {
    resp = await fetch(CONFIG.API_BASE + ruta, {
      headers: { 'Content-Type': 'application/json' },
      ...opciones
    });
  } catch (e) {
    throw new ApiError('Sin conexión. Revisá el wifi e intentá de nuevo.', 0);
  }
  let data = null;
  try { data = await resp.json(); } catch (e) { /* respuesta sin JSON */ }
  if (!resp.ok) {
    throw new ApiError((data && data.error) || (data && data.message) || 'Algo salió mal. Intentá de nuevo.', resp.status);
  }
  return data;
}

const apiReal = {
  async obtenerStands() {
    // Como por ahora tenés el stand de prueba, devolvemos la lista oficial para el frontend
    return [
      { id: '1', nombre: "Stand 1: Stand de prueba 1", categoria: "Robótica y Automatización" }
    ];
  },
  async obtenerVotos(codigo) {
    // Llama a tu ruta real del server.js: GET /api/status/:code
    const data = await llamarApi('/status/' + encodeURIComponent(codigo));
    // Transformamos la respuesta del backend ({ votedStands: [...] }) al formato que espera app.js ({ votos: [...] })
    const votos = (data.votedStands || []).map(standId => ({ standId }));
    return { votos };
  },
  async votar(codigo, standId) {
    // Llama a tu ruta real del server.js: POST /api/vote
    await llamarApi('/vote', {
      method: 'POST',
      body: JSON.stringify({ code: codigo, standId })
    });
    // Devolvemos el estado actualizado de votos para refrescar la interfaz
    const estadoActualizado = await this.obtenerVotos(codigo);
    return estadoActualizado;
  },
  async cambiar(codigo, standViejo, standNuevo) {
    throw new ApiError('La función de cambiar voto no está disponible.', 400);
  }
};

/* ---------- Implementación FALSA (Mock para pruebas locales sin internet) ---------- */
const MOCK = {
  stands: [
    { id: '1', nombre: "Stand 1: Stand de prueba 1", categoria: "Robótica y Automatización" }
  ],
  votos: []
};

const esperar = (ms) => new Promise(r => setTimeout(r, ms));

const apiFalsa = {
  async obtenerStands() {
    await esperar(300);
    return MOCK.stands.map(s => ({ ...s }));
  },
  async obtenerVotos(codigo) {
    await esperar(250);
    if (codigo === 'INVALIDO') throw new ApiError('Este código no es válido.', 404);
    return {
      votos: MOCK.votos.map(v => ({ standId: v.standId }))
    };
  },
  async votar(codigo, standId) {
    await esperar(350);
    if (codigo === 'INVALIDO') throw new ApiError('Este código no es válido.', 404);
    if (MOCK.votos.length >= 3) throw new ApiError('Ya usaste tus 3 votos.', 409);
    if (MOCK.votos.some(v => v.standId === standId)) throw new ApiError('Ya votaste por este stand.', 409);
    MOCK.votos.push({ standId });
    return {
      votos: MOCK.votos.map(v => ({ standId: v.standId }))
    };
  },
  async cambiar(codigo, standViejo, standNuevo) {
    throw new ApiError('No disponible', 400);
  }
};

// Elige automáticamente entre la API real de Render o los datos falsos según tu config.js
const api = CONFIG.USAR_DATOS_FALSOS ? apiFalsa : apiReal;