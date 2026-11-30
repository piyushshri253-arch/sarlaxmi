/**
 * Sarlaxmi Welcome Offer Popup Controller
 * - Only triggers if explicitly forced via ?popup=true
 * - Does not block users or interrupt cart interactions
 * - Supports instant copy code & form handling
 */

(function() {
  function initPopup() {
    const overlay = document.getElementById('sarlaxmiOfferPopup');
    const closeBtn = document.getElementById('sarlaxmiPopupClose');
    if (!overlay) return;

    function openPopup() {
      overlay.classList.add('is-active');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closePopup() {
      overlay.classList.remove('is-active');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      sessionStorage.setItem('sarlaxmi_popup_seen', 'true');
    }

    // Expose for testing/manual trigger
    window.sarlaxmiOpenPopup = openPopup;
    window.sarlaxmiClosePopup = closePopup;

    // Only force open if URL explicitly contains ?popup=true
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('popup') === 'true') {
      setTimeout(openPopup, 800);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closePopup);
    }

    // Click outside to close
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closePopup();
      }
    });

    // ESC key to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-active')) {
        closePopup();
      }
    });
  }

  // Claim offer submit
  window.sarlaxmiClaimOffer = function() {
    const form = document.getElementById('sarlaxmiPopupForm');
    const success = document.getElementById('sarlaxmiPopupSuccess');
    if (form && success) {
      form.style.display = 'none';
      success.style.display = 'block';
    }
  };

  // Copy coupon code
  window.sarlaxmiCopyCode = function() {
    const code = document.getElementById('sarlaxmiCouponCode');
    const textEl = document.getElementById('sarlaxmiCopyText');
    if (!code) return;

    navigator.clipboard.writeText(code.textContent.trim()).then(() => {
      if (textEl) {
        textEl.textContent = '✓ CODE COPIED!';
        setTimeout(() => {
          textEl.textContent = 'TAP TO COPY CODE';
        }, 2500);
      }
    }).catch(() => {
      if (textEl) textEl.textContent = 'CODE: ' + code.textContent.trim();
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPopup);
  } else {
    initPopup();
  }
})();
