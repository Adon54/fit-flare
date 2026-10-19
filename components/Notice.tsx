'use client';
import { useState } from 'react';

import Link from 'next/link';

import '../styles/notice.css';
import { useShowHideStore } from '../lib/showhide';

import { useCartStore } from '../lib/cart';

export default function Notice({ checkoutUrl }) {
  const password = 'skawpu';
  const [copied, setCopied] = useState(false);

  const viewNotice = useShowHideStore.getState().viewNotice;
  const removeChecks = useCartStore.getState().removeChecks;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
  };

  function popupClose() {
    viewNotice(false);
    removeChecks();
  }

  return (
    <div className="notice-overlay">
      <div className="notice-box">
        <button className="popup-close" onClick={() => popupClose()}>
          ✕
        </button>
        <p>
          After clicking{' '}
          <span style={{ textDecoration: 'underline' }}>Proceed</span>, you'll
          be directed to new tab. If you're asked for password, copy and enter
          the password below.
        </p>
        <br></br>
        <p>
          Then close that tab and again click{' '}
          <span style={{ textDecoration: 'underline' }}>Proceed</span> to
          finally go to the checkout page for completing payment
        </p>

        <div className="notice-password">
          <span>{password}</span>
          <button className="copy-btn" onClick={handleCopy}>
            <i
              className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'}
            ></i>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <Link
          className="notice-done"
          href={checkoutUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Proceed
        </Link>
      </div>
    </div>
  );
}
