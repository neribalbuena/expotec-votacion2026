/* =====================================================================
   CONFIGURACIÓN
   - USAR_DATOS_FALSOS = true  -> funciona solo, sin servidor (demo).
   - USAR_DATOS_FALSOS = false -> habla con la API real de Neri.
   ===================================================================== */
const CONFIG = {
  USAR_DATOS_FALSOS: true,
  API_BASE: '/api',          // se ajusta cuando Neri tenga el servidor
  CODIGO_DEMO: 'DEMO1',      // solo se usa en modo falso si la URL no trae ?c=
  MINUTOS_MODIFICAR: 10
};