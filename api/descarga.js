// Verifica con Mercado Pago que el pago esté aprobado y recién ahí entrega los links
module.exports = async (req, res) => {
  const id = String(req.query.payment_id || '').replace(/\D/g, '');
  if (!id) { res.status(400).json({ error: 'falta payment_id' }); return; }
  const r = await fetch('https://api.mercadopago.com/v1/payments/' + id, {
    headers: { Authorization: 'Bearer ' + (process.env.MP_ACCESS_TOKEN || '').trim() }
  });
  const p = await r.json();
  // PRUEBA TEMPORAL $100 (link mpago.li/2FjSgVg). Para volver: revertir este commit.
  const ok = p.status === 'approved' && p.currency_id === 'ARS' && p.transaction_amount === 100 &&
    Date.parse(p.date_created) >= Date.parse('2026-12-23T06:00:00Z');
  if (!ok) { res.status(402).json({ error: 'pago no aprobado' }); return; }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ pdf: process.env.URL_PDF, zip: process.env.URL_ZIP });
};
