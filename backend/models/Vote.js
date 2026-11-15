const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  code: { type: String, required: true },
  standId: { type: String, required: true },
  sesion: { type: String, default: 'Sin sesión' },
  sesionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sesion', default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vote', voteSchema);