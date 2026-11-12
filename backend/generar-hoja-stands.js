const QRCode = require('qrcode');
const fs = require('fs');

// ====aca cambiamos segun lo que necesitemos ====
const DESDE = 71;
const HASTA = 90;
const ANCHO_TARJETA = 160; // Mas chico = más por hoja. 160 = muchos, 320 = 4 por hoja, 500 = 1 gigante por hoja re lol
// ====================================

async function generar() {
  let tarjetas = '';

  for (let i = DESDE; i <= HASTA; i++) {
    const url = `https://expotec-votacion2026-frontend.vercel.app/stand${i}.html`;
    const qr = await QRCode.toDataURL(url, { width: 500, margin: 1 });

    tarjetas += `
      <div class="tarjeta">
        <img src="${qr}" />
        <div class="numero">Stand ${i}</div>
      </div>
    `;
  }

  const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"><title>QR Stands</title>
  <style>
    body { font-family: Arial; display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
    .tarjeta { width: ${ANCHO_TARJETA}px; text-align: center; border: 1px dashed #999; padding: 10px; page-break-inside: avoid; }
    .tarjeta img { width: 100%; }
    .numero { font-size: 24px; font-weight: bold; margin-top: 5px; }
    @media print { .tarjeta { border: none; } }
  </style>
  </head>
  <body>${tarjetas}</body>
  </html>`;

  fs.writeFileSync('qr-stands-71-90-para-imprimir.html', html);
  console.log('Listo! Abrí qr-stands-71-90-para-imprimir.html');
}

generar();