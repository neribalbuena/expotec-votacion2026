require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const mongoose = require('mongoose');
const Stand = require('./models/Stand');

// EDITAR ESTA LISTA.
// ciclo: 'basico' o 'superior'
// especialidad (solo superior): 'programacion', 'quimica' o 'electromecanica'
const STANDS = [
  { standId: '1', nombre: 'Stand de prueba 1', curso: '4to 1ra', ciclo: 'superior', especialidad: 'programacion' },
  { standId: '2', nombre: 'Stand de prueba 2', curso: '2do 3ra', ciclo: 'basico' },
  { standId: '3', nombre: 'Stand de prueba 3', curso: '7mo 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '4', nombre: 'Stand de prueba 4', curso: '3ro 5ta', ciclo: 'basico'},
  { standId: '5', nombre: 'Stand de prueba 5', curso: '5to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '6', nombre: 'Stand de prueba 6', curso: '6to 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '7', nombre: 'Stand de prueba 7', curso: '7mo 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '8', nombre: 'Stand de prueba 8', curso: '3ro 4ta', ciclo: 'basico'},
  { standId: '9', nombre: 'Stand de prueba 9', curso: '1ro 1ra', ciclo: 'basico'},
  { standId: '10', nombre: 'Stand de prueba 10', curso: '3ro 3ra', ciclo: 'basico'}
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const s of STANDS) {
    await Stand.updateOne(
      { standId: s.standId },
      { $set: { ...s, especialidad: s.especialidad || null } },
      { upsert: true }
    );
  }
  console.log(` ${STANDS.length} stands guardados/actualizados`);
  await mongoose.disconnect();
})().catch(e => { console.error('❌', e.message); process.exit(1); });
