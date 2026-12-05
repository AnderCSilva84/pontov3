const { createHash } = require('node:crypto');
const { HttpsError } = require('firebase-functions/v2/https');
const hash = valor => createHash('sha256').update(valor).digest('hex');
const reservaRef = (db, grupoId) => db.doc(`assinaturasEventos/reserva_canais_${hash(grupoId)}`);

// Sem liberação por relógio: checkout/compra pode concluir depois do timeout.
// A liberação futura exige reconciliação financeira de AMBOS os canais.
function exigirReservaLivre(reserva) {
  if (reserva && reserva.estado !== 'liberada_confirmada') {
    throw new HttpsError('resource-exhausted', 'Contratação anterior aguarda reconciliação.');
  }
}
module.exports = { hash, reservaRef, exigirReservaLivre };
