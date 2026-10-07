/* =====================================================================
   CAPA DE DATOS
   Solo estas cuatro funciones (dentro de `api`) hablan con el "servidor".
   El resto de la página no sabe si los datos son falsos o reales.

   FORMATO ACORDADO CON LA API:
     GET  /api/stands                -> [{ id, nombre, categoria }]
     GET  /api/visitante/:codigo     -> { votos: [{ standId, segundosRestantes }] }
     POST /api/votar                 body { codigo, standId }
                                     -> { votos: [...] }  (estado actualizado)
     POST /api/cambiar               body { codigo, standViejo, standNuevo }
                                     -> { votos: [...] }
     Errores: código HTTP != 2xx con body { error: "mensaje para mostrar" }
     Los votos vienen en orden de emisión (el primero es el Voto 1).
   ===================================================================== */
class ApiError extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.estado = estado;
  }
}

/* ---------- Implementación REAL (fetch a la API) ---------- */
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
    throw new ApiError((data && data.error) || 'Algo salió mal. Intentá de nuevo.', resp.status);
  }
  return data;
}

const apiReal = {
  obtenerStands() {
    return llamarApi('/stands');
  },
  obtenerVotos(codigo) {
    return llamarApi('/visitante/' + encodeURIComponent(codigo));
  },
  votar(codigo, standId) {
    return llamarApi('/votar', {
      method: 'POST',
      body: JSON.stringify({ codigo, standId })
    });
  },
  // Todavía sin pantalla en el front, pero la función ya está lista.
  cambiar(codigo, standViejo, standNuevo) {
    return llamarApi('/cambiar', {
      method: 'POST',
      body: JSON.stringify({ codigo, standViejo, standNuevo })
    });
  }
};

/* ---------- Implementación FALSA (imita las reglas del servidor) ---------- */
const MOCK = {
  stands: [
    { id: 1, nombre: "Stand 1: Brazo Robótico Arduino",      categoria: "Robótica y Automatización" },
    { id: 2, nombre: "Stand 2: Generador Eólico Escolar",     categoria: "Energías Renovables" },
    { id: 3, nombre: "Stand 3: Sistema Domótico IoT",         categoria: "Informática y Redes" },
    { id: 4, nombre: "Stand 4: Vehículo Eléctrico Solar",     categoria: "Electromecánica" },
    { id: 5, nombre: "Stand 5: Clasificador de Residuos IA",  categoria: "Inteligencia Artificial" },
    { id: 6, nombre: "Stand 6: Huerto Hidropónico Auto",      categoria: "Biotecnología" },
    { id: 7, nombre: "Stand 7: Impresora 3D Recicladora",     categoria: "Diseño y Prototipado" },
    { id: 8, nombre: "Stand 8: Alarma Sísmica Temprana",      categoria: "Electrónica Aplicada" }
  ],
  votos: []   // { standId, hora }
};

const esperar = (ms) => new Promise(r => setTimeout(r, ms));
const VENTANA_MS = CONFIG.MINUTOS_MODIFICAR * 60 * 1000;

function estadoMock() {
  const ahora = Date.now();
  return {
    votos: MOCK.votos.map(v => ({
      standId: v.standId,
      segundosRestantes: Math.max(0, Math.round((VENTANA_MS - (ahora - v.hora)) / 1000))
    }))
  };
}

function validarCodigoMock(codigo) {
  // Para probar el error de código inválido: abrir la página con ?c=INVALIDO
  if (codigo === 'INVALIDO') {
    throw new ApiError('Este código no es válido. Pedí ayuda en el stand de informes.', 404);
  }
}

const apiFalsa = {
  async obtenerStands() {
    await esperar(300);
    return MOCK.stands.map(s => ({ ...s }));
  },
  async obtenerVotos(codigo) {
    await esperar(250);
    validarCodigoMock(codigo);
    return estadoMock();
  },
  async votar(codigo, standId) {
    await esperar(350);
    validarCodigoMock(codigo);
    if (!MOCK.stands.some(s => s.id === standId)) throw new ApiError('Ese stand no existe.', 400);
    if (MOCK.votos.length >= 3) throw new ApiError('Ya usaste tus 3 votos.', 409);
    if (MOCK.votos.some(v => v.standId === standId)) throw new ApiError('Ya votaste por este stand.', 409);
    MOCK.votos.push({ standId, hora: Date.now() });
    return estadoMock();
  },
  async cambiar(codigo, standViejo, standNuevo) {
    await esperar(350);
    validarCodigoMock(codigo);
    const voto = MOCK.votos.find(v => v.standId === standViejo);
    if (!voto) throw new ApiError('No tenés un voto en ese stand.', 409);
    if (Date.now() - voto.hora > VENTANA_MS) {
      throw new ApiError('Pasaron los ' + CONFIG.MINUTOS_MODIFICAR + ' minutos: este voto ya es definitivo.', 409);
    }
    if (MOCK.votos.some(v => v.standId === standNuevo)) throw new ApiError('Ya votaste por ese stand.', 409);
    voto.standId = standNuevo;   // la hora original NO se reinicia
    return estadoMock();
  }
};

// El resto de la página usa solamente `api`
const api = CONFIG.USAR_DATOS_FALSOS ? apiFalsa : apiReal;