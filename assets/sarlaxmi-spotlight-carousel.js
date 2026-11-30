/**
 * Sarlaxmi Spotlight Showcase & Mini-Carousel Web Component
 * Fully functional CaratLane-style campaign slider & product mini-carousel.
 */

if (!customElements.get('sarlaxmi-spotlight-showcase')) {
  class SarlaxmiSpotlightShowcase extends HTMLElement {
    constructor() {
      super();
      this.currentSlideIndex = 0;
      this.autoRotateTimer = null;
      this.isPaused = false;
    }

    connectedCallback() {
      this.mainTrack = this.querySelector('.sarlaxmi-spotlight-track');
      this.tabs = Array.from(this.querySelectorAll('.sarlaxmi-spotlight-tab'));
      this.indicators = Array.from(this.querySelectorAll('.sarlaxmi-spotlight-indicator-btn'));
      this.totalSlides = this.tabs.length;
      this.autorotateEnabled = this.dataset.autorotate === 'true';
      this.interval = parseInt(this.dataset.interval, 10) || 6500;

      this.initIndicators();
      this.initProductTracks();
      this.initAutoRotate();
      this.initTouchSwipe();
      this.initProductSelection();
    }

    disconnectedCallback() {
      this.stopAutoRotate();
    }

    /* ------------------------------------------------------------------------
       1. Top Pill Indicators (CaratLane Style: [1/2] • or • [2/2])
       ------------------------------------------------------------------------ */
    initIndicators() {
      this.indicators.forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          this.switchSlide(index);
          this.restartAutoRotate();
        });
      });
    }

    switchSlide(targetIndex) {
      if (targetIndex < 0) targetIndex = this.totalSlides - 1;
      if (targetIndex >= this.totalSlides) targetIndex = 0;
      if (targetIndex === this.currentSlideIndex) return;

      this.currentSlideIndex = targetIndex;

      // Update Top Indicator buttons
      this.indicators.forEach((btn, idx) => {
        if (idx === targetIndex) {
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');
        } else {
          btn.classList.remove('is-active');
          btn.setAttribute('aria-selected', 'false');
        }
      });

      // Update Tabs active state & smooth slide track translation
      this.tabs.forEach((tab, idx) => {
        if (idx === targetIndex) {
          tab.classList.add('is-active');
        } else {
          tab.classList.remove('is-active');
        }
      });

      if (this.mainTrack) {
        this.mainTrack.style.transform = `translateX(-${targetIndex * 100}%)`;
      }

      // Re-calculate arrows for newly active slide
      const activeTab = this.tabs[targetIndex];
      if (activeTab && activeTab.updateArrows) {
        requestAnimationFrame(() => activeTab.updateArrows());
      }
    }

    /* ------------------------------------------------------------------------
       2. Right Product Mini-Carousel for Each Slide
       ------------------------------------------------------------------------ */
    initProductTracks() {
      this.tabs.forEach(tab => {
        const viewport = tab.querySelector('.sarlaxmi-spotlight__track-viewport');
        const track = tab.querySelector('.sarlaxmi-spotlight__items-track');
        const prevBtn = tab.querySelector('.sarlaxmi-spotlight-arrow--prev');
        const nextBtn = tab.querySelector('.sarlaxmi-spotlight-arrow--next');
        if (!viewport || !track) return;

        let currentOffset = 0;

        const updateArrows = () => {
          const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
          if (prevBtn) prevBtn.disabled = currentOffset <= 2;
          if (nextBtn) nextBtn.disabled = currentOffset >= (maxScroll - 5);
        };

        const slide = (direction) => {
          const item = track.querySelector('.sarlaxmi-spotlight-item');
          const itemWidth = item ? item.getBoundingClientRect().width + 18 : 180;
          const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);

          if (direction === 'next') {
            if (currentOffset >= maxScroll - 5) {
              // Loop back to start if at end
              currentOffset = 0;
            } else {
              currentOffset = Math.min(maxScroll, currentOffset + itemWidth);
            }
          } else {
            currentOffset = Math.max(0, currentOffset - itemWidth);
          }

          track.style.transform = `translateX(-${currentOffset}px)`;
          updateArrows();
        };

        if (prevBtn) {
          prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            slide('prev');
          });
        }

        if (nextBtn) {
          nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            slide('next');
          });
        }

        // Attach method on tab element for external invocation
        tab.updateArrows = updateArrows;
        
        // Initial check after paint
        requestAnimationFrame(() => updateArrows());

        window.addEventListener('resize', () => {
          const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
          if (currentOffset > maxScroll) {
            currentOffset = maxScroll;
            track.style.transform = `translateX(-${currentOffset}px)`;
          }
          updateArrows();
        });
      });
    }

    /* ------------------------------------------------------------------------
       3. Product Selection Highlight (CaratLane Active Outline)
       ------------------------------------------------------------------------ */
    initProductSelection() {
      this.tabs.forEach(tab => {
        const items = tab.querySelectorAll('.sarlaxmi-spotlight-item');
        items.forEach(item => {
          item.addEventListener('click', () => {
            items.forEach(i => i.classList.remove('is-selected'));
            item.classList.add('is-selected');
          });
        });
      });
    }

    /* ------------------------------------------------------------------------
       4. Auto-rotation between Campaign Slides
       ------------------------------------------------------------------------ */
    initAutoRotate() {
      if (!this.autorotateEnabled || this.totalSlides <= 1) return;

      this.addEventListener('mouseenter', () => this.isPaused = true);
      this.addEventListener('mouseleave', () => this.isPaused = false);
      this.addEventListener('touchstart', () => this.isPaused = true, { passive: true });
      this.addEventListener('touchend', () => this.isPaused = false, { passive: true });

      this.startAutoRotate();
    }

    startAutoRotate() {
      this.stopAutoRotate();
      this.autoRotateTimer = setInterval(() => {
        if (!this.isPaused) {
          const nextIndex = (this.currentSlideIndex + 1) % this.totalSlides;
          this.switchSlide(nextIndex);
        }
      }, this.interval);
    }

    stopAutoRotate() {
      if (this.autoRotateTimer) {
        clearInterval(this.autoRotateTimer);
        this.autoRotateTimer = null;
      }
    }

    restartAutoRotate() {
      this.startAutoRotate();
    }

    /* ------------------------------------------------------------------------
       5. Mobile Touch Swipe on Banner Area
       ------------------------------------------------------------------------ */
    initTouchSwipe() {
      let touchStartX = 0;
      let touchEndX = 0;

      const viewport = this.querySelector('.sarlaxmi-spotlight-viewport');
      if (!viewport) return;

      viewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      viewport.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) {
            // Swiped left -> next slide
            this.switchSlide(this.currentSlideIndex + 1);
          } else {
            // Swiped right -> prev slide
            this.switchSlide(this.currentSlideIndex - 1);
          }
          this.restartAutoRotate();
        }
      }, { passive: true });
    }
  }

  customElements.define('sarlaxmi-spotlight-showcase', SarlaxmiSpotlightShowcase);
}
