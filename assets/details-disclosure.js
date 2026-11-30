class DetailsDisclosure extends HTMLElement {
  constructor() {
    super();
    this.mainDetailsToggle = this.querySelector('details');
    this.content = this.mainDetailsToggle.querySelector('summary').nextElementSibling;

    this.mainDetailsToggle.addEventListener('focusout', this.onFocusOut.bind(this));
    this.mainDetailsToggle.addEventListener('toggle', this.onToggle.bind(this));
  }

  onFocusOut() {
    setTimeout(() => {
      if (!this.contains(document.activeElement)) this.close();
    });
  }

  onToggle() {
    if (!this.animations) this.animations = this.content.getAnimations();

    if (this.mainDetailsToggle.hasAttribute('open')) {
      this.animations.forEach((animation) => animation.play());
    } else {
      this.animations.forEach((animation) => animation.cancel());
    }
  }

  close() {
    this.mainDetailsToggle.removeAttribute('open');
    this.mainDetailsToggle.querySelector('summary').setAttribute('aria-expanded', false);
  }
}

customElements.define('details-disclosure', DetailsDisclosure);

class HeaderMenu extends DetailsDisclosure {
  constructor() {
    super();
    this.header = document.querySelector('.header-wrapper');
    this.hoverTimeout = null;
    this.enterTimeout = null;

    if (window.matchMedia('(min-width: 990px)').matches) {
      this.addEventListener('mouseenter', () => {
        clearTimeout(this.hoverTimeout);
        this.enterTimeout = setTimeout(() => {
          if (!this.mainDetailsToggle.hasAttribute('open')) {
            document.querySelectorAll('header-menu details[open]').forEach((detail) => {
              if (detail !== this.mainDetailsToggle) {
                detail.removeAttribute('open');
                const summary = detail.querySelector('summary');
                if (summary) summary.setAttribute('aria-expanded', 'false');
              }
            });
            this.mainDetailsToggle.setAttribute('open', '');
            const summary = this.mainDetailsToggle.querySelector('summary');
            if (summary) summary.setAttribute('aria-expanded', 'true');
          }
        }, 40);
      });

      this.addEventListener('mouseleave', () => {
        clearTimeout(this.enterTimeout);
        this.hoverTimeout = setTimeout(() => {
          if (this.mainDetailsToggle.hasAttribute('open')) {
            this.close();
          }
        }, 220);
      });
    }
  }

  onToggle() {
    if (!this.header) return;
    this.header.preventHide = this.mainDetailsToggle.open;

    if (document.documentElement.style.getPropertyValue('--header-bottom-position-desktop') !== '') return;
    document.documentElement.style.setProperty(
      '--header-bottom-position-desktop',
      `${Math.floor(this.header.getBoundingClientRect().bottom)}px`
    );
  }
}

customElements.define('header-menu', HeaderMenu);
