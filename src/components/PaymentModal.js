/* ==========================================================================
   DHUN — Payment Window Component (Premium Ad-Free Music - ₹11/month)
   ========================================================================== */

import { uiStore, authStore, playerStore } from '../store/index.js';
import { getIcon } from '../utils/icons.js';
import { $, $$, h, storage } from '../utils/format.js';

let paymentModalEl = null;
const FREE_SONG_LIMIT = 5;

/** Check premium status */
export function isUserPremium() {
  const premium = storage.get('dhun-premium');
  if (!premium) return false;
  // Check if expired
  if (premium.expiresAt && Date.now() > premium.expiresAt) {
    storage.remove('dhun-premium');
    return false;
  }
  return true;
}

/** Get free play count */
export function getFreePlayCount() {
  const count = storage.get('dhun-free-play-count');
  return typeof count === 'number' ? count : 0;
}

/** Reset free play count (call after successful payment) */
export function resetFreePlayCount() {
  storage.set('dhun-played-tracks', []);
  storage.set('dhun-free-play-count', 0);
}

/** Increment free play count and return whether user can play */
export function checkAndTrackPlay(trackId) {
  if (isUserPremium()) return true;

  let playedTracks = storage.get('dhun-played-tracks') || [];

  // If track already in played list, allow playback without incrementing limit
  if (playedTracks.includes(trackId)) {
    return true;
  }

  if (playedTracks.length >= FREE_SONG_LIMIT) {
    // Limit reached! Open payment window
    openPaymentModal();
    return false;
  }

  // Add to played tracks
  playedTracks.push(trackId);
  storage.set('dhun-played-tracks', playedTracks);
  storage.set('dhun-free-play-count', playedTracks.length);

  return true;
}

/** Create Payment Modal */
export function createPaymentModal() {
  if (paymentModalEl) return paymentModalEl;

  paymentModalEl = h('div', { class: 'modal-overlay', id: 'paymentModal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'paymentTitle' }, [
    h('div', { class: 'modal payment-modal' }, [
      h('button', { class: 'modal-close', 'aria-label': 'Close', onclick: closePaymentModal }, getIcon('close')),

      h('div', { class: 'payment-header' }, [
        h('div', { class: 'payment-badge' }, 'PREMIUM AD-FREE'),
        h('h2', { id: 'paymentTitle' }, 'Unlock Unlimited Music'),
        h('p', { class: 'modal-subtitle' }, 'You have reached your 5 free song limit. Upgrade to enjoy ad-free music, unlimited skips, and crystal-clear audio.')
      ]),

      h('div', { class: 'pricing-card' }, [
        h('div', { class: 'price-tag' }, [
          h('span', { class: 'currency' }, '₹'),
          h('span', { class: 'amount' }, '11'),
          h('span', { class: 'period' }, '/ month')
        ]),
        h('ul', { class: 'perks-list' }, [
          h('li', {}, [getIcon('check'), ' Unlimited song playback (no 5-song limit)']),
          h('li', {}, [getIcon('check'), ' 100% Ad-free listening experience']),
          h('li', {}, [getIcon('check'), ' High-fidelity audio quality']),
          h('li', {}, [getIcon('check'), ' Cancel anytime'])
        ])
      ]),

      h('div', { class: 'payment-actions' }, [
        h('button', { class: 'btn accent btn-block pay-btn', onclick: handlePaymentSuccess }, 'Pay ₹11 & Subscribe Now'),
        h('button', { class: 'btn line btn-block', onclick: closePaymentModal }, 'Maybe Later')
      ]),

      h('p', { class: 'payment-secure-note' }, [
        getIcon('lock'), ' Secure 256-bit SSL encryption · Powered by DHUN SecurePay'
      ])
    ])
  ]);

  addPaymentModalStyles();
  document.body.appendChild(paymentModalEl);
  return paymentModalEl;
}

/** Add Payment Modal Styles - only payment-specific styles */
function addPaymentModalStyles() {
  if (document.getElementById('paymentModalStyles')) return;

  const style = document.createElement('style');
  style.id = 'paymentModalStyles';
  style.textContent = `
    /* Payment Modal - payment-specific styles */
    .payment-modal {
      max-width: 440px;
      text-align: center;
      padding: 32px;
    }
    .payment-badge {
      display: inline-block;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .1em;
      text-transform: uppercase;
      background: color-mix(in srgb, var(--accent) 15%, transparent);
      color: var(--accent);
      padding: 6px 12px;
      border-radius: 999px;
      margin-bottom: 16px;
    }
    .payment-modal h2 {
      font-size: 26px;
      font-weight: 800;
      margin: 0 0 8px 0;
      letter-spacing: -.02em;
    }
    .payment-modal .modal-subtitle {
      font-family: var(--mono);
      font-size: 14px;
      color: var(--ink-2);
      margin-bottom: 24px;
      line-height: 1.5;
    }
    .pricing-card {
      background: var(--paper-2);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 24px;
      text-align: left;
    }
    .price-tag {
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 2px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--line);
    }
    .price-tag .currency {
      font-size: 24px;
      font-weight: 700;
      color: var(--accent);
    }
    .price-tag .amount {
      font-size: 48px;
      font-weight: 800;
      letter-spacing: -.03em;
    }
    .price-tag .period {
      font-family: var(--mono);
      font-size: 13px;
      color: var(--ink-2);
      margin-left: 4px;
    }
    .perks-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .perks-list li {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 500;
    }
    .perks-list li svg {
      width: 16px;
      height: 16px;
      color: #2E7D32;
      flex: none;
    }
    .payment-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .pay-btn {
      font-size: 16px;
      padding: 14px 24px;
      justify-content: center;
    }
    .payment-secure-note {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--ink-2);
      margin: 0;
    }
    .payment-secure-note svg {
      width: 12px;
      height: 12px;
    }
  `;
  document.head.appendChild(style);
}

/** Open Payment Modal */
export function openPaymentModal() {
  if (!paymentModalEl) {
    createPaymentModal();
  }
  paymentModalEl.classList.add('open');
  document.body.style.overflow = 'hidden';
}

/** Close Payment Modal */
export function closePaymentModal() {
  if (paymentModalEl) {
    paymentModalEl.classList.remove('open');
    document.body.style.overflow = '';
  }
}

/** Handle Successful Payment (₹11 for 1 month) */
function handlePaymentSuccess() {
  const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
  const premiumData = {
    subscribedAt: Date.now(),
    expiresAt: Date.now() + oneMonthMs,
    plan: 'monthly-11',
    amount: 11
  };

  storage.set('dhun-premium', premiumData);
  resetFreePlayCount();

  // Show toast notification
  showToast('Payment successful! Premium Ad-Free activated for 1 month 🎉', 'success');
  closePaymentModal();
}

/** Toast helper */
function showToast(message, type = 'info') {
  const toast = h('div', { class: `toast toast-${type}` }, message);
  document.body.appendChild(toast);
  toast.offsetHeight;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 200);
  }, 3500);
}

/** Add toast styles if not already added */
function initToastStyles() {
  if (document.getElementById('toastStyles')) return;

  const style = document.createElement('style');
  style.id = 'toastStyles';
  style.textContent = `
    .toast { position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%) translateY(100px); padding: 12px 24px; background: var(--ink); color: var(--paper); border-radius: 999px; font-weight: 500; font-size: 14px; z-index: 200; opacity: 0; transition: transform .3s, opacity .3s; box-shadow: 0 12px 24px -12px rgba(0,0,0,.3); }
    .toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
    .toast-success { background: #2E7D32; }
    .toast-error { background: var(--accent); }
    @media (max-width: 480px) { .toast { left: 16px; right: 16px; transform: none; bottom: 90px; text-align: center; } .toast.show { transform: translateY(0); } }
  `;
  document.head.appendChild(style);
}

// Initialize toast styles when modal is created
initToastStyles();