import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { adminDB } from '../../../../services/firebaseAdmin';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const hmac = req.headers.get('x-shopify-hmac-sha256') || '';

  const hash = crypto
    .createHmac('sha256', process.env.SHOPIFY_WEBHOOK_SECRET!)
    .update(body)
    .digest('base64');

  if (hash !== hmac) {
    return new Response('Unauthorized', { status: 401 });
  }

  const order = JSON.parse(body);

  const userId = order.note_attributes.find(
    (attr: { name: string; value: string }) => attr.name === 'user_id',
  )?.value;

  if (!userId) {
    return new Response('OK', { status: 200 });
  }

  const timeNow = Date.now();
  const perDayMill = 24 * 60 * 60 * 1000;

  const orderData = {
    products: [],
    track: {
      confirmed: timeNow,
      packagesAt: timeNow + 2 * perDayMill,
      shippingAt: timeNow + 4 * perDayMill,
      shippedAt: timeNow + 12 * perDayMill,
      deliveryAt: timeNow + 14 * perDayMill,
    },
    receiveAt: timeNow + 15 * perDayMill,
    PIDS: [],
  };

  order.line_items.forEach((item, i) => {
    const productId = item.product_id.toString();
    const variantId = item.variant_id.toString();

    orderData.products[i] = {
      PVID: `${productId}_${variantId}`,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
    };

    orderData.PIDS[i] = productId;
  });

  order.line_items.forEach((lineItem, i) =>
    lineItem.properties.forEach(
      (prop) => (orderData.products[i][prop.name] = prop.value),
    ),
  );

  const orderId = order.id.toString();

  await adminDB
    .collection('users')
    .doc(userId)
    .collection('orders')
    .doc(orderId)
    .set(orderData);

  return new Response('OK', { status: 200 });
}
