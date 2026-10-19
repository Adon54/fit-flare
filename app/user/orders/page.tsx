'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '../../../lib/user';

import '../../../styles/order.css';
import Progress from '../../../components/Progress';
import Loader from '../../../components/Loader';

export function formatDate(timestamp: number) {
  const date = new Date(timestamp).toLocaleString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return date;
}

const progressValues = [0, 0.25, 0.5, 0.75, 1];

const progressDes = [
  'We’ve received your order! Our team is currently verifying your details and preparing to start the fulfillment process.',
  'Your items have been carefully picked from our inventory and safely packed. We’re just doing a final quality check before they head out.',
  'Handover in progress! Your package is sealed, labeled, and waiting in our dispatch area for the courier to pick it up.',
  'Your order is on the move! It has left our warehouse and is currently in transit to your local distribution center.',
  'Almost there! Your package is with a local courier and will be arriving at your doorstep sometime today.',
];

export default function OrderPage() {
  // const orders = useUserStore((state) => state.orders);
  // const { setOrders } = useUserStore();
  const [orders, setOrders] = useState([]);

  const [sideOrders, setSideOrders] = useState([]);
  const [error, setError] = useState(null);

  const timeNow = Date.now();

  useEffect(() => {
    async function fetchOrders() {
      const res = await fetch('/api/auth/orders');
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setOrders(data);
        console.log(data);
      }
    }
    fetchOrders();
  }, []);

  return (
    <>
      {/* {error && <div><br></br>{error}</div>} */}
      {sideOrders.length ? (
        <div
          className="order-side-overlay"
          onClick={() => setSideOrders([])}
        ></div>
      ) : (
        ''
      )}
      <div className={`order-sidebar ${sideOrders.length ? 'open' : ''}`}>
        <div className="ordered-header">
          <h4>Ordered Products</h4>
          <button className="od-close" onClick={() => setSideOrders([])}>
            ✕
          </button>
        </div>

        {/* Orders sidebar (listed products details under single order) */}
        <div className="ordered-list">
          {sideOrders.map((product, i) => (
            <div className="order-content od-content" key={`od-${i}`}>
              <img
                className="order-image"
                src={product.image}
                alt={product.title}
              />
              <h3 className="order-title">{product.title}</h3>
              <div className="order-details">
                <p className="order-price">${product.price}</p>
                <p className="order-size">Size: {product.size}</p>
                <p className="order-quantity">*{product.quantity}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {orders?.length ? (
        <div className="orders-container">
          {orders.map((order, index) => {
            const statusArr = [
              order.track.confirmed,
              order.track.packagesAt,
              order.track.shippingAt,
              order.track.shippedAt,
              order.track.deliveryAt,
            ];
            const progressArr = statusArr.map((status) => status < timeNow);
            const progressIdx = progressArr.lastIndexOf(true);
            const progressed = progressValues[progressIdx];
            const des = progressDes[progressIdx];

            return (
              <div key={index} className="order-card">
                <div className="order-time">
                  {formatDate(order.track.confirmed)}
                </div>

                {order.products.length > 1 ? (
                  <div className="order-content">
                    <img
                      src={order.products[0].image}
                      alt=""
                      className="order-img-1"
                    />
                    <img
                      src={order.products[1].image}
                      alt=""
                      className="order-img-2"
                    />
                    {order.products.length > 2 && (
                      <span className="extras">
                        +{order.products.length - 2}
                      </span>
                    )}
                    <h3 className="order-title">
                      For more details click Products!
                    </h3>

                    <div className="order-details">
                      <p className="order-price">
                        $
                        {order.products.reduce(
                          (acc, cur) => acc + +cur.price,
                          0,
                        )}
                      </p>
                      <p className="order-quantity">
                        *
                        {order.products.reduce(
                          (acc, cur) => acc + cur.quantity,
                          0,
                        )}
                      </p>
                      <button
                        className="detail-btn"
                        onClick={() => setSideOrders(order.products)}
                      >
                        Products
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="order-content">
                    <img
                      className="order-image"
                      src={order.products[0].image}
                      alt={order.products[0].title}
                    />
                    <h3 className="order-title">{order.products[0].title}</h3>
                    <div className="order-details">
                      <p className="order-price">${order.products[0].price}</p>
                      <p className="order-size">
                        Size: {order.products[0].size}
                      </p>
                      <p className="order-quantity">
                        *{order.products[0].quantity}
                      </p>
                    </div>
                  </div>
                )}

                <Progress
                  statuses={statusArr}
                  progresses={progressArr}
                  progressed={progressed}
                />

                <div className="ou-des">{des}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <Loader />
      )}
    </>
  );
}
