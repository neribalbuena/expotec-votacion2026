require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const QRCode = require('./models/QRCode');

const app = express();
app.use(cors());
app.use(express.json());

// Modelo de visitas
const visitorSchema = new mongoose.Schema({
  name: String,
  date: { type: Date, default: Date.now }
});
const Visitor = mongoose.model('Visitor', visitorSchema);

// Conectar
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Mongo conectado'))
  .catch(err => console.log('❌ Error Mongo:', err.message));

app.post('/api/visit', async (req, res) => {
  try {
    const v = new Visitor({ name: req.body.name || 'Anonimo' });
    await v.save();
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/stats', async (req, res) => {
  const count = await Visitor.countDocuments();
  res.json({ count });
});

// Estado de un código: créditos y stands ya votados
app.get('/api/status/:code', async (req, res) => {
  const doc = await QRCode.findOne({ code: req.params.code });
  if (!doc) return res.status(404).json({ valid: false, message: 'Código inválido' });
  res.json({ valid: true, credits: doc.credits, votedStands: doc.votes.map(v => v.standId) });
});

// Votar: descuenta 1 crédito, no deja repetir stand
app.post('/api/vote', async (req, res) => {
  const code = String(req.body.code || '');
  const standId = String(req.body.standId || '').trim().slice(0, 50);
  if (!code || !standId) return res.status(400).json({ ok: false, message: 'Faltan datos' });

  const doc = await QRCode.findOneAndUpdate(
    { code, credits: { $gt: 0 }, 'votes.standId': { $ne: standId } },
    { $inc: { credits: -1 }, $push: { votes: { standId, at: new Date() } } },
    { new: true }
  );
  if (doc) return res.json({ ok: true, credits: doc.credits });

  const cur = await QRCode.findOne({ code });
  if (!cur) return res.status(404).json({ ok: false, message: 'Código inválido' });
  if (cur.votes.some(v => v.standId === standId))
    return res.status(400).json({ ok: false, message: 'Ya votaste este stand', credits: cur.credits });
  return res.status(400).json({ ok: false, message: 'No te quedan votos', credits: cur.credits });
});

// Resultados por stand
app.get('/api/results', async (req, res) => {
  const r = await QRCode.aggregate([
    { $unwind: '$votes' },
    { $group: { _id: '$votes.standId', votes: { $sum: 1 } } },
    { $sort: { votes: -1 } }
  ]);
  res.json(r);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Backend en http://localhost:' + PORT));