/**
 * SARLAXMI LUXURY CART DRAWER ENGINE
 * Centralized cart management across all pages with instant slide-over drawer,
 * hover/click header triggers, live quantity stepper, subtotal calculation,
 * and GoKwik checkout.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'sarlaxmi_cart_items';
  const COUNT_KEY = 'sarlaxmi_cart_count';

  const SarlaxmiCart = {
    getItems: function () {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {
        console.error('Error loading cart:', e);
      }
      return [];
    },

    saveItems: function (items) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        const totalCount = items.reduce((sum, item) => sum + (item.qty || 1), 0);
        localStorage.setItem(COUNT_KEY, totalCount);
        this.updateHeaderBadges(totalCount);
        this.renderDrawer();
      } catch (e) {
        console.error('Error saving cart:', e);
      }
    },

    addItem: function (item) {
      if (!item || !item.title) return;
      const items = this.getItems();
      
      const id = item.id || item.handle || item.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const existing = items.find(i => (i.id && String(i.id) === String(id)) || i.title === item.title);

      const addQty = parseInt(item.qty || 1, 10) || 1;

      if (existing) {
        existing.qty = (existing.qty || 1) + addQty;
      } else {
        items.push({
          id: id,
          title: item.title,
          price: parseFloat(item.price) || 999,
          compare_at: parseFloat(item.compare_at || item.compare_at_price || 0),
          img: item.img || item.img1 || (item.images && item.images[0]) || '/assets/real-floral-heart-ring-1.jpg',
          url: item.url || `/products/${item.handle || id}`,
          qty: addQty
        });
      }

      this.saveItems(items);

      // Trigger Header Badge Animation
      document.querySelectorAll('.sarlaxmi-cart-count, #headerCartCount').forEach(badge => {
        badge.style.transform = 'scale(1.4)';
        badge.style.transition = 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        setTimeout(() => { badge.style.transform = 'scale(1)'; }, 250);
      });

      // Show Toast Notification if function exists
      if (typeof window.showToast === 'function') {
        window.showToast(`🛍️ Added "${item.title}" to Shopping Bag!`);
      } else if (typeof window.showPdpToast === 'function') {
        window.showPdpToast(`🛍️ Added "${item.title}" to Shopping Bag!`);
      }

      // Open Cart Drawer smoothly (NO POPUP MODAL!)
      this.open();
    },

    updateQty: function (id, delta) {
      const items = this.getItems();
      const item = items.find(i => String(i.id) === String(id) || i.title === id);
      if (!item) return;

      item.qty = (item.qty || 1) + delta;
      if (item.qty <= 0) {
        this.removeItem(id);
      } else {
        this.saveItems(items);
      }
    },

    removeItem: function (id) {
      let items = this.getItems();
      items = items.filter(i => String(i.id) !== String(id) && i.title !== id);
      this.saveItems(items);
    },

    getTotalCount: function () {
      const items = this.getItems();
      return items.reduce((sum, item) => sum + (item.qty || 1), 0);
    },

    getSubtotal: function () {
      const items = this.getItems();
      return items.reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);
    },

    updateHeaderBadges: function (count) {
      const displayCount = typeof count === 'number' ? count : this.getTotalCount();
      document.querySelectorAll('.sarlaxmi-cart-count, #headerCartCount, .sarlaxmi-header-cart-badge, .cart-count-bubble').forEach(el => {
        el.textContent = displayCount;
      });
      const drawerCount = document.getElementById('cartDrawerCount');
      if (drawerCount) drawerCount.textContent = displayCount;
    },

    open: function () {
      this.ensureDrawerInDOM();
      this.renderDrawer();
      const drawer = document.getElementById('sarlaxmiCartDrawer');
      const backdrop = document.getElementById('sarlaxmiCartBackdrop');
      if (drawer && backdrop) {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      }
    },

    close: function () {
      const drawer = document.getElementById('sarlaxmiCartDrawer');
      const backdrop = document.getElementById('sarlaxmiCartBackdrop');
      if (drawer && backdrop) {
        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        document.body.style.overflow = '';
      }
    },

    ensureDrawerInDOM: function () {
      if (document.getElementById('sarlaxmiCartDrawer')) return;

      // Create Backdrop
      const backdrop = document.createElement('div');
      backdrop.id = 'sarlaxmiCartBackdrop';
      backdrop.className = 'sarlaxmi-cart-backdrop';
      backdrop.addEventListener('click', () => SarlaxmiCart.close());
      document.body.appendChild(backdrop);

      // Create Drawer Container
      const drawer = document.createElement('div');
      drawer.id = 'sarlaxmiCartDrawer';
      drawer.className = 'sarlaxmi-cart-drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Shopping Bag');

      drawer.innerHTML = `
        <!-- Drawer Header -->
        <div class="sarlaxmi-cd-header">
          <div class="sarlaxmi-cd-header-left">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F7D493" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <h3 class="sarlaxmi-cd-title">Your Shopping Bag</h3>
            <span class="sarlaxmi-cd-count-badge" id="cartDrawerCount">0</span>
          </div>
          <button type="button" class="sarlaxmi-cd-close-btn" id="cartDrawerCloseBtn" aria-label="Close Shopping Bag">&times;</button>
        </div>

        <!-- Cart Items Scroll Area (Clean, No extra shipping strip) -->
        <div class="sarlaxmi-cd-body" id="cartDrawerBody">
          <!-- Rendered dynamically -->
        </div>

        <!-- Cart Summary Footer -->
        <div class="sarlaxmi-cd-footer" id="cartDrawerFooter">
          <div class="sarlaxmi-cd-summary-row">
            <span>Subtotal</span>
            <span id="cartDrawerSubtotal" style="font-weight: 700; color: #212121;">₹ 0</span>
          </div>
          <div class="sarlaxmi-cd-summary-row">
            <span>Express Shipping (Pan-India)</span>
            <span class="sarlaxmi-cd-free-shipping-tag">FREE</span>
          </div>
          <div class="sarlaxmi-cd-summary-row sarlaxmi-cd-summary-total">
            <span>Estimated Total:</span>
            <span class="sarlaxmi-cd-total-amt" id="cartDrawerTotal">₹ 0</span>
          </div>
          
          <button type="button" class="sarlaxmi-cd-checkout-btn" id="cartDrawerCheckoutBtn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            <span>PROCEED TO CHECKOUT</span>
          </button>

          <button type="button" class="sarlaxmi-cd-continue-btn" id="cartDrawerContinueBtn">
            Continue Shopping &rarr;
          </button>

          <div class="sarlaxmi-cd-trust-badges">
            <span>🛡️ 18K Real Gold PVD</span>
            <span>•</span>
            <span>💧 100% Waterproof</span>
            <span>•</span>
            <span>✨ 2-Day Returns</span>
          </div>
        </div>
      `;

      document.body.appendChild(drawer);

      // Bind close buttons
      const closeBtn = document.getElementById('cartDrawerCloseBtn');
      if (closeBtn) closeBtn.addEventListener('click', () => SarlaxmiCart.close());

      const contBtn = document.getElementById('cartDrawerContinueBtn');
      if (contBtn) contBtn.addEventListener('click', () => SarlaxmiCart.close());

      // Bind checkout button
      const checkoutBtn = document.getElementById('cartDrawerCheckoutBtn');
      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
          const items = SarlaxmiCart.getItems();
          if (items.length === 0) return;

          const total = SarlaxmiCart.getSubtotal();
          const firstItem = items[0];
          const desc = items.length === 1 ? firstItem.title : `${firstItem.title} + ${items.length - 1} more items`;

          if (typeof window.openGokwikModal === 'function') {
            SarlaxmiCart.close();
            window.openGokwikModal(desc, total);
          } else if (typeof window.openPdpGokwikModal === 'function') {
            SarlaxmiCart.close();
            window.openPdpGokwikModal(desc, total);
          } else {
            window.location.href = '/checkout';
          }
        });
      }

      // Close on ESC
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') SarlaxmiCart.close();
      });
    },

    renderDrawer: function () {
      this.ensureDrawerInDOM();
      const body = document.getElementById('cartDrawerBody');
      const footer = document.getElementById('cartDrawerFooter');
      const countEl = document.getElementById('cartDrawerCount');
      const subtotalEl = document.getElementById('cartDrawerSubtotal');
      const totalEl = document.getElementById('cartDrawerTotal');

      if (!body) return;

      const items = this.getItems();
      const totalCount = this.getTotalCount();
      const subtotal = this.getSubtotal();

      if (countEl) countEl.textContent = totalCount;
      if (subtotalEl) subtotalEl.textContent = `₹ ${subtotal.toLocaleString('en-IN')}`;
      if (totalEl) totalEl.textContent = `₹ ${subtotal.toLocaleString('en-IN')}`;

      if (items.length === 0) {
        if (footer) footer.style.display = 'none';
        body.innerHTML = `
          <div class="sarlaxmi-cd-empty">
            <div class="sarlaxmi-cd-empty-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </div>
            <h4 class="sarlaxmi-cd-empty-title">Your Bag is Empty</h4>
            <p class="sarlaxmi-cd-empty-desc">Discover our handcrafted 18K Real Gold PVD &amp; Waterproof creations.</p>
            <button type="button" class="sarlaxmi-cd-empty-btn" onclick="SarlaxmiCart.close()">
              EXPLORE COLLECTIONS
            </button>
          </div>
        `;
        return;
      }

      if (footer) footer.style.display = 'block';

      body.innerHTML = items.map(item => {
        const itemLineTotal = (item.price * (item.qty || 1)).toLocaleString('en-IN');
        const compareHTML = item.compare_at > item.price ? 
          `<span class="sarlaxmi-cd-item-compare">₹ ${(item.compare_at * (item.qty || 1)).toLocaleString('en-IN')}</span>` : '';

        return `
          <div class="sarlaxmi-cd-item" data-id="${item.id}">
            <div class="sarlaxmi-cd-item-img-wrap">
              <img src="${item.img}" alt="${item.title}" class="sarlaxmi-cd-item-img" loading="lazy">
            </div>
            <div class="sarlaxmi-cd-item-info">
              <div class="sarlaxmi-cd-item-top">
                <a href="${item.url}" class="sarlaxmi-cd-item-title">${item.title}</a>
                <button type="button" class="sarlaxmi-cd-remove-btn" onclick="window.SarlaxmiCart.removeItem('${item.id}')" title="Remove item" aria-label="Remove item">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
              </div>
              <div class="sarlaxmi-cd-item-meta">18K REAL GOLD PVD • WATERPROOF</div>
              <div class="sarlaxmi-cd-item-bottom">
                <div class="sarlaxmi-cd-stepper">
                  <button type="button" class="sarlaxmi-cd-step-btn" onclick="window.SarlaxmiCart.updateQty('${item.id}', -1)" aria-label="Decrease quantity">&minus;</button>
                  <span class="sarlaxmi-cd-step-qty">${item.qty || 1}</span>
                  <button type="button" class="sarlaxmi-cd-step-btn" onclick="window.SarlaxmiCart.updateQty('${item.id}', 1)" aria-label="Increase quantity">&plus;</button>
                </div>
                <div class="sarlaxmi-cd-item-price">
                  ₹ ${itemLineTotal} ${compareHTML}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    },

    // Bind triggers on all header cart links and badges (BOTH CLICK & HOVER)
    bindHeaderTriggers: function () {
      const selectors = [
        '.sarlaxmi-icon-btn[aria-label="Cart"]',
        '.sarlaxmi-icon-btn[title*="Bag"]',
        '.header__icon--cart',
        'a[href*="/checkout"]',
        'a[href*="cart.html"]',
        'a[aria-label="Shopping Cart"]',
        'a[aria-label="Shopping Bag"]',
        '.sarlaxmi-cart-count',
        '#headerCartCount',
        '#pdpHeaderCartBtn'
      ];

      document.querySelectorAll(selectors.join(',')).forEach(el => {
        const target = el.tagName === 'A' || el.tagName === 'BUTTON' ? el : el.closest('a') || el;
        if (target && !target.hasAttribute('data-cd-bound')) {
          target.setAttribute('data-cd-bound', 'true');
          target.style.cursor = 'pointer';

          // 1. Click Trigger -> Open Drawer
          target.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            SarlaxmiCart.open();
          });

          // 2. Hover Trigger -> Open Drawer smoothly
          let hoverTimer = null;
          target.addEventListener('mouseenter', () => {
            hoverTimer = setTimeout(() => {
              SarlaxmiCart.open();
            }, 180);
          });
          target.addEventListener('mouseleave', () => {
            if (hoverTimer) clearTimeout(hoverTimer);
          });
        }
      });
    }
  };

  // Expose to window
  window.SarlaxmiCart = SarlaxmiCart;

  // Global Quick Add Helper for all collection cards across pages
  window.quickAddToCart = function (title, price, img, url, id) {
    SarlaxmiCart.addItem({
      title: title,
      price: price,
      img: img,
      url: url,
      id: id
    });
  };

  // Auto-init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    const existing = SarlaxmiCart.getItems();
    if (existing.length === 0) {
      const savedCount = parseInt(localStorage.getItem(COUNT_KEY) || '1', 10);
      if (savedCount > 0) {
        SarlaxmiCart.saveItems([
          {
            id: 'double-layered-heart-bracelet',
            title: 'Celeste Heart Bracelet',
            price: 1199,
            compare_at: 1499,
            img: 'https://cdn.shopify.com/s/files/1/0639/6041/6390/files/FullSizeRender_7728d204-410c-42a8-8d87-3e1a4eedbab2.jpg?v=1774924520',
            url: 'product.html?handle=double-layered-heart-bracelet',
            qty: savedCount
          }
        ]);
      }
    }

    SarlaxmiCart.updateHeaderBadges();
    SarlaxmiCart.bindHeaderTriggers();

    setTimeout(() => SarlaxmiCart.bindHeaderTriggers(), 600);
    setTimeout(() => SarlaxmiCart.bindHeaderTriggers(), 1800);
  });

})();
