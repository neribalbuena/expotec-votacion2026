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
  { standId: '3', nombre: 'Stand 3 : El mate, una tradición que nos une', curso: '3ro 2da', ciclo: 'basico' },
  { standId: '4', nombre: 'Stand 4 : La Ruta de los Lácteos', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '5', nombre: 'Stand 5 : Barrio Químico', curso: '6to 3ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '6', nombre: 'Stand 6 : Dulces, Amargos y Aromáticos', curso: '5to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '7', nombre: 'Stand 7 : "Monstruos de papel, espejos del alma"', curso: '3ro 2da, 4to 1ra, 5to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '8', nombre: 'Stand 8 : Chemical Formulas of Minerales and Fossils.', curso: '3ro 1ra, 4to 4ta', ciclo: 'basico' },
  { standId: '9', nombre: 'Stand 9 : Prototipos en impresion 3D', curso: '6to 2da, 6to 4ta', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '10', nombre: 'Stand 10 : Un crimen en el laboratorio', curso: '5to 4ta', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '11', nombre: 'Stand 11 : Cosmética química', curso: '4to 4ta', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '12', nombre: 'Stand 12 : ECO TINTE', curso: '1ro 1ra, 1ro 2da, 1ro 4ta', ciclo: 'basico' },
  { standId: '13', nombre: 'Stand 13 : La Tiza ', curso: '3ro 2da, 3ro 3ra, 3ro 6ta', ciclo: 'basico' },
  { standId: '14', nombre: 'Stand 14 : La Química es belza', curso: '4to 4ta', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '15', nombre: 'Stand 15 : ELMOCHILERO CIENTIFICO', curso: '1ro 7ma', ciclo: 'basico' },
  { standId: '16', nombre: 'Stand 16 : Y... SE AGOTA EL PETROLEO?', curso: '4to 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '17', nombre: 'Stand 17 : Tabla periodica 3D ', curso: '4to 1ra, 4to 4ta', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '18', nombre: 'Stand 18 : El corazón de la flor ', curso: '1ro 3ra', ciclo: 'basico' },
  { standId: '19', nombre: 'Stand 19 : El ABC de la física ', curso: '4to 6ta', ciclo: 'superior', especialidad: 'programacion' },
  { standId: '20', nombre: 'Stand 20 : Disolvé tus dudas', curso: '2do 1ra, 2do 7ma', ciclo: 'basico' },
  { standId: '21', nombre: 'Stand 21 : (Electro, quimica y programacion) Aplicacion para el Mantenimiento de los Equipos de Laboratorio de Quimica', curso: '7mo 1ra, 7mo 2da, 7mo 5ta', ciclo: 'superior' },
  { standId: '22', nombre: 'Stand 22 : Eco Tinte desde la Historia', curso: '1ro 2da', ciclo: 'basico' },
  { standId: '23', nombre: 'Stand 23 : Rompiendo moldes', curso: '1ro 4ta', ciclo: 'basico' },
  { standId: '24', nombre: 'Stand 24 : Procesos de producción de metales', curso: '4to 3ra, 4to 2da', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '25', nombre: 'Stand 25 : Plástico en movimiento ', curso: '3ro 5ta', ciclo: 'basico' },
  { standId: '26', nombre: 'Stand 26 : (electro y quimica) Aeroponía', curso: '4to 1ra, 5to 3ra, 7mo 1ra', ciclo: 'superior' },
  { standId: '27', nombre: 'Stand 27 : Planeta vivo: tierra en movimiento ', curso: '2do 4ta', ciclo: 'basico' },
  { standId: '28', nombre: 'Stand 28 : Realidad virtual', curso: '6to 5ta', ciclo: 'superior', especialidad: 'programacion' },
  { standId: '29', nombre: 'Stand 29 : Ensayo de viscosidad de lubricantes ', curso: '5to 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '30', nombre: 'Stand 30 : LIGA DE ROBOTICA ', curso: '1ro 7ma, 2do 1ra, 2do 2da, 2do 3ra', ciclo: 'basico' },
  { standId: '31', nombre: 'Stand 31 : IMANTADOS', curso: '2do 7ma', ciclo: 'basico' },
  { standId: '32', nombre: 'Stand 32 : Geodas ', curso: '2do 7ma', ciclo: 'basico' },
  { standId: '33', nombre: 'Stand 33 : el enamoramiento y el sistema nervioso ', curso: '3ro 1ra', ciclo: 'basico' },
  { standId: '34', nombre: 'Stand 34 : Control inalámbrico de luminaria con ESP32', curso: '5to 5ta', ciclo: 'superior', especialidad: 'programacion' },
  { standId: '35', nombre: 'Stand 35 : REPLAST', curso: '5to 4ta', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '36', nombre: 'Stand 36 : Cinta transportadora', curso: '5to 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '37', nombre: 'Stand 37 : VELADORES', curso: '2do 2da, 2do 6ta', ciclo: 'basico' },
  { standId: '38', nombre: 'Stand 38 : Robótica e hidráulica', curso: '1ro 4ta', ciclo: 'basico' },
  { standId: '39', nombre: 'Stand 39 : Recolector de agua', curso: 'E.P.S.', ciclo: 'basico' },
  { standId: '40', nombre: 'Stand 40 : Evolución Quimica', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '41', nombre: 'Stand 41 : Química activa', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '42', nombre: 'Stand 42 : Ácidos escondidos ', curso: '3ro 2da', ciclo: 'basico' },
  { standId: '43', nombre: 'Stand 43 : Mascaras - reconocimiento ', curso: '2do 1ra, 2do 2da', ciclo: 'basico' },
  { standId: '44', nombre: 'Stand 44 : El color . Los pigmentos naturales ', curso: '1ro 1ra', ciclo: 'basico' },
  { standId: '45', nombre: 'Stand 45 : My ideal city', curso: '1ro 5ta, 1ro 6ta', ciclo: 'basico' },
  { standId: '46', nombre: 'Stand 46 : Noxas', curso: '2do 1ra', ciclo: 'basico' },
  { standId: '47', nombre: 'Stand 47 : “Matemáticas en acción: aprendemos teoremas y resolvemos desafíos” ', curso: '4to 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '48', nombre: 'Stand 48 : Ficciones del futuro: co-creando con Inteligencia Artificial ', curso: '2do 2da, 3ro 3ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '49', nombre: 'Stand 49 : TECNOCOLOR X', curso: '3ro 1ra', ciclo: 'basico' },
  { standId: '50', nombre: 'Stand 50 : Auditores en acción ', curso: '2do 3ra, 3ro 5ta, 3ro 6ta', ciclo: 'basico' },
  { standId: '51', nombre: 'Stand 51 : Conservar hoy para disfrutar mañana ', curso: '3ro 6ta', ciclo: 'basico' },
  { standId: '52', nombre: 'Stand 52 : (Electro, quimica y programacion) Proyecto: Filosofía en la Nube – Inmersión y Alfabetización Digital', curso: '7mo 5ta, 6to 1ra, 6to 4ta', ciclo: 'superior' },
  { standId: '53', nombre: 'Stand 53 : burbujas', curso: '4to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '54', nombre: 'Stand 54 : VELADORES CORRIENTE CONTINUA', curso: '1ro 6ta', ciclo: 'basico' },
  { standId: '55', nombre: 'Stand 55 : (Electro y Programacion) Extrusora/recuperadora de plástico', curso: '6to 5ta, 5to 2da, 7mo 2da', ciclo: 'superior' },
  { standId: '56', nombre: 'Stand 56 : Mundo magnético ', curso: '2do 2da, 2do 7ma', ciclo: 'basico' },
  { standId: '57', nombre: 'Stand 57 : Brazo robot', curso: '5to 2da', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '58', nombre: 'Stand 58 : Velador / tornillo', curso: '2do 6ta, 2do 3ra', ciclo: 'basico' },
  { standId: '59', nombre: 'Stand 59 : Materiales cerámicos ', curso: '4to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '60', nombre: 'Stand 60 : Mentolate', curso: '5to 4ta', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '61', nombre: 'Stand 61 : creando nuestro primer velador.', curso: '2do 5ta, 2do 4ta', ciclo: 'basico' },
  { standId: '62', nombre: 'Stand 62 : Laboratorio de experimentos fallidos', curso: '6to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '63', nombre: 'Stand 63 : impresiones 3d IA', curso: '3ro 5ta', ciclo: 'basico' },
  { standId: '64', nombre: 'Stand 64 : Juegos con Arduino y sensores ', curso: '6to 5ta', ciclo: 'superior', especialidad: 'programacion' },
  { standId: '65', nombre: 'Stand 65 : Señora Vaca…', curso: '5to 1ra', ciclo: 'superior', especialidad: 'quimica' },
  { standId: '66', nombre: 'Stand 66 : brazo hidráulico ', curso: '5to 3ra', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '67', nombre: 'Stand 67 : ILUMINA velador a batería ', curso: '1ro 6ta', ciclo: 'basico' },
  { standId: '68', nombre: 'Stand 68 : Brazo robot MK"', curso: '5to 2da', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '69', nombre: 'Stand 69 : El sistema solar', curso: '1ro 8va', ciclo: 'basico' },
  { standId: '70', nombre: 'Stand 70 : 2do 6ta', curso: '2do 6ta', ciclo: 'basico' },
  { standId: '71', nombre: 'Stand 71 : (Programacion y electro) semáforo arduino', curso: '4to 5ta, 4to 3ra', ciclo: 'superior' },
  { standId: '72', nombre: 'Stand 72 : ECO TINTE 2', curso: '1ro 2da', ciclo: 'basico' },
  { standId: '73', nombre: 'Stand 73 : Catapulta', curso: '2do 2da', ciclo: 'basico' },
  { standId: '74', nombre: 'Stand 74 : Velador ', curso: '1ro 3ra, 1ro 7ma', ciclo: 'basico' },
  { standId: '75', nombre: 'Stand 75 : Velador ', curso: '2do 1ra', ciclo: 'basico' },
  { standId: '76', nombre: 'Stand 76 : SISTEMAS DE FRENO', curso: '6to 2da', ciclo: 'superior', especialidad: 'electromecanica' },
  { standId: '77', nombre: 'Stand 77 : Velador CC', curso: '1ro 5ta, 1ro 7ma', ciclo: 'basico' },
  { standId: '78', nombre: 'Stand 78 : Varios', curso: '5to 2da', ciclo: 'superior', especialidad: 'electromecanica'}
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
