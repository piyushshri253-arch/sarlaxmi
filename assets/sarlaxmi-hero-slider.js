/**
 * Sarlaxmi Immersive Hero Slider Web Component
 * - Multi-slide crossfade with CaratLane-style video slide
 * - Circular navigation arrows & progress dashes
 * - Touch Swipe & Keyboard Navigation
 * - Interactive Hotspot Pin Popups & Lookbook Dock Toggle
 * - 1-Click Copy Coupon Interaction on CaratLane Offer Cards
 * - Subtle Desktop Mouse Parallax
 */

if (!customElements.get('sarlaxmi-hero-slider')) {
  class SarlaxmiHeroSlider extends HTMLElement {
    constructor() {
      super();
      this.slides = this.querySelectorAll('.sarlaxmi-slide');
      this.indicators = this.querySelectorAll('.sarlaxmi-indicator');
      this.dashes = this.querySelectorAll('.sarlaxmi-dash');
      this.pillCounter = document.querySelector('.sarlaxmi-pill-counter');
      this.pillDots = document.querySelectorAll('.sarlaxmi-pill-dot');
      this.counterCurrent = this.querySelector('.counter-current');
      this.prevBtn = this.querySelector('.sarlaxmi-caratlane-arrow--prev') || this.querySelector('.sarlaxmi-arrow--prev');
      this.nextBtn = this.querySelector('.sarlaxmi-caratlane-arrow--next') || this.querySelector('.sarlaxmi-arrow--next');
      this.currentIndex = 0;
      this.totalSlides = this.slides.length;
      this.autoplayEnabled = this.dataset.autoplay === 'true';
      this.autoplaySpeed = parseInt(this.dataset.speed, 10) || 6000;
      this.timer = null;
      this.isPaused = false;
      this.touchStartX = 0;
      this.touchEndX = 0;
    }

    connectedCallback() {
      if (this.totalSlides <= 1) return;

      this.initEvents();
      if (this.pillCounter) {
        this.pillCounter.textContent = `1/${this.totalSlides}`;
      }
      this.initHotspots();
      this.initLookbookDock();
      this.initCouponButtons();

      // Ensure active video is playing
      const firstVideo = this.slides[0]?.querySelector('video');
      if (firstVideo) {
        firstVideo.play().catch(() => {});
      }

      if (this.autoplayEnabled) {
        this.startAutoplay();
      }
    }

    initEvents() {
      // Prev / Next button clicks
      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', () => {
          this.goToSlide((this.currentIndex - 1 + this.totalSlides) % this.totalSlides);
          this.restartAutoplay();
        });
      }

      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => {
          this.goToSlide((this.currentIndex + 1) % this.totalSlides);
          this.restartAutoplay();
        });
      }

      // Indicator bar clicks (Tanishq style)
      this.indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
          this.goToSlide(index);
          this.restartAutoplay();
        });
      });

      // Dash indicators clicks (CaratLane style)
      this.dashes.forEach((dash, index) => {
        dash.addEventListener('click', () => {
          this.goToSlide(index);
          this.restartAutoplay();
        });
      });

      // Bottom Pill Dots clicks
      this.pillDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
          this.goToSlide(index);
          this.restartAutoplay();
        });
      });

      // Pause autoplay on mouse hover (Desktop)
      this.addEventListener('mouseenter', () => {
        this.isPaused = true;
        this.stopAutoplay();
      });

      this.addEventListener('mouseleave', () => {
        this.isPaused = false;
        if (this.autoplayEnabled) {
          this.startAutoplay();
        }
      });

      // Touch swipe gestures (Mobile)
      this.addEventListener('touchstart', (e) => {
        this.touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      this.addEventListener('touchend', (e) => {
        this.touchEndX = e.changedTouches[0].screenX;
        this.handleSwipe();
      }, { passive: true });

      // Keyboard left/right arrows
      this.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          this.goToSlide((this.currentIndex - 1 + this.totalSlides) % this.totalSlides);
          this.restartAutoplay();
        } else if (e.key === 'ArrowRight') {
          this.goToSlide((this.currentIndex + 1) % this.totalSlides);
          this.restartAutoplay();
        }
      });
    }

    handleSwipe() {
      const threshold = 50;
      const diff = this.touchStartX - this.touchEndX;
      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          this.goToSlide((this.currentIndex + 1) % this.totalSlides);
        } else {
          this.goToSlide((this.currentIndex - 1 + this.totalSlides) % this.totalSlides);
        }
        this.restartAutoplay();
      }
    }

    goToSlide(targetIndex) {
      if (targetIndex === this.currentIndex) return;

      // Close open hotspots and lookbook dock
      this.querySelectorAll('.sarlaxmi-hotspot.is-open').forEach(el => el.classList.remove('is-open'));
      this.querySelectorAll('.sarlaxmi-lookbook-dock.is-open').forEach(el => el.classList.remove('is-open'));

      // Pause current video if any
      const currentVideo = this.slides[this.currentIndex]?.querySelector('video');
      if (currentVideo) {
        currentVideo.pause();
      }

      // Update slide active state
      this.slides[this.currentIndex].classList.remove('is-active');
      this.slides[targetIndex].classList.add('is-active');

      // Play target video if any
      const targetVideo = this.slides[targetIndex]?.querySelector('video');
      if (targetVideo) {
        targetVideo.currentTime = 0;
        targetVideo.play().catch(() => {});
      }

      // Update Tanishq indicators
      this.indicators.forEach((ind, i) => {
        if (i === targetIndex) {
          ind.classList.add('is-active');
          const fill = ind.querySelector('.indicator-fill');
          if (fill) {
            fill.style.animation = 'none';
            void fill.offsetWidth;
            fill.style.animation = '';
          }
        } else {
          ind.classList.remove('is-active');
        }
      });

      // Update CaratLane dashes
      this.dashes.forEach((dash, i) => {
        if (i === targetIndex) {
          dash.classList.add('is-active');
        } else {
          dash.classList.remove('is-active');
        }
      });

      // Update CaratLane Pill Counter and Dots
      if (this.pillCounter) {
        this.pillCounter.textContent = `${targetIndex + 1}/${this.totalSlides}`;
      }
      this.pillDots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === targetIndex);
      });

      // Update counter
      if (this.counterCurrent) {
        this.counterCurrent.textContent = `0${targetIndex + 1}`;
      }

      this.currentIndex = targetIndex;
    }

    startAutoplay() {
      this.stopAutoplay();
      this.timer = setInterval(() => {
        if (!this.isPaused) {
          this.goToSlide((this.currentIndex + 1) % this.totalSlides);
        }
      }, this.autoplaySpeed);
    }

    stopAutoplay() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    restartAutoplay() {
      if (this.autoplayEnabled) {
        this.startAutoplay();
      }
    }

    /* ------------------------------------------------------------------------
       Interactive Hotspot Popups on Model
       ------------------------------------------------------------------------ */
    initHotspots() {
      const hotspots = this.querySelectorAll('.sarlaxmi-hotspot');
      hotspots.forEach(hotspot => {
        const trigger = hotspot.querySelector('.sarlaxmi-hotspot__trigger');
        if (!trigger) return;

        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = hotspot.classList.contains('is-open');
          hotspots.forEach(h => h.classList.remove('is-open'));
          if (!isOpen) {
            hotspot.classList.add('is-open');
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('.sarlaxmi-hotspot')) {
          hotspots.forEach(h => h.classList.remove('is-open'));
        }
      });
    }

    /* ------------------------------------------------------------------------
       Floating Lookbook Dock Toggle
       ------------------------------------------------------------------------ */
    initLookbookDock() {
      const docks = this.querySelectorAll('.sarlaxmi-lookbook-dock');
      docks.forEach(dock => {
        const toggle = dock.querySelector('.sarlaxmi-lookbook-dock__toggle');
        if (!toggle) return;

        toggle.addEventListener('click', (e) => {
          e.stopPropagation();
          dock.classList.toggle('is-open');
          toggle.setAttribute('aria-expanded', dock.classList.contains('is-open'));
        });
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('.sarlaxmi-lookbook-dock')) {
          docks.forEach(d => d.classList.remove('is-open'));
        }
      });
    }

    /* ------------------------------------------------------------------------
       1-Click Copy Coupon Code Interaction (Supports both slide types)
       ------------------------------------------------------------------------ */
    initCouponButtons() {
      // Legacy pill buttons
      const couponBtns = this.querySelectorAll('.sarlaxmi-copy-coupon-btn');
      couponBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const code = btn.dataset.coupon;
          if (!code) return;

          navigator.clipboard.writeText(code).then(() => {
            const statusEl = btn.querySelector('.coupon-status');
            const originalText = statusEl ? statusEl.textContent : 'Tap to Copy';
            
            btn.classList.add('is-copied');
            if (statusEl) statusEl.textContent = '✓ Copied!';

            setTimeout(() => {
              btn.classList.remove('is-copied');
              if (statusEl) statusEl.textContent = originalText;
            }, 3000);
          }).catch(err => {
            console.error('Failed to copy coupon:', err);
          });
        });
      });

      // CaratLane Offer Cards
      const offerCards = this.querySelectorAll('.sarlaxmi-offer-card[data-coupon]');
      offerCards.forEach(card => {
        const code = card.dataset.coupon;
        const copyBtn = card.querySelector('.sarlaxmi-offer-copy-btn');
        if (!code) return;

        const handleCopy = (e) => {
          e.preventDefault();
          e.stopPropagation();
          navigator.clipboard.writeText(code).then(() => {
            if (copyBtn) {
              const prev = copyBtn.textContent;
              copyBtn.classList.add('is-copied');
              copyBtn.textContent = 'COPIED!';
              setTimeout(() => {
                copyBtn.classList.remove('is-copied');
                copyBtn.textContent = prev;
              }, 2500);
            }
          }).catch(err => console.error('Coupon copy failed:', err));
        };

        if (copyBtn) {
          copyBtn.addEventListener('click', handleCopy);
        }
        card.addEventListener('click', handleCopy);
      });
    }

    disconnectedCallback() {
      this.stopAutoplay();
    }
  }

  customElements.define('sarlaxmi-hero-slider', SarlaxmiHeroSlider);
}
