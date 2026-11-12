require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const mongoose = require('mongoose');
const Stand = require('./models/Stand');

// EDITAR ESTA LISTA.
// ciclo: 'basico' o 'superior'
// especialidad (solo superior): 'programacion', 'quimica' o 'electromecanica'
const STANDS = [
  { standId: '1', nombre: 'Stand 1 : Termotanques solares', curso: '7mo 2da, 7mo 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '2', nombre: 'Stand 2 : Sistemas fotovolcaico de luces de emergencia', curso: '7mo 2da, 7mo 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '3', nombre: 'Stand de prueba 3', curso: '7mo 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '4', nombre: 'Stand de prueba 4', curso: '3ro 5ta', ciclo: 'basico'},
  { standId: '5', nombre: 'Stand de prueba 5', curso: '5to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '6', nombre: 'Stand de prueba 6', curso: '6to 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '7', nombre: 'Stand de prueba 7', curso: '7mo 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '8', nombre: 'Stand de prueba 8', curso: '3ro 4ta', ciclo: 'basico'},
  { standId: '9', nombre: 'Stand de prueba 9', curso: '1ro 1ra', ciclo: 'basico'},
  { standId: '10', nombre: 'Stand de prueba 10', curso: '1ro 2ra', ciclo: 'basico'},
  { standId: '11', nombre: 'Stand de prueba 11', curso: '1ro 3ra', ciclo: 'basico'},
  { standId: '12', nombre: 'Stand de prueba 12', curso: '1ro 4ta', ciclo: 'basico'},
  { standId: '13', nombre: 'Stand de prueba 13', curso: '1ro 5ta', ciclo: 'basico'},
  { standId: '14', nombre: 'Stand de prueba 14', curso: '1ro 6ta', ciclo: 'basico'},
  { standId: '15', nombre: 'Stand de prueba 15', curso: '2do 1ra', ciclo: 'basico'},
  { standId: '16', nombre: 'Stand de prueba 16', curso: '2do 2da', ciclo: 'basico'},
  { standId: '17', nombre: 'Stand de prueba 17', curso: '2do 3ra', ciclo: 'basico'},
  { standId: '18', nombre: 'Stand de prueba 18', curso: '2do 4ta', ciclo: 'basico'},
  { standId: '19', nombre: 'Stand de prueba 19', curso: '2do 6ta', ciclo: 'basico'},
  { standId: '20', nombre: 'Stand de prueba 20', curso: '3ro 1ra', ciclo: 'basico'},
  { standId: '21', nombre: 'Stand de prueba 21', curso: '3ro 2da', ciclo: 'basico'},
  { standId: '22', nombre: 'Stand de prueba 22', curso: '3ro 3ra', ciclo: 'basico'},
  { standId: '23', nombre: 'Stand de prueba 23', curso: '3ro 4ta', ciclo: 'basico'},
  { standId: '24', nombre: 'Stand de prueba 24', curso: '3ro 5ta', ciclo: 'basico'},
  { standId: '25', nombre: 'Stand de prueba 25', curso: '3ro 6ta', ciclo: 'basico'},
  { standId: '26', nombre: 'Stand de prueba 26', curso: '4to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '27', nombre: 'Stand de prueba 27', curso: '4to 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '28', nombre: 'Stand de prueba 28', curso: '4to 3ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '29', nombre: 'Stand de prueba 29', curso: '4to 4ta', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '30', nombre: 'Stand de prueba 30', curso: '4to 5ta', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '31', nombre: 'Stand de prueba 31', curso: '4to 6ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '32', nombre: 'Stand de prueba 32', curso: '5to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '33', nombre: 'Stand de prueba 33', curso: '5to 2da', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '34', nombre: 'Stand de prueba 34', curso: '5to 3ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '35', nombre: 'Stand de prueba 35', curso: '5to 4ta', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '36', nombre: 'Stand de prueba 36', curso: '5to 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '37', nombre: 'Stand de prueba 37', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '38', nombre: 'Stand de prueba 38', curso: '6to 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '39', nombre: 'Stand de prueba 39', curso: '6to 3ra', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '40', nombre: 'Stand de prueba 40', curso: '6to 4ta', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '41', nombre: 'Stand de prueba 41', curso: '6to 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '42', nombre: 'Stand de prueba 42', curso: '7mo 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '43', nombre: 'Stand de prueba 43', curso: '7mo 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '44', nombre: 'Stand de prueba 44', curso: '7mo 3ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '45', nombre: 'Stand de prueba 45', curso: '7mo 4ta', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '46', nombre: 'Stand de prueba 46', curso: '7mo 5ta', ciclo: 'superior', especialidad: 'Programacion'},
  { standId: '47', nombre: 'Stand de prueba 47', curso: '4to 6ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '48', nombre: 'Stand de prueba 48', curso: '5to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '49', nombre: 'Stand de prueba 49', curso: '5to 2da', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '50', nombre: 'Stand de prueba 50', curso: '5to 3ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '51', nombre: 'Stand de prueba 51', curso: '5to 4ta', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '52', nombre: 'Stand de prueba 52', curso: '5to 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '53', nombre: 'Stand de prueba 53', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '54', nombre: 'Stand de prueba 54', curso: '6to 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '55', nombre: 'Stand de prueba 55', curso: '6to 3ra', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '56', nombre: 'Stand de prueba 56', curso: '6to 4ta', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '57', nombre: 'Stand de prueba 57', curso: '6to 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '58', nombre: 'Stand de prueba 58', curso: '7mo 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '59', nombre: 'Stand de prueba 59', curso: '3ro 4ta', ciclo: 'basico'},
  { standId: '60', nombre: 'Stand de prueba 60', curso: '1ro 1ra', ciclo: 'basico'},
  { standId: '61', nombre: 'Stand de prueba 61', curso: '1ro 2ra', ciclo: 'basico'},
  { standId: '62', nombre: 'Stand de prueba 62', curso: '1ro 3ra', ciclo: 'basico'},
  { standId: '63', nombre: 'Stand de prueba 63', curso: '1ro 4ta', ciclo: 'basico'},
  { standId: '64', nombre: 'Stand de prueba 64', curso: '1ro 5ta', ciclo: 'basico'},
  { standId: '65', nombre: 'Stand de prueba 65', curso: '1ro 6ta', ciclo: 'basico'},
  { standId: '66', nombre: 'Stand de prueba 66', curso: '2do 1ra', ciclo: 'basico'},
  { standId: '67', nombre: 'Stand de prueba 67', curso: '2do 2da', ciclo: 'basico'},
  { standId: '68', nombre: 'Stand de prueba 68', curso: '2do 3ra', ciclo: 'basico'},
  { standId: '69', nombre: 'Stand de prueba 69', curso: '2do 4ta', ciclo: 'basico'},
  { standId: '70', nombre: 'Stand de prueba 70', curso: '2do 6ta', ciclo: 'basico'},
  { standId: '71', nombre: 'Stand de prueba 71', curso: '5to 4ta', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '72', nombre: 'Stand de prueba 72', curso: '5to 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '73', nombre: 'Stand de prueba 73', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '74', nombre: 'Stand de prueba 74', curso: '6to 2da', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '75', nombre: 'Stand de prueba 75', curso: '6to 3ra', ciclo: 'superior', especialidad: 'electromecanica'},
  { standId: '76', nombre: 'Stand de prueba 76', curso: '6to 4ta', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '77', nombre: 'Stand de prueba 77', curso: '6to 5ta', ciclo: 'superior', especialidad: 'programacion'},
  { standId: '78', nombre: 'Stand de prueba 78', curso: '7mo 1ra', ciclo: 'superior', especialidad: 'quimica'},
  { standId: '79', nombre: 'Stand de prueba 79', curso: '3ro 4ta', ciclo: 'basico'},
  { standId: '80', nombre: 'Stand de prueba 80', curso: '1ro 1ra', ciclo: 'basico'},
  { standId: '81', nombre: 'Stand de prueba 81', curso: '1ro 2ra', ciclo: 'basico'},
  { standId: '82', nombre: 'Stand de prueba 82', curso: '1ro 3ra', ciclo: 'basico'},
  { standId: '83', nombre: 'Stand de prueba 83', curso: '1ro 4ta', ciclo: 'basico'},
  { standId: '84', nombre: 'Stand de prueba 84', curso: '1ro 5ta', ciclo: 'basico'},
  { standId: '85', nombre: 'Stand de prueba 85', curso: '1ro 6ta', ciclo: 'basico'},
  { standId: '86', nombre: 'Stand de prueba 86', curso: '2do 1ra', ciclo: 'basico'},
  { standId: '87', nombre: 'Stand de prueba 87', curso: '2do 2da', ciclo: 'basico'},
  { standId: '88', nombre: 'Stand de prueba 88', curso: '2do 3ra', ciclo: 'basico'},
  { standId: '89', nombre: 'Stand de prueba 89', curso: '2do 4ta', ciclo: 'basico'},
  { standId: '90', nombre: 'Stand de prueba 90', curso: '2do 6ta', ciclo: 'basico'}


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
