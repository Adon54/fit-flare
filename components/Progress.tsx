'use client';

import '../styles/order.css';

const regularDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });
};

const layers = [
  { label: 'Confirmed', icon: 'circle-check', done: 'green' },
  { label: 'Packaged', icon: 'box', done: 'orange' },
  { label: 'On Shipping', icon: 'ship', done: 'blue' },
  { label: 'Shipped', icon: 'anchor', done: 'purple' },
  { label: 'On Delivery', icon: 'truck', done: 'teal' },
];

export default function Progress({ statuses, progresses, progressed }) {
  return (
    <div className="order-timeline">
      {statuses.map((status, i) => (
        <div className="order-progress" key={`progress-${i}`}>
          <span className="ou-title">{regularDate(status)}</span>
          <i
            className={`fa-solid fa-${layers[i].icon} ou-icon ${progresses[i] && layers[i].done}`}
          ></i>
          <span className="ou-title">{layers[i].label}</span>
        </div>
      ))}

      <div
        className="progress-bar"
        style={{ transform: `scaleX(${progressed})` }}
      ></div>
    </div>
  );
}
