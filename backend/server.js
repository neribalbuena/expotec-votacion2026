require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const Sesion = require('./models/Sesion');
const Vote = require('./models/Vote');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const QRCode = require('./models/QRCode');

const Stand = require('./models/Stand');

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
  .then(() => console.log(' Mongo conectado UwU'))
  .catch(err => console.log(' Ohno Error Mongo:', err.message));

// ===== SESIONES PARA GRAFICOS =====
async function obtenerSesionParaVoto() {
  let abierta = await Sesion.findOne({ abierta: true }).sort({ inicio: -1 });
  if (abierta) return abierta;
  let ultima = await Sesion.findOne().sort({ inicio: -1 });
  if (ultima) return ultima;
  return null;
}

// =============================================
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
  //======================
  if (doc) {
    const sesion = await obtenerSesionParaVoto();
    await Vote.create({
      code,
      standId,
      sesion: sesion ? sesion.nombre : 'Sin sesión',
      sesionId: sesion ? sesion._id : null,
      createdAt: new Date()
    });
    return res.json({ ok: true, credits: doc.credits });
  }

  //=====================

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
//====   =====//
// ===== NUEVO: stands y panel de admin =====
function soloAdmin(req, res, next) {
  const clave = req.get('x-admin-key');
  if (!process.env.ADMIN_KEY || clave !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: 'No autorizado' });
  }
  next();
}

app.get('/api/stands', async (req, res) => {
  const lista = await Stand.find().sort({ ciclo: 1, especialidad: 1, curso: 1, nombre: 1 }).lean();
  res.json(lista.map(s => ({
    id: s.standId, nombre: s.nombre, curso: s.curso || '',
    ciclo: s.ciclo, especialidad: s.especialidad || null
  })));
});

function top(lista, n) {
  const ord = [...lista].sort((a, b) => b.votos - a.votos || a.nombre.localeCompare(b.nombre));
  const empate = !!(ord[n - 1] && ord[n] && ord[n - 1].votos === ord[n].votos);
  return { ganadores: ord.slice(0, n), empate };
}

app.get('/api/admin/resultados', soloAdmin, async (req, res) => {
  const [stands, conteo, tot] = await Promise.all([
    Stand.find().lean(),
    QRCode.aggregate([
      { $unwind: '$votes' },
      { $group: { _id: '$votes.standId', votos: { $sum: 1 } } }
    ]),
    QRCode.aggregate([{ $group: {
      _id: null,
      codigos: { $sum: 1 },
      votosEmitidos: { $sum: { $size: { $ifNull: ['$votes', []] } } },
      codigosUsados: { $sum: { $cond: [{ $gt: [{ $size: { $ifNull: ['$votes', []] } }, 0] }, 1, 0] } }
    } }])
  ]);

  const mapa = new Map(conteo.map(c => [c._id, c.votos]));
  const lista = stands.map(s => ({
    id: s.standId, nombre: s.nombre, curso: s.curso || '',
    ciclo: s.ciclo, especialidad: s.especialidad || null,
    votos: mapa.get(s.standId) || 0
  })).sort((a, b) => b.votos - a.votos || a.nombre.localeCompare(b.nombre));

  const sup = (esp) => lista.filter(s => s.ciclo === 'superior' && s.especialidad === esp);
  res.json({
    totales: tot[0] || { codigos: 0, votosEmitidos: 0, codigosUsados: 0 },
    stands: lista,
    ganadores: {
      programacion: top(sup('programacion'), 1),
      quimica: top(sup('quimica'), 1),
      electromecanica: top(sup('electromecanica'), 1),
      basico: top(lista.filter(s => s.ciclo === 'basico'), 3),
      general: top(lista, 3)
    }
  });
});
// ===== FIN DE LO NUEVO =====

//====   =====//
// ===== RUTAS SESIONES Y GRAFICOS =====
app.post('/api/sesiones/abrir', soloAdmin, async (req, res) => {
  await Sesion.updateMany({ abierta: true }, { abierta: false, fin: new Date() });
  const s = await Sesion.create({ nombre: req.body.nombre, abierta: true, inicio: new Date() });
  res.json(s);
});

app.post('/api/sesiones/cerrar', soloAdmin, async (req, res) => {
  const s = await Sesion.findOneAndUpdate({ abierta: true }, { abierta: false, fin: new Date() }, { new: true });
  res.json(s);
});

app.get('/api/sesiones', soloAdmin, async (req, res) => {
  res.json(await Sesion.find().sort({ inicio: 1 }));
});

// Alias para que ande con el graficos.html nuevo
app.post('/api/sesiones', soloAdmin, async (req, res) => {
  await Sesion.updateMany({ abierta: true }, { abierta: false, fin: new Date() });
  const s = await Sesion.create({ nombre: req.body.nombre, abierta: true, inicio: new Date() });
  res.json(s);
});

app.post('/api/sesiones/:id/cerrar', soloAdmin, async (req, res) => {
  const s = await Sesion.findByIdAndUpdate(req.params.id, { abierta: false, fin: new Date() }, { new: true });
  res.json(s);
});

// BORRAR SESION + SUS VOTOS - para pruebas
app.delete('/api/sesiones/:id', soloAdmin, async (req, res) => {
  const s = await Sesion.findById(req.params.id);
  if (!s) return res.status(404).json({ message: 'No existe' });
  await Vote.deleteMany({ sesion: s.nombre });
  await Sesion.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

app.get('/api/graficos', soloAdmin, async (req, res) => {
  const sesionesFiltro = (req.query.sesiones || '').split(',').filter(Boolean);
  const filtro = sesionesFiltro.length ? { sesion: { $in: sesionesFiltro } } : {};
  const votos = await Vote.find(filtro).sort({ createdAt: 1 }).lean();
  res.json(votos);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log('Backend en http://localhost:' + PORT));