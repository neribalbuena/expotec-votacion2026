const mongoose = require('mongoose');

const sesionSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true }, // Dia 1, Dia 2, Dia 3
  abierta: { type: Boolean, default: true },
  inicio: { type: Date, default: Date.now }, // arranca cuando apretás ABRIR
  fin: { type: Date, default: null } // se llena cuando apretás CERRAR
}, { timestamps: true });

module.exports = mongoose.model('Sesion', sesionSchema);