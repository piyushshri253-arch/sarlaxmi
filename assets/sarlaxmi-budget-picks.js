/**
 * Sarlaxmi Picks For You Interactive Controller
 * - Pill Tab Switching (Latest | Bestsellers)
 * - Main Carousel sliding with Prev/Next arrows
 * - Card Multi-Image Gallery Slider (Dots & Mini-Arrows)
 */

document.addEventListener('DOMContentLoaded', () => {
  const container = document.querySelector('.sarlaxmi-picks');
  if (!container) return;

  const tabs = container.querySelectorAll('.sarlaxmi-picks__tab');
  const shelves = container.querySelectorAll('.sarlaxmi-picks__shelf');
  const prevBtn = container.querySelector('.sarlaxmi-picks-arrow--prev');
  const nextBtn = container.querySelector('.sarlaxmi-picks-arrow--next');

  let activeShelfId = 'shelf-latest';
  const offsets = {
    'shelf-latest': 0,
    'shelf-bestsellers': 0
  };

  function getActiveTrackAndViewport() {
    const activeShelf = container.querySelector(`#${activeShelfId}`);
    if (!activeShelf) return {};
    const viewport = activeShelf.querySelector('.sarlaxmi-picks__viewport');
    const track = activeShelf.querySelector('.sarlaxmi-picks__track');
    return { activeShelf, viewport, track };
  }

  function updateArrows() {
    const { viewport, track } = getActiveTrackAndViewport();
    if (!viewport || !track) return;

    const currentOffset = offsets[activeShelfId] || 0;
    const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);

    if (prevBtn) prevBtn.disabled = currentOffset <= 2;
    if (nextBtn) nextBtn.disabled = currentOffset >= maxScroll - 5;
  }

  function slide(direction) {
    const { viewport, track } = getActiveTrackAndViewport();
    if (!viewport || !track) return;

    const item = track.querySelector('.sarlaxmi-pick-card');
    const itemWidth = item ? item.getBoundingClientRect().width + 24 : 280;
    const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);

    let currentOffset = offsets[activeShelfId] || 0;

    if (direction === 'next') {
      if (currentOffset >= maxScroll - 5) {
        currentOffset = 0; // Loop back
      } else {
        currentOffset = Math.min(maxScroll, currentOffset + itemWidth);
      }
    } else {
      currentOffset = Math.max(0, currentOffset - itemWidth);
    }

    offsets[activeShelfId] = currentOffset;
    track.style.transform = `translateX(-${currentOffset}px)`;
    updateArrows();
  }

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.shelfTarget;
      activeShelfId = `shelf-${target}`;

      tabs.forEach(t => {
        const isCurrent = t === tab;
        t.classList.toggle('is-active', isCurrent);
        t.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      shelves.forEach(shelf => {
        shelf.classList.toggle('is-active', shelf.id === activeShelfId);
      });

      updateArrows();
    });
  });

  // Arrow buttons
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

  // Wishlist heart toggle
  container.querySelectorAll('.sarlaxmi-pick-card__wishlist').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const svg = btn.querySelector('svg');
      const isLiked = btn.classList.toggle('is-liked');
      if (svg) {
        svg.setAttribute('fill', isLiked ? '#701424' : 'none');
        svg.setAttribute('stroke', isLiked ? '#701424' : 'currentColor');
      }
    });
  });

  // ========================================================================
  // Card Multi-Image Gallery Slider Initialization
  // ========================================================================
  const cardSliders = container.querySelectorAll('.sarlaxmi-card-slider');

  cardSliders.forEach(cardMedia => {
    const track = cardMedia.querySelector('.sarlaxmi-card-slider__track');
    const slides = cardMedia.querySelectorAll('.sarlaxmi-card-slider__slide');
    const dots = cardMedia.querySelectorAll('.sarlaxmi-card-dot');
    const prevArrow = cardMedia.querySelector('.sarlaxmi-card-mini-arrow--prev');
    const nextArrow = cardMedia.querySelector('.sarlaxmi-card-mini-arrow--next');
    const totalSlides = slides.length;
    if (!track || totalSlides <= 1) return;

    let currentIndex = 0;

    function goToSlide(index) {
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;
      currentIndex = index;
      cardMedia.setAttribute('data-active-slide', currentIndex);

      // Percentage shift: each slide is 100% / totalSlides
      const percentage = (currentIndex * 100) / totalSlides;
      track.style.transform = `translateX(-${percentage}%)`;

      slides.forEach((s, idx) => {
        s.classList.toggle('is-active', idx === currentIndex);
      });

      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === currentIndex);
      });
    }

    // Dot click listeners
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(idx);
      });
    });

    // Arrow click listeners
    if (prevArrow) {
      prevArrow.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      });
    }

    if (nextArrow) {
      nextArrow.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      });
    }

    // Mobile touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    cardMedia.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    cardMedia.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeDistance = touchEndX - touchStartX;
      if (Math.abs(swipeDistance) > 35) {
        if (swipeDistance < 0) {
          goToSlide(currentIndex + 1);
        } else {
          goToSlide(currentIndex - 1);
        }
      }
    }
  });

  updateArrows();
  window.addEventListener('resize', updateArrows);
});
