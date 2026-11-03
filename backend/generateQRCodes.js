require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const fs = require('fs');
const QR = require('qrcode');
const PDFDocument = require('pdfkit');
const QRCodeModel = require('./models/QRCode');

// Uso:
//   node generateQRCodes.js 100 --reset   -> borra todo y crea 100 nuevos
//   node generateQRCodes.js 500           -> AGREGA 500 sin tocar los anteriores
const TOTAL = parseInt(process.argv.find(a => /^\d+$/.test(a))) || 3002;
const RESET = process.argv.includes('--reset');
const BASE_URL = 'https://expotec-votacion2026-frontend.vercel.app/votar.html';
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function genCode() {
  const b = crypto.randomBytes(6);
  let s = '';
  for (let i = 0; i < 6; i++) s += CHARS[b[i] % CHARS.length];
  return 'EXPOTEC-' + s;
}

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (RESET) await QRCodeModel.deleteMany({});

  const existing = await QRCodeModel.find({}, 'code').lean();
  const known = new Set(existing.map(d => d.code));
  const set = new Set();
  while (set.size < TOTAL) {
    const c = genCode();
    if (!known.has(c)) set.add(c);
  }
  const list = [...set];
  await QRCodeModel.insertMany(list.map(code => ({ code })));

  const file = `qrs-3002-${Date.now()}.pdf`;
  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  const out = fs.createWriteStream(file);
  doc.pipe(out);

  const cols = 5, rows = 7, perPage = 24;
  const mx = 25, my = 25, qs = 75;
  const cw = (595.28 - 2 * mx) / cols;
  const ch = (841.89 - 2 * my) / rows;

  for (let i = 0; i < list.length; i++) {
    if (i > 0 && i % perPage === 0) doc.addPage();
    const idx = i % perPage;
    const x = mx + (idx % cols) * cw;
    const y = my + Math.floor(idx / cols) * ch;
    const buf = await QR.toBuffer(`${BASE_URL}?code=${list[i]}`, { width: 300, margin: 1 });
    doc.image(buf, x + (cw - qs) / 2, y + 4, { width: qs });
    doc.fontSize(8).fillColor('black').text(list[i], x, y + qs + 8, { width: cw, align: 'center' });
  }

  doc.end();
  await new Promise(r => out.on('finish', r));
  console.log(`✅ ${list.length} códigos nuevos guardados en Mongo (${RESET ? 'con reset' : 'sumados a los existentes'}). PDF: ${file}`);
  await mongoose.disconnect();
})().catch(e => { console.error('❌', e.message); process.exit(1); });