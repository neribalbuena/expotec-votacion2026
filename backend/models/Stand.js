const mongoose = require('mongoose');
const standSchema = new mongoose.Schema({
  standId: { type: String, unique: true, required: true },
  nombre: { type: String, required: true },
  curso: String,
  ciclo: { type: String, enum: ['basico', 'superior'], required: true },
  especialidad: { type: String, enum: ['programacion', 'quimica', 'electromecanica'] }
});
module.exports = mongoose.model('Stand', standSchema);