// Crea el cobro en Mercado Pago y manda al cliente directo a pagar
const PLANES = {
  curso: { titulo: 'Curso de animaciones con IA', precio: 29999 },
  correccion: { titulo: 'Curso de animaciones con IA + corrección de tu primer video', precio: 39999 },
  reel: { titulo: 'Curso de animaciones con IA + 1 reel hecho', precio: 44999 }
};
module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const site = 'https://' + host; // siempre la dirección real del sitio, no depende de variables
  const pedido = String(req.query.plan || '');
  const plan = Object.keys(PLANES).includes(pedido) ? pedido : 'curso';
  try {
    const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + (process.env.MP_ACCESS_TOKEN || '').trim(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ title: PLANES[plan].titulo, quantity: 1, unit_price: PLANES[plan].precio, currency_id: 'ARS' }],
        back_urls: { success: site + '/', failure: site + '/', pending: site + '/' },
        auto_return: 'approved',
        external_reference: 'curso-animaciones' + (plan === 'curso' ? '' : '-' + plan)
      })
    });
    const d = await r.json();
    if (!d.init_point) {
      res.status(500).send('No se pudo crear el pago. Respuesta de Mercado Pago: ' + JSON.stringify(d));
      return;
    }
    res.writeHead(302, { Location: d.init_point });
    res.end();
  } catch (e) {
    res.status(500).send('Error: ' + e.message);
  }
};
