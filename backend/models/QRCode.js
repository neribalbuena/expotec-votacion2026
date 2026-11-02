const mongoose = require('mongoose');
const qrSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  credits: { type: Number, default: 3 },
  votes: [{ standId: String, at: Date, _id: false }]
});
module.exports = mongoose.model('QRCode', qrSchema);