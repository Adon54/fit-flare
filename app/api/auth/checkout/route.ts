import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

import { GQLAdmin } from '../../../../services/graphqlAdmin';
import { GQLFetch } from '../../../../services/graphqlFetch';

import { catchHandler } from '../../../../services/wrapper';

export const POST = catchHandler(async (req: Request) => {
  const cartItems = await req.json();

  const invalid = cartItems.some(
    (item) => typeof item.quantity !== 'number' || item.quantity < 0,
  );
  if (invalid) {
    return NextResponse.json({ message: 'Invalid quantity' }, { status: 400 });
  }

  const uid = req.headers.get('x-auth-user-id');

  const query = fs.readFileSync(
    path.join(process.cwd(), 'request/checkout.gql'),
    'utf8',
  );

  let overAmount, limited, stock;

  const invQuery = fs.readFileSync(
    path.join(process.cwd(), 'request/inventory.gql'),
    'utf8',
  );

  for (const item of cartItems) {
    const data = await GQLAdmin.request(invQuery, {
      variantId: item.vId,
    });

    const available =
      data.productVariant.inventoryItem.inventoryLevels.edges[0].node
        .quantities[0].quantity;

    if (item.quantity > available) {
      overAmount = true;
      limited = item.vId;
      stock = available;
      break;
    }
  }

  if (overAmount) {
    return NextResponse.json(
      {
        message: 'Requested quantity exceeds available stock.',
        limited,
        stock,
      },
      { status: 409 },
    );
  }

  const variables = {
    input: {
      lines: cartItems.map((item) => {
        return {
          merchandiseId: item.vId,
          quantity: item.quantity,
          attributes: [
            { key: 'size', value: item.size },
            { key: 'image', value: item.image },
          ],
        };
      }),
      attributes: [{ key: 'user_id', value: uid }],
    },
  };

  const data = await GQLFetch.request(query, variables);

  return NextResponse.json({
    checkoutUrl: data.cartCreate.cart.checkoutUrl,
  });
});
