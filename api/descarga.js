// Verifica con Mercado Pago que el pago esté aprobado y recién ahí entrega los links
const PLANES = {
  'curso-animaciones': ['curso', 29999],
  'curso-animaciones-correccion': ['correccion', 39999],
  'curso-animaciones-reel': ['reel', 44999]
};
module.exports = async (req, res) => {
  const id = String(req.query.payment_id || '').replace(/\D/g, '');
  if (!id) { res.status(400).json({ error: 'falta payment_id' }); return; }
  const r = await fetch('https://api.mercadopago.com/v1/payments/' + id, {
    headers: { Authorization: 'Bearer ' + (process.env.MP_ACCESS_TOKEN || '').trim() }
  });
  const p = await r.json();
  const plan = PLANES[p.external_reference];
  const ok = p.status === 'approved' && plan && p.transaction_amount >= plan[1];
  if (!ok) { res.status(402).json({ error: 'pago no aprobado' }); return; }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ drive: process.env.URL_DRIVE, plan: plan[0] });
};
