'use client';

import { useState } from 'react';

import { useCartStore } from '../lib/cart';
import { useShowHideStore } from '../lib/showhide';
import Notice from './Notice';

import '../styles/cart.css';
import { useUserStore } from '../lib/user';

export default function Cart() {
  const items = useCartStore((state) => state.items);
  const { updateQuantity, updatePrice, deleteItem, toggleCheck } =
    useCartStore.getState();

  const user = useUserStore((state) => state.user);

  const showCart = useShowHideStore((state) => state.showCart);
  const toggleCart = useShowHideStore.getState().toggleCart;

  const notice = useShowHideStore((state) => state.notice);
  const viewNotice = useShowHideStore.getState().viewNotice;

  const [checkoutUrl, setCheckoutUrl] = useState(null);

  const [error, setError] = useState(null);

  function updateHandler(vId: string, delta: number) {
    updatePrice(vId, delta);
    updateQuantity(vId, delta);
  }

  async function handleCheckout() {
    const products = items.reduce((checks, item) => {
      if (item.checked) {
        checks.push({
          vId: item.vId,
          quantity: item.quantity,
          size: item.size,
          image: item.image,
        });
      }
      return checks;
    }, []);

    if (!products.length) {
      setError('Select at least on product for checkout!');
      setTimeout(() => setError(null), 3000);
      return;
    }

    const res = await fetch('/api/auth/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(products),
    });

    if (!res.ok) {
      setError('Failed to create checkout');
    } else {
      const data = await res.json();
      console.log(data);
      setCheckoutUrl(data.checkoutUrl);
      viewNotice(true);
    }
  }

  return (
    <>
      {/* Overlay */}
      {showCart && <div className="cart-overlay" onClick={toggleCart} />}

      {/* Cart Panel */}
      <aside className={`cart ${showCart ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button className="cart-close" onClick={toggleCart}>
            ✕
          </button>
        </div>

        <div className="cart-entries">
          {items.length === 0 && (
            <p className="cart-empty">Your cart is empty</p>
          )}

          {items.map((item, i) => (
            <div className="cart-entry" key={`entry-${i}`}>
              <img src={item.image} alt={item.title} />

              <div className="entry-detail">
                <div className="entry-heading">
                  <h4>{item.title}</h4>

                  <i
                    className="entry-delete fa-solid fa-trash-can"
                    onClick={() => deleteItem(item.vId, item.size)}
                  ></i>
                </div>

                <div className="entry-stats">
                  <p className="entry-price">${item.totalPrice}</p>

                  {item.size !== 'One Size' && (
                    <span className="size">
                      Size: {item.size.toUpperCase()}
                    </span>
                  )}

                  <div className="pieces">
                    <span
                      className="dec"
                      onClick={() => updateHandler(item.vId, -1)}
                    >
                      -
                    </span>
                    <span className="entry-pieces">{item.quantity}</span>
                    <span
                      className="inc"
                      onClick={() => updateHandler(item.vId, 1)}
                    >
                      +
                    </span>
                  </div>

                  <span
                    className="entry-check"
                    onClick={() => toggleCheck(item.vId)}
                  >
                    {item.checked ? '✓' : ''}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && <p className="cart-error">{error}</p>}

        <div className="cart-footer">
          <button className="checkout-btn" onClick={handleCheckout}>
            Checkout
          </button>
        </div>
      </aside>
      {notice && <Notice checkoutUrl={checkoutUrl} />}
    </>
  );
}
